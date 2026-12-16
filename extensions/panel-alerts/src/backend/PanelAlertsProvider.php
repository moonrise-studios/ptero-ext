<?php

declare(strict_types=1);

namespace MoonrisePanelAlerts;

use Pterodactyl\Extensions\ExtensionProvider;

class PanelAlertsProvider extends ExtensionProvider
{
    public function boot(): void
    {
        $this->registerAdminApiRoutes($this->extensionPath('routes', 'admin.php'));
        $this->registerWebRoutes($this->extensionPath('routes', 'web.php'));
    }
}
