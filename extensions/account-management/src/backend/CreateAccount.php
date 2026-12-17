<?php

declare(strict_types=1);

namespace MoonriseAccountManagement;

use Pterodactyl\Contracts\Users\CreatesUsers;
use Pterodactyl\Models\User;
use Pterodactyl\Services\Extensions\ExtensionSettings;
use Pterodactyl\Services\Extensions\ExtensionSettingsDefinition;

final readonly class CreateAccount implements CreatesUsers
{
    public function __construct(
        private CreatesUsers $inner,
        private InvitationScope $scope,
        private ExtensionSettingsDefinition $settings,
    ) {}

    public function create(array $input): User
    {
        if (!is_string($input['email'] ?? null) || !$this->scope->matches($input['email'])) {
            return $this->inner->create($input);
        }

        if ($this->settings->get('custom_names')) {
            $input['name_first'] = $this->settings->get('first_name');
            $input['name_last'] = $this->settings->get('last_name');
        }

        // Core queues AccountCreated after commit. Save invitation-specific settings
        // inside that same transaction so the mail worker can identify this account.
        $user = $this->inner->create($input);
        $options = [];
        if (($greeting = $this->settings->get('greeting')) !== '') {
            $options['welcome'] = $greeting;
        }
        if ($this->settings->get('prompt')) {
            $options['pending_name'] = [$user->name_first, $user->name_last];
        }
        (new ExtensionSettings(Provider::ID))->forUser($user)->setMany($options);

        return $user;
    }
}
