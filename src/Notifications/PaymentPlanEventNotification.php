<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

final class PaymentPlanEventNotification extends Notification
{
    use Queueable;

    /**
     * @param  list<string>  $channels
     * @param  array<string, mixed>  $data
     */
    public function __construct(
        private readonly array $channels,
        private readonly string $subject,
        private readonly string $body,
        private readonly array $data,
    ) {}

    /**
     * @return list<string>
     */
    public function via(object $notifiable): array
    {
        return array_values(array_intersect($this->channels, ['mail', 'database']));
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject($this->subject)
            ->line($this->body);
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => $this->subject,
            'message' => $this->body,
            ...$this->data,
        ];
    }
}
