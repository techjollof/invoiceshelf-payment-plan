<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use App\Domains\Contacts\Models\Customer;
use App\Domains\Sales\Models\Invoice;
use Illuminate\Support\Facades\Log;
use Modules\PaymentPlan\Contracts\Host\InvoiceDelivery;
use Modules\PaymentPlan\Contracts\Host\NotificationRecipientReader;
use Modules\PaymentPlan\Jobs\DeliverPaymentPlanPenaltyInvoice;
use Modules\PaymentPlan\Models\PaymentPlanCharge;
use Modules\PaymentPlan\Models\PaymentPlanPenaltyDelivery;
use Modules\PaymentPlan\Notifications\PaymentPlanEventNotification;

final class PaymentPlanPenaltyDeliveryService
{
    private const MAX_ATTEMPTS = 3;

    public function __construct(
        private readonly PaymentPlanSettingsService $settings,
        private readonly InvoiceDelivery $invoiceDelivery,
        private readonly NotificationRecipientReader $recipients,
    ) {}

    public function queue(PaymentPlanCharge $charge): void
    {
        if (! $this->isDeliverable($charge)) {
            return;
        }

        $companyId = (int) $charge->company_id;
        if (! (bool) $this->settings->get($companyId, 'penalty_invoice_auto_email')) {
            return;
        }

        $channels = $this->channels($companyId);
        foreach ($this->recipientTypes($companyId) as $recipientType) {
            foreach ($channels as $channel) {
                PaymentPlanPenaltyDelivery::query()->firstOrCreate(
                    [
                        'payment_plan_charge_id' => $charge->id,
                        'recipient_type' => $recipientType,
                        'channel' => $channel,
                    ],
                    [
                        'company_id' => $charge->company_id,
                        'payment_plan_id' => $charge->payment_plan_id,
                        'invoice_id' => $charge->invoice_id,
                        'status' => 'pending',
                    ],
                );
            }
        }

        if ($charge->deliveries()->where('status', 'pending')->exists()) {
            DeliverPaymentPlanPenaltyInvoice::dispatch((int) $charge->id);
        }
    }

    public function deliver(int $chargeId): void
    {
        $charge = PaymentPlanCharge::query()
            ->with('paymentPlan')
            ->find($chargeId);

        if ($charge === null || ! $this->isDeliverable($charge)) {
            return;
        }

        $pending = $charge->deliveries()
            ->where('status', 'pending')
            ->orderBy('id')
            ->get();
        if ($pending->isEmpty()) {
            return;
        }

        $companyId = (int) $charge->company_id;
        if (! (bool) $this->settings->get($companyId, 'penalty_invoice_auto_email')) {
            $charge->deliveries()
                ->where('status', 'pending')
                ->update(['status' => 'skipped', 'updated_at' => now()]);

            return;
        }

        foreach ($pending as $record) {
            if (! in_array($record->recipient_type, $this->recipientTypes($companyId), true)) {
                $record->update(['status' => 'skipped']);

                continue;
            }

            $record->increment('attempt_count');
            $record->last_attempt_at = now();
            $record->save();

            try {
                $this->send($charge, $record->recipient_type, $record->channel);
                $record->update([
                    'status' => 'delivered',
                    'failure_message' => null,
                    'delivered_at' => now(),
                ]);
            } catch (\Throwable $exception) {
                Log::warning('Payment Plan penalty delivery failed.', [
                    'payment_plan_charge_id' => $charge->id,
                    'invoice_id' => $charge->invoice_id,
                    'recipient_type' => $record->recipient_type,
                    'channel' => $record->channel,
                    'attempt' => $record->attempt_count,
                    'message' => $exception->getMessage(),
                ]);

                if ((int) $record->attempt_count < self::MAX_ATTEMPTS) {
                    $record->update([
                        'status' => 'pending',
                        'failure_message' => substr($exception->getMessage(), 0, 65535),
                    ]);

                    throw $exception;
                }

                $record->update([
                    'status' => 'failed',
                    'failure_message' => substr($exception->getMessage(), 0, 65535),
                ]);
            }
        }
    }

    private function isDeliverable(PaymentPlanCharge $charge): bool
    {
        return $charge->released_at !== null && $charge->waived_at === null;
    }

    /**
     * @return list<string>
     */
    private function recipientTypes(int $companyId): array
    {
        return array_values(array_filter([
            $this->settings->get($companyId, 'penalty_invoice_notify_customer')
                ? 'customer'
                : null,
            $this->settings->get($companyId, 'penalty_invoice_notify_company_users')
                ? 'company_user'
                : null,
        ]));
    }

    /**
     * @return list<string>
     */
    private function channels(int $companyId): array
    {
        return array_values(array_unique(array_filter(
            $this->settings->get(
                $companyId,
                'notify_when_installment_invoice_generated_channels',
            ),
            fn (string $channel): bool => in_array($channel, ['email', 'in_app'], true),
        )));
    }

    private function send(PaymentPlanCharge $charge, string $recipientType, string $channel): void
    {
        $plan = $charge->paymentPlan;
        if ($plan === null) {
            throw new \RuntimeException('Payment Plan not found for penalty delivery.');
        }

        $subject = 'Payment Plan overdue penalty invoice';
        $body = sprintf(
            'An overdue penalty invoice has been issued for Payment Plan %s.',
            $plan->reference,
        );

        if ($recipientType === 'customer' && $channel === 'email') {
            $this->invoiceDelivery->sendToCustomer(
                (int) $charge->company_id,
                (int) $charge->invoice_id,
                $subject,
                $body,
                (bool) $this->settings->get(
                    (int) $charge->company_id,
                    'penalty_invoice_attach_pdf',
                ),
            );

            return;
        }

        $laravelChannel = $channel === 'email' ? 'mail' : 'database';
        $recipients = $recipientType === 'customer'
            ? array_filter([$this->recipients->customer((int) $charge->company_id, (int) $plan->customer_id)])
            : $this->recipients->companyUsers((int) $charge->company_id);
        $delivered = false;

        foreach ($recipients as $recipient) {
            if ($channel === 'email' && empty($recipient['email'])) {
                continue;
            }

            $notifiable = $this->recipients->notifiable((int) $charge->company_id, $recipient);
            if ($notifiable === null) {
                continue;
            }

            if (
                $recipientType === 'customer'
                && $channel === 'email'
                && $recipient['type'] === Customer::class
            ) {
                continue;
            }

            $notifiable->notify(new PaymentPlanEventNotification(
                [$laravelChannel],
                $subject,
                $body,
                [
                    'event' => 'payment_plan_penalty_invoice',
                    'payment_plan_id' => (int) $plan->id,
                    'payment_plan_charge_id' => (int) $charge->id,
                    'invoice_id' => (int) $charge->invoice_id,
                ],
            ));
            $delivered = true;
        }

        if (! $delivered) {
            throw new \RuntimeException('No eligible penalty invoice notification recipient was found.');
        }
    }
}
