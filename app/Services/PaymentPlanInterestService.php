<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use Modules\PaymentPlan\Models\PaymentPlan;

class PaymentPlanInterestService
{
    public function calculateInterest(
        int $financedAmount,
        string $interestType,
        int $interestRate,
        ?int $interestAmount = null
    ): int {
        return match ($interestType) {
            PaymentPlan::INTEREST_PERCENTAGE => $this->calculatePercentageInterest($financedAmount, $interestRate),
            PaymentPlan::INTEREST_FIXED => $interestAmount ?? 0,
            default => 0,
        };
    }

    public function calculatePercentageInterest(int $financedAmount, int $interestRate): int
    {
        if ($interestRate <= 0) {
            return 0;
        }

        // interestRate is in basis points (10000 = 100%)
        return (int) round(($financedAmount * $interestRate) / 10000);
    }

    public function validateInterest(string $interestType, int $interestRate, ?int $interestAmount = null): void
    {
        if (! in_array($interestType, [
            PaymentPlan::INTEREST_NONE,
            PaymentPlan::INTEREST_PERCENTAGE,
            PaymentPlan::INTEREST_FIXED,
        ], true)) {
            throw new \InvalidArgumentException('Invalid interest type');
        }

        if ($interestType === PaymentPlan::INTEREST_PERCENTAGE) {
            if ($interestRate < 0 || $interestRate > 10000) {
                throw new \InvalidArgumentException('Interest rate must be between 0 and 10000 (percentage in basis points)');
            }
        }

        if ($interestType === PaymentPlan::INTEREST_FIXED) {
            if (($interestAmount ?? 0) < 0) {
                throw new \InvalidArgumentException('Fixed interest amount cannot be negative');
            }
        }
    }
}
