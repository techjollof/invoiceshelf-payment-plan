<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use App\Domains\Contacts\Models\Customer;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Log;
use Modules\PaymentPlan\Contracts\Host\CompanyContext;
use Modules\PaymentPlan\Contracts\Host\InvoiceDelivery;
use Modules\PaymentPlan\Contracts\Host\NotificationRecipientReader;
use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;
use Modules\PaymentPlan\Models\PaymentPlanNotificationDelivery;
use Modules\PaymentPlan\Notifications\PaymentPlanEventNotification;

final class PaymentPlanNotificationService
{
    private const MAX_ATTEMPTS = 3;

    public function __construct(
        private readonly NotificationRecipientReader $recipients,
        private readonly InvoiceDelivery $invoiceDelivery,
        private readonly PaymentPlanSettingsService $settings,
        private readonly PaymentPlanBalanceService $balances,
        private readonly CompanyContext $companyContext,
    ) {}

    /**
     * Notify configured recipients after an installment invoice is generated.
     *
     * @param  array<string, mixed>  $invoice
     */
    public function installmentInvoiceGenerated(
        PaymentPlan $plan,
        PaymentPlanInstallment $installment,
        array $invoice,
    ): int {
        $companyId = (int) $plan->company_id;
        $notifyEnabled = (bool) $this->settings->get(
            $companyId,
            'notify_when_installment_invoice_generated',
        );
        $automaticEmail = (bool) $this->settings->get(
            $companyId,
            'automatically_email_generated_invoices',
        );

        if (! $notifyEnabled && ! $automaticEmail) {
            return 0;
        }

        $subject = __('payment-plan::notifications.generated.subject');
        $body = __('payment-plan::notifications.generated.body', [
            'reference' => $plan->reference,
            'installment' => $installment->installment_number,
            'invoice' => $invoice['invoice_number'] ?? 'invoice',
        ]);
        $delivered = 0;

        if ($notifyEnabled) {
            $delivered += $this->deliverConfiguredNotifications(
                $plan,
                $installment,
                'installment_invoice_generated',
                $this->configuredRecipients(
                    $companyId,
                    (int) $plan->customer_id,
                    'notify_when_installment_invoice_generated_recipients',
                ),
                $this->settings->get(
                    $companyId,
                    'notify_when_installment_invoice_generated_channels',
                ),
                $subject,
                $body,
                [
                    'event' => 'installment_invoice_generated',
                    'payment_plan_id' => (int) $plan->id,
                    'installment_id' => (int) $installment->id,
                    'invoice_id' => (int) ($invoice['id'] ?? 0),
                ],
                $automaticEmail,
            );
        }

        if ($automaticEmail) {
            $customer = $this->recipients->customer($companyId, (int) $plan->customer_id);

            if ($customer !== null && ! empty($customer['email'])) {
                $delivered += $this->deliverGeneratedInvoiceEmail(
                    $plan,
                    $installment,
                    $invoice,
                    $customer,
                    $subject,
                    $body,
                );
            }
        }

        return $delivered;
    }

    public function notifyDueInstallments(): int
    {
        $total = 0;
        $plans = PaymentPlan::query()
            ->where('status', PaymentPlan::STATUS_ACTIVE)
            ->with('installments')
            ->get();

        foreach ($plans as $plan) {
            $companyId = (int) $plan->company_id;

            if (! $this->settings->isEnabledForCompany($companyId)) {
                continue;
            }

            if (! (bool) $this->settings->get($companyId, 'notify_before_installment_due')) {
                continue;
            }

            $leadDays = (int) $this->settings->get(
                $companyId,
                'notify_before_installment_due_days',
            );
            $today = CarbonImmutable::today($this->companyContext->timeZone($companyId));
            $latestDueDate = $today->addDays(max(0, $leadDays));
            $statuses = collect($this->balances->getInstallmentStatuses($plan))->keyBy('id');
            $installments = $plan->installments
                ->filter(fn ($installment): bool => $installment->due_date->betweenIncluded(
                    $today,
                    $latestDueDate,
                ));

            foreach ($installments as $installment) {
                $status = $statuses->get($installment->id);

                if (($status['financial_status'] ?? 'scheduled') === 'paid') {
                    continue;
                }

                $body = __('payment-plan::notifications.due_soon.body', [
                    'reference' => $plan->reference,
                    'installment' => $installment->installment_number,
                    'due_date' => $installment->due_date->format('Y-m-d'),
                ]);
                $total += $this->deliverConfiguredNotifications(
                    $plan,
                    $installment,
                    'installment_due_soon',
                    $this->configuredRecipients(
                        $companyId,
                        (int) $plan->customer_id,
                        'notify_before_installment_due_recipients',
                    ),
                    $this->settings->get(
                        $companyId,
                        'notify_before_installment_due_channels',
                    ),
                    __('payment-plan::notifications.due_soon.subject'),
                    $body,
                    [
                        'event' => 'installment_due_soon',
                        'payment_plan_id' => (int) $plan->id,
                        'installment_id' => (int) $installment->id,
                        'due_date' => $installment->due_date->format('Y-m-d'),
                    ],
                );
            }
        }

        return $total;
    }

