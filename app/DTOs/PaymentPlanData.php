<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\DTOs;

use Modules\PaymentPlan\Models\PaymentPlan;

readonly class PaymentPlanData
{
    public function __construct(
        public int $companyId,
        public int $originalInvoiceId,
        public int $customerId,
        public string $reference,
        public string $status,
        public int $originalAmount,
        public int $downPaymentAmount,
        public string $interestType,
        public int $interestRate,
        public int $interestAmount,
        public int $financedAmount,
        public int $financedTotal,
        public string $scheduleType,
        public int $installmentCount,
        public ?string $frequency,
        public ?int $frequencyIntervalDays,
        public ?string $firstDueDate,
        public ?string $lastDueDate,
        public string $invoiceGenerationMode = PaymentPlan::INVOICE_GENERATION_CHILD,
        public array $installments = [],
    ) {}

    public static function fromArray(array $data): self
    {
        return new self(
            companyId: $data['company_id'],
            originalInvoiceId: $data['original_invoice_id'],
            customerId: $data['customer_id'],
            reference: $data['reference'],
            status: $data['status'],
            originalAmount: $data['original_amount'],
            downPaymentAmount: $data['down_payment_amount'],
            interestType: $data['interest_type'] ?? PaymentPlan::INTEREST_NONE,
            interestRate: $data['interest_rate'] ?? 0,
            interestAmount: $data['interest_amount'] ?? 0,
            financedAmount: $data['financed_amount'],
            financedTotal: $data['financed_total'],
            scheduleType: $data['schedule_type'],
            installmentCount: $data['installment_count'],
            frequency: $data['frequency'] ?? null,
            frequencyIntervalDays: isset($data['frequency_interval_days'])
                ? (int) $data['frequency_interval_days']
                : null,
            firstDueDate: $data['first_due_date'] ?? null,
            lastDueDate: $data['last_due_date'] ?? null,
            invoiceGenerationMode: $data['invoice_generation_mode'] ?? PaymentPlan::INVOICE_GENERATION_CHILD,
            installments: $data['installments'] ?? [],
        );
    }

    public function toArray(): array
    {
        return [
            'company_id' => $this->companyId,
            'original_invoice_id' => $this->originalInvoiceId,
            'customer_id' => $this->customerId,
            'reference' => $this->reference,
            'status' => $this->status,
            'original_amount' => $this->originalAmount,
            'down_payment_amount' => $this->downPaymentAmount,
            'interest_type' => $this->interestType,
            'interest_rate' => $this->interestRate,
            'interest_amount' => $this->interestAmount,
            'financed_amount' => $this->financedAmount,
            'financed_total' => $this->financedTotal,
            'schedule_type' => $this->scheduleType,
            'installment_count' => $this->installmentCount,
            'frequency' => $this->frequency,
            'frequency_interval_days' => $this->frequencyIntervalDays,
            'first_due_date' => $this->firstDueDate,
            'last_due_date' => $this->lastDueDate,
            'invoice_generation_mode' => $this->invoiceGenerationMode,
            'installments' => $this->installments,
        ];
    }
}
