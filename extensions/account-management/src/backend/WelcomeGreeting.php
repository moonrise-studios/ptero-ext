<?php

declare(strict_types=1);

namespace MoonriseAccountManagement;

use Illuminate\Notifications\Events\NotificationSending;
use Illuminate\View\View;
use Pterodactyl\Notifications\AccountCreated;
use Pterodactyl\Services\Extensions\ExtensionSettings;

final class WelcomeGreeting
{
    private ?string $notificationId = null;
    private ?string $greeting = null;

    public function sending(NotificationSending $event): void
    {
        $this->notificationId = $this->greeting = null;
        if ($event->channel !== 'mail' || !$event->notification instanceof AccountCreated) {
            return;
        }

        $settings = (new ExtensionSettings(Provider::ID))->forUser($event->notification->user);
        $this->greeting = $settings->get('welcome');
        $this->notificationId = $event->notification->id;
    }

    // Keep the original queued notification, recipients, subject and setup link.
    public function compose(View $view): void
    {
        $data = $view->getData();
        if ($this->greeting !== null && $this->notificationId !== null
            && ($data['__laravel_notification'] ?? null) === AccountCreated::class
            && ($data['__laravel_notification_id'] ?? null) === $this->notificationId) {
            $view->with('greeting', $this->greeting);
        }
    }
}
