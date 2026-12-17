<?php

declare(strict_types=1);

namespace MoonriseAccountManagement;

use Pterodactyl\Contracts\Subusers\CreatesSubusers;
use Pterodactyl\Models\Server;
use Pterodactyl\Models\Subuser;

final readonly class InviteSubuser implements CreatesSubusers
{
    public function __construct(private CreatesSubusers $inner, private InvitationScope $scope) {}

    public function create(Server $server, string $email, array $permissions): Subuser
    {
        return $this->scope->run($email, fn () => $this->inner->create($server, $email, $permissions));
    }
}
