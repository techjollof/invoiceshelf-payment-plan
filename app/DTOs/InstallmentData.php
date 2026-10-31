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
        public int $principalAmount = 0,
        public int $interestAmount = 0,
    ) {}

    public static function fromArray(array $data): self
    {
        return new self(
            companyId: $data['company_id'],
            paymentPlanId: $data['payment_plan_id'],
            installmentNumber: $data['installment_number'],
            dueDate: $data['due_date'],
            amount: $data['amount'],
            principalAmount: $data['principal_amount'] ?? 0,
            interestAmount: $data['interest_amount'] ?? 0,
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
            'principal_amount' => $this->principalAmount,
            'interest_amount' => $this->interestAmount,
        ];
    }
}