    /**
     * @param  list<array{id:int, type:string, name:string, email:string|null}>  $recipients
     * @param  list<string>  $channels
     * @param  array<string, mixed>  $data
     */
    private function deliverConfiguredNotifications(
        PaymentPlan $plan,
        PaymentPlanInstallment $installment,
        string $event,
        array $recipients,
        array $channels,
        string $subject,
        string $body,
        array $data,
        bool $skipCustomerEmail = false,
    ): int {
        $delivered = 0;
        $laravelChannels = array_values(array_unique(array_filter(array_map(
            static fn (string $channel): ?string => match ($channel) {
                'email' => 'mail',
                'in_app' => 'database',
                default => null,
            },
            $channels,
        ))));

        foreach ($recipients as $recipient) {
            $notifiable = $this->recipients->notifiable((int) $plan->company_id, $recipient);

            if ($notifiable === null) {
                continue;
            }

            foreach ($laravelChannels as $channel) {
                if (
                    $skipCustomerEmail
                    && $channel === 'mail'
                    && $recipient['type'] === Customer::class
                ) {
                    continue;
                }

                if ($channel === 'mail' && empty($recipient['email'])) {
                    continue;
                }

                $recipientKey = $channel === 'mail'
                    ? (string) $recipient['email']
                    : $recipient['type'].':'.$recipient['id'];

                $delivered += $this->attemptDelivery(
                    $plan,
                    $installment,
                    $event,
                    $channel === 'mail' ? 'email' : 'in_app',
                    $recipientKey,
                    fn () => $notifiable->notify(new PaymentPlanEventNotification(
                        [$channel],
                        $subject,
                        $body,
                        $data,
                    )),
                );
            }
        }

        return $delivered;
    }

    /**
     * @param  array<string, mixed>  $invoice
     * @param  array{id:int, type:string, name:string, email:string|null}  $customer
     */
    private function deliverGeneratedInvoiceEmail(
        PaymentPlan $plan,
        PaymentPlanInstallment $installment,
        array $invoice,
        array $customer,
        string $subject,
        string $body,
    ): int {
        return $this->attemptDelivery(
            $plan,
            $installment,
            'generated_invoice_email',
            'email',
            (string) $customer['email'],
            fn () => $this->invoiceDelivery->sendToCustomer(
                (int) $plan->company_id,
                (int) $invoice['id'],
                $subject,
                $body,
                $this->settings->get(
                    (int) $plan->company_id,
                    'generated_invoice_attachment',
                ) === 'pdf',
            ),
        );
    }

    private function attemptDelivery(
        PaymentPlan $plan,
        PaymentPlanInstallment $installment,
        string $event,
        string $channel,
        string $recipient,
        callable $deliver,
    ): int {
        $record = PaymentPlanNotificationDelivery::query()->firstOrCreate(
            [
                'installment_id' => $installment->id,
                'event' => $event,
                'channel' => $channel,
                'recipient' => $recipient,
            ],
            [
                'company_id' => $plan->company_id,
                'payment_plan_id' => $plan->id,
                'status' => 'pending',
            ],
        );

        if ($record->status === 'delivered' || (int) $record->attempt_count >= self::MAX_ATTEMPTS) {
            return 0;
        }

        $record->attempt_count = (int) $record->attempt_count + 1;
        $record->last_attempt_at = now();
        $record->save();

        try {
            $deliver();

            $record->status = 'delivered';
            $record->failure_message = null;
            $record->delivered_at = now();
            $record->save();

            return 1;
        } catch (\Throwable $exception) {
            $record->status = 'failed';
            $record->failure_message = substr($exception->getMessage(), 0, 65535);
            $record->save();

            Log::warning('Payment Plan notification delivery failed.', [
                'payment_plan_id' => $plan->id,
                'installment_id' => $installment->id,
                'event' => $event,
                'channel' => $channel,
                'recipient' => $recipient,
                'attempt' => $record->attempt_count,
                'message' => $exception->getMessage(),
            ]);

            return 0;
        }
    }

    /**
     * @return list<array{id:int, type:string, name:string, email:string|null}>
     */
    private function configuredRecipients(int $companyId, int $customerId, string $setting): array
    {
        $configured = $this->settings->get($companyId, $setting);
        $recipients = [];

        if (in_array('customer', $configured, true)) {
            $customer = $this->recipients->customer($companyId, $customerId);

            if ($customer !== null) {
                $recipients[] = $customer;
            }
        }

        if (in_array('company_users', $configured, true)) {
            $recipients = array_merge($recipients, $this->recipients->companyUsers($companyId));
        }

        return collect($recipients)
            ->unique(fn (array $recipient): string => $recipient['type'].':'.$recipient['id'])
            ->values()
            ->all();
    }
}
