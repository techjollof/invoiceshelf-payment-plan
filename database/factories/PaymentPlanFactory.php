<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Modules\PaymentPlan\Models\PaymentPlan;

class PaymentPlanFactory extends Factory
{
    protected $model = PaymentPlan::class;

    public function definition(): array
    {
        return [
            'reference' => 'PP-'.$this->faker->unique()->numerify('#####'),
            'original_amount' => $this->faker->numberBetween(10000, 1000000),
            'down_payment_amount' => 0,
            'financed_amount' => 0,
            'interest_type' => PaymentPlan::INTEREST_NONE,
            'interest_rate' => 0,
            'interest_amount' => 0,
            'financed_total' => 0,
            'schedule_type' => PaymentPlan::SCHEDULE_AUTOMATIC,
            'invoice_generation_mode' => PaymentPlan::INVOICE_GENERATION_CHILD,
            'installment_count' => $this->faker->numberBetween(1, 60),
            'frequency' => 'monthly',
            'first_due_date' => $this->faker->date(),
            'last_due_date' => $this->faker->date(),
            'status' => PaymentPlan::STATUS_DRAFT,
        ];
    }

    public function withCompany(int $companyId): static
    {
        return $this->state(fn (array $attributes) => [
            'company_id' => $companyId,
        ]);
    }

    public function withCustomer(int $customerId): static
    {
        return $this->state(fn (array $attributes) => [
            'customer_id' => $customerId,
        ]);
    }

    public function withOriginalInvoice(int $invoiceId): static
    {
        return $this->state(fn (array $attributes) => [
            'original_invoice_id' => $invoiceId,
        ]);
    }

    public function active(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => PaymentPlan::STATUS_ACTIVE,
        ]);
    }

    public function completed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => PaymentPlan::STATUS_COMPLETED,
        ]);
    }

    public function cancelled(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => PaymentPlan::STATUS_CANCELLED,
        ]);
    }

    public function draft(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => PaymentPlan::STATUS_DRAFT,
        ]);
    }
}
