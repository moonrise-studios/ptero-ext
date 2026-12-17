<?php

declare(strict_types=1);

namespace MoonriseAccountManagement;

use Illuminate\Notifications\Events\NotificationSending;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\View;
use Pterodactyl\Contracts\Subusers\CreatesSubusers;
use Pterodactyl\Contracts\Users\CreatesUsers;
use Pterodactyl\Extensions\ExtensionProvider;
use Pterodactyl\Services\Extensions\ExtensionSettingDefinition as Setting;
use Pterodactyl\Services\Extensions\ExtensionSettingsDefinition;

final class Provider extends ExtensionProvider
{
    public const ID = 'moonrise-account-management';

    public function boot(): void
    {
        $settings = new ExtensionSettingsDefinition($this->settings(), [
            Setting::make('custom_names', 'custom_names', true, ['required', 'boolean'])
                ->field('toggle')->label('Use custom subuser names')
                ->help('Only applies when a server invitation creates a new account.'),
            Setting::make('first_name', 'first_name', 'Moonrise', ProfileController::NAME_RULES)
                ->label('Default first name')->normalizeUsing(mb_trim(...)),
            Setting::make('last_name', 'last_name', 'User', ProfileController::NAME_RULES)
                ->label('Default last name')->normalizeUsing(mb_trim(...)),
            Setting::make('greeting', 'greeting', 'Welcome to Moonrise!', ['nullable', 'string', 'max:191', 'not_regex:/[[:cntrl:]]/'])
                ->label('Welcome email greeting')
                ->help('Leave blank to use the standard greeting with the new account name.')
                ->normalizeUsing(static fn (?string $value): string => mb_trim($value ?? '')),
            Setting::make('prompt', 'prompt', false, ['required', 'boolean'])
                ->field('toggle')->label('Ask new subusers for their names')
                ->help('Show a one-time name form on the dashboard and account page for future invitations.')
                ->frontend(),
        ]);
        $this->registerSettings($settings);
        $this->registerApiRoutes();

        // Both contracts are resolved independently. Share the invitation only for the
        // duration of the core subuser action, including its transaction.
        $scope = new InvitationScope;
        $this->wrapAction(CreatesSubusers::class, static fn (CreatesSubusers $inner) => new InviteSubuser($inner, $scope));
        $this->wrapAction(CreatesUsers::class, static fn (CreatesUsers $inner) => new CreateAccount($inner, $scope, $settings));

        $welcome = new WelcomeGreeting;
        Event::listen(NotificationSending::class, $welcome->sending(...));
        View::composer(['notifications::email', 'notifications::email-plain'], $welcome->compose(...));
    }
}
