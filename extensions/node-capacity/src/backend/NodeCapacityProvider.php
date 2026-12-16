<?php

declare(strict_types=1);

namespace MoonriseNodeCapacity;

use Pterodactyl\Extensions\ExtensionProvider;

class NodeCapacityProvider extends ExtensionProvider
{
    public function boot(): void
    {
        $this->registerAdminApiRoutes($this->extensionPath('routes', 'admin.php'));
    }
}
