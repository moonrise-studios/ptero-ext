<?php

declare(strict_types=1);

namespace MoonrisePanelOptimizations;

use Pterodactyl\Extensions\ExtensionProvider;
use Pterodactyl\Services\Extensions\ExtensionSettingDefinition;
use Pterodactyl\Services\Extensions\ExtensionSettingsDefinition;

class Provider extends ExtensionProvider
{
    public function boot(): void
    {
        $this->registerSettings(new ExtensionSettingsDefinition($this->settings(), [
            $this->toggle('disable_page_fade', true, 'Skip page fades', 'Remove the 150 ms cross-fade between pages.'),
            $this->toggle(
                'quiet_check_in_polling',
                true,
                'Quiet hosting check-in polling',
                'Keep background check-in refreshes off the loading bar. Requires Hosting Check-ins 1.0.3 or later.',
            ),
            $this->toggle(
                'instant_progress',
                false,
                'Snap loading bar updates',
                'On the Classic theme, move the page loading bar immediately as progress changes.',
            ),
        ]));
    }

    private function toggle(string $key, bool $default, string $label, string $help): ExtensionSettingDefinition
    {
        return ExtensionSettingDefinition::make($key, $key, $default, ['boolean'])
            ->field('toggle')
            ->label($label)
            ->help($help)
            ->frontend()
            ->public();
    }
}
