<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Contracts\Host;

/**
 * Module-owned compatibility contract for generated invoice delivery.
 */
interface InvoiceDelivery
{
    public function companyDefaultTemplate(int $companyId, ?int $creatorId = null): string;

    public function applyNotes(int $companyId, int $invoiceId, string $notes): void;

    public function sendToCustomer(
        int $companyId,
        int $invoiceId,
        string $subject,
        string $body,
        bool $attachPdf,
    ): void;
}
