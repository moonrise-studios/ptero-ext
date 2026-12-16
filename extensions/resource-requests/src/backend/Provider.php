<?php

declare(strict_types=1);

namespace MoonriseResourceRequests;

use Pterodactyl\Extensions\ExtensionProvider;

class Provider extends ExtensionProvider
{
    public function boot(): void
    {
        $this->registerAdminApiRoutes($this->extensionPath('routes', 'admin.php'));
        $this->registerServerApiRoutes($this->extensionPath('routes', 'server.php'));
    }
}
