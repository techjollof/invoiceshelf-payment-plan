<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Contracts\Host;

/**
 * Module-owned compatibility contract for notification recipients.
 */
interface NotificationRecipientReader
{
    /**
     * @return array{id:int, type:string, name:string, email:string|null}|null
     */
    public function customer(int $companyId, int $customerId): ?array;

    /**
     * @return list<array{id:int, type:string, name:string, email:string|null}>
     */
    public function companyUsers(int $companyId): array;

    public function notifiable(int $companyId, array $recipient): ?object;
}
