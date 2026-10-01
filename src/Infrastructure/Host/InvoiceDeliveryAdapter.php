<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Infrastructure\Host;

use App\Domains\Accounts\Models\CompanySetting;
use App\Domains\Accounts\Models\UserSetting;
use App\Domains\Sales\Contracts\InvoiceEmailSender;
use App\Domains\Sales\Models\Invoice;
use App\Platform\Mail\Contracts\MailConfigurator;
use Illuminate\Support\Facades\Auth;
use Modules\PaymentPlan\Contracts\Host\InvoiceDelivery;

final class InvoiceDeliveryAdapter implements InvoiceDelivery
{
    public function __construct(
        private readonly MailConfigurator $mailConfigurator,
        private readonly InvoiceEmailSender $invoiceEmailSender,
    ) {}

    public function companyDefaultTemplate(int $companyId, ?int $creatorId = null): string
    {
        $userId = $creatorId ?? Auth::id();

        if ($userId !== null) {
            $template = UserSetting::query()
                ->where('user_id', $userId)
                ->where('key', 'default_invoice_template')
                ->value('value');

            if (is_string($template) && trim($template) !== '') {
                return $template;
            }
        }

        return 'invoice1';
    }

    public function applyNotes(int $companyId, int $invoiceId, string $notes): void
    {
        Invoice::query()
            ->where('company_id', $companyId)
            ->whereKey($invoiceId)
            ->update(['notes' => $notes]);
    }

    public function sendToCustomer(
        int $companyId,
        int $invoiceId,
        string $subject,
        string $body,
        bool $attachPdf,
    ): void {
        $invoice = Invoice::query()
            ->with(['company', 'customer'])
            ->where('company_id', $companyId)
            ->whereKey($invoiceId)
            ->firstOrFail();

        if ($invoice->customer === null || empty($invoice->customer->email)) {
            throw new \RuntimeException('The customer does not have an email address.');
        }

        $data = [
            'body' => $invoice->getEmailString($body),
            'from' => config('mail.from.address'),
            'to' => $invoice->customer->email,
            'subject' => $invoice->getEmailString($subject),
            'invoice' => $invoice->toArray(),
            'customer' => $invoice->customer->toArray(),
            'company' => $invoice->company,
            'attach' => [
                'data' => $attachPdf ? $invoice->getPdfData() : null,
            ],
        ];

        $this->mailConfigurator->applyCompanyConfig($companyId);
        $this->invoiceEmailSender->send($data, false);

        if ($invoice->status === Invoice::STATUS_DRAFT) {
            $invoice->status = Invoice::STATUS_SENT;
            $invoice->sent = true;
            $invoice->save();
        }
    }
}
