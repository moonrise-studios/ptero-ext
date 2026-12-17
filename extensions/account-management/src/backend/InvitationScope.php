<?php

declare(strict_types=1);

namespace MoonriseAccountManagement;

use Closure;
use Pterodactyl\Models\Subuser;

final class InvitationScope
{
    private ?string $email = null;

    public function run(string $email, Closure $invite): Subuser
    {
        $previous = $this->email;
        $this->email = $email;

        try {
            return $invite();
        } finally {
            $this->email = $previous;
        }
    }

    public function matches(string $email): bool
    {
        return $this->email === $email;
    }
}
