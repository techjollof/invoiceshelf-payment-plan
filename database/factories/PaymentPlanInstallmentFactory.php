<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Modules\PaymentPlan\Models\PaymentPlanInstallment;

class PaymentPlanInstallmentFactory extends Factory
{
    protected $model = PaymentPlanInstallment::class;

    public function definition(): array
    {
        static $installmentNumber = 0;
        $installmentNumber++;

        return [
            'installment_number' => $installmentNumber,
            'due_date' => $this->faker->date(),
            'amount' => $this->faker->numberBetween(1000, 100000),
            'invoice_id' => null,
        ];
    }

    public function withCompany(int $companyId): static
    {
        return $this->state(fn (array $attributes) => [
            'company_id' => $companyId,
        ]);
    }

    public function withPaymentPlan(int $paymentPlanId): static
    {
        return $this->state(fn (array $attributes) => [
            'payment_plan_id' => $paymentPlanId,
        ]);
    }

    public function withInvoice(int $invoiceId): static
    {
        return $this->state(fn (array $attributes) => [
            'invoice_id' => $invoiceId,
        ]);
    }
}
