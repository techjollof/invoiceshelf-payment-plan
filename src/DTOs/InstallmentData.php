<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\DTOs;

readonly class InstallmentData
{
    public function __construct(
        public int $companyId,
        public int $paymentPlanId,
        public int $installmentNumber,
        public string $dueDate,
        public int $amount,
        public ?int $invoiceId = null,
    ) {}

    public static function fromArray(array $data): self
    {
        return new self(
            companyId: $data['company_id'],
            paymentPlanId: $data['payment_plan_id'],
            installmentNumber: $data['installment_number'],
            dueDate: $data['due_date'],
            amount: $data['amount'],
            invoiceId: $data['invoice_id'] ?? null,
        );
    }

    public function toArray(): array
    {
        return [
            'company_id' => $this->companyId,
            'payment_plan_id' => $this->paymentPlanId,
            'installment_number' => $this->installmentNumber,
            'due_date' => $this->dueDate,
            'amount' => $this->amount,
            'invoice_id' => $this->invoiceId,
        ];
    }
}
