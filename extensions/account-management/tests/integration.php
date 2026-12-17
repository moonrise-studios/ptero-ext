<?php

declare(strict_types=1);

use Illuminate\Contracts\Console\Kernel;
use Illuminate\Contracts\Http\Kernel as HttpKernel;
use Illuminate\Http\Request;
use Illuminate\Notifications\ChannelManager;
use Illuminate\Notifications\SendQueuedNotifications;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\TransientToken;
use MoonriseAccountManagement\Provider;
use Pterodactyl\Contracts\Subusers\CreatesSubusers;
use Pterodactyl\Contracts\Users\CreatesUsers;
use Pterodactyl\Models\User;
use Pterodactyl\Notifications\AccountCreated;
use Pterodactyl\Services\Extensions\ExtensionSettingsRegistry;
use Pterodactyl\Tests\Traits\Integration\CreatesTestModels;

function check(bool $passed, string $test): void
{
    if (!$passed) {
        throw new RuntimeException("Failed $test");
    }
    echo "PASS $test\n";
}

require getcwd().'/vendor/autoload.php';
$app = require getcwd().'/bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

if (!$app->environment('testing') || !str_contains(DB::connection()->getDatabaseName(), 'test')
    || config('mail.default') !== 'array' || config('queue.default') !== 'sync') {
    throw new RuntimeException('Run on a seeded, disposable test panel with array mail and a sync queue.');
}

Queue::fake();
DB::beginTransaction();
try {
    $fixture = new class {
        use CreatesTestModels;
    };
    $settings = app(ExtensionSettingsRegistry::class)->get(Provider::ID);
    check($settings !== null && count($settings->schema()) === 5, 'extension settings registered');
    $rules = $settings->validationRules();
    foreach (['', "a\nb", str_repeat('a', 192), '  '] as $invalid) {
        check(Validator::make(['first_name' => $invalid], $rules)->fails(), 'invalid name rejected');
    }

    $server = $fixture->createServerModel();
    $invite = app(CreatesSubusers::class);
    $create = app(CreatesUsers::class);
    $request = static function (User $user, string $method, string $path, array $data = [], bool $session = true) {
        auth('sanctum')->setUser($session ? $user->withAccessToken(new TransientToken) : $user);
        $req = Request::create($path, $method, [], [], [], [
            'HTTP_ACCEPT' => 'application/json', 'CONTENT_TYPE' => 'application/json',
        ], json_encode($data, JSON_THROW_ON_ERROR));

        return app(HttpKernel::class)->handle($req);
    };
    $profile = '/api/client/extensions/'.Provider::ID.'/profile';
    $admin = '/api/admin/extensions/'.Provider::ID.'/settings';
    $pending = static function (User $user) use ($request, $profile): bool {
        $response = $request($user, 'GET', $profile);
        if ($response->getStatusCode() !== 200) {
            throw new RuntimeException('Unexpected profile status '.$response->getStatusCode());
        }

        return json_decode($response->getContent(), true, flags: JSON_THROW_ON_ERROR)['pending'];
    };
    $render = static function (User $user): string {
        $job = Queue::pushed(SendQueuedNotifications::class)->filter(
            static fn ($job) => $job->notification instanceof AccountCreated && $job->notification->user->is($user)
        )->sole();
        $transport = app('mailer')->getSymfonyTransport();
        $transport->flush();
        unserialize(serialize($job))->handle(app(ChannelManager::class));
        $mail = $transport->messages()->sole()->getOriginalMessage();

        return $mail->getHtmlBody();
    };

    $member = $invite->create($server, 'one@example.com', ['control.console'])->user;
    check($member->fresh()->name === 'Moonrise User' && !$member->root_admin, 'default invitation name');
    check(!$pending($member), 'profile prompt off by default');
    $html = $render($member);
    check(str_contains($html, 'Welcome to Moonrise!') && str_contains($html, '/auth/password/reset/'), 'greeting and setup link');

    $staff = User::factory()->create(['root_admin' => true]);
    $changes = ['settings' => ['prompt' => true, 'first_name' => ' Team ', 'last_name' => 'Member', 'greeting' => 'Welcome aboard!']];
    check($request($member, 'PATCH', $admin, $changes)->getStatusCode() === 403, 'members cannot change extension settings');
    check($request($staff, 'PATCH', $admin, $changes)->getStatusCode() === 200, 'admin settings saved through the panel API');
    check($settings->frontendConfig() === ['prompt' => true], 'only the prompt switch is exposed to signed-in browsers');
    $existing = User::factory()->create(['name_first' => 'Sam', 'name_last' => 'Green']);
    $invite->create($server, $existing->email, ['control.console']);
    check($existing->fresh()->name === 'Sam Green' && !$pending($existing), 'existing account unchanged');

    try {
        $invite->create($server, 'normal@example.com', []);
        throw new RuntimeException('Empty permissions should fail.');
    } catch (ValidationException) {
        $normal = $create->create(['email' => 'normal@example.com', 'username' => 'ordinary', 'name_first' => 'Server', 'name_last' => 'Subuser']);
        check($normal->name === 'Server Subuser' && !$pending($normal), 'failed invitation leaves normal creation untouched');
        check(str_contains($render($normal), 'Hello Server Subuser!'), 'ordinary account greeting unchanged');
    }

    $new = $invite->create($server, 'new@example.com', ['control.console'])->user;
    check($new->name === 'Team Member' && $pending($new), 'custom names and prompt');
    check(str_contains($render($new), 'Welcome aboard!'), 'custom greeting');
    $input = ['name_first' => 'Ada', 'name_last' => 'Lovelace', 'root_admin' => true, 'id' => $existing->id];
    check($request($new->fresh(), 'PATCH', $profile, $input, false)->getStatusCode() === 403, 'profile edits require a session');
    check($request($new, 'PATCH', $profile, ['name_first' => '  '])->getStatusCode() === 422, 'invalid profile request rejected');
    check($request($new, 'PATCH', $profile, $input)->getStatusCode() === 200, 'session profile edit accepted');
    $new->refresh();
    check($new->name === 'Ada Lovelace' && !$new->root_admin && !$pending($new), 'one-time profile update only accepts names');
    foreach ([$new, $existing] as $user) {
        check($request($user, 'PATCH', $profile, $input)->getStatusCode() === 409, 'non-pending account protected');
    }

    $settings->update(['custom_names' => false, 'greeting' => null]);
    $plain = $invite->create($server, 'plain@example.com', ['control.console'])->user;
    check($plain->name === 'Server Subuser' && str_contains($render($plain), 'Hello Server Subuser!'), 'native defaults restored');
    $plain->update(['name_first' => 'Admin edit']);
    check(!$pending($plain->fresh()), 'a staff rename retires the prompt');
} finally {
    DB::rollBack();
}
