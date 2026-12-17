<?php

declare(strict_types=1);

namespace MoonriseAccountManagement;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Pterodactyl\Contracts\Users\UpdatesUsers;
use Pterodactyl\Models\User;
use Pterodactyl\Services\Extensions\ExtensionSettings;

final class ProfileController
{
    public const NAME_RULES = ['required', 'string', 'max:191', 'regex:/\S/u', 'not_regex:/[[:cntrl:]]/'];

    public function show(Request $request): JsonResponse
    {
        return response()->json(['pending' => $this->pending($request->user())]);
    }

    public function update(Request $request, UpdatesUsers $users): JsonResponse
    {
        $names = $request->validate(['name_first' => self::NAME_RULES, 'name_last' => self::NAME_RULES]);

        DB::transaction(function () use ($request, $users, $names): void {
            $user = User::query()->lockForUpdate()->findOrFail($request->user()->getKey());
            abort_unless($this->pending($user), 409, 'This account no longer needs a name.');
            $users->update($user, array_map(mb_trim(...), $names));
            (new ExtensionSettings(Provider::ID))->forUser($user)->forget('pending_name');
        });

        return response()->json(['pending' => false]);
    }

    private function pending(User $user): bool
    {
        $settings = new ExtensionSettings(Provider::ID);

        return !$user->root_admin && $settings->get('prompt', false)
            && $settings->forUser($user)->get('pending_name') === [$user->name_first, $user->name_last];
    }
}
