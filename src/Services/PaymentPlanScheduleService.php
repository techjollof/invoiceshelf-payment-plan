<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Services;

use Carbon\CarbonImmutable;
use Modules\PaymentPlan\DTOs\InstallmentData;

class PaymentPlanScheduleService
{
    public const FREQUENCY_WEEKLY = 'weekly';

    public const FREQUENCY_BIWEEKLY = 'biweekly';

    public const FREQUENCY_MONTHLY = 'monthly';

    public const FREQUENCY_QUARTERLY = 'quarterly';

    public const FREQUENCY_DAYS = 'days';

    public const MAX_FREQUENCY_INTERVAL_DAYS = 3650;

    public function generateAutomaticSchedule(
        int $financedTotal,
        int $installmentCount,
        string $frequency,
        string $firstDueDate,
        int $initialPaymentAmount = 0,
        ?int $frequencyIntervalDays = null,
    ): array {
        if ($installmentCount <= 0) {
            throw new \InvalidArgumentException('Installment count must be greater than 0');
        }

        if ($financedTotal <= 0) {
            throw new \InvalidArgumentException('Financed total must be greater than 0');
        }

        if ($initialPaymentAmount < 0 || $initialPaymentAmount > $financedTotal) {
            throw new \InvalidArgumentException('Initial payment must be within the financed total');
        }

        if ($initialPaymentAmount > 0 && $installmentCount === 1 && $initialPaymentAmount !== $financedTotal) {
            throw new \InvalidArgumentException('A partial initial payment requires additional installments');
        }

        if ($initialPaymentAmount === $financedTotal && $installmentCount !== 1) {
            throw new \InvalidArgumentException('A full initial payment requires one installment');
        }

        $this->validateFrequencyInterval($frequency, $frequencyIntervalDays);

        $remainingCount = $initialPaymentAmount > 0 ? $installmentCount - 1 : $installmentCount;
        $remainingAmount = $financedTotal - $initialPaymentAmount;
        $baseAmount = $remainingCount > 0 ? intdiv($remainingAmount, $remainingCount) : 0;
        $remainder = $remainingCount > 0 ? $remainingAmount % $remainingCount : 0;

        $schedule = [];
        $dueDate = CarbonImmutable::parse($firstDueDate);

        for ($i = 1; $i <= $installmentCount; $i++) {
            $amount = $i === 1 && $initialPaymentAmount > 0
                ? $initialPaymentAmount
                : $baseAmount + ($i === $installmentCount ? $remainder : 0);

            $schedule[] = new InstallmentData(
                companyId: 0, // Will be set by caller
                paymentPlanId: 0, // Will be set by caller
                installmentNumber: $i,
                dueDate: $dueDate->format('Y-m-d'),
                amount: $amount,
            );

            $dueDate = $this->addFrequency($dueDate, $frequency, $frequencyIntervalDays);
        }

        $this->validateScheduleTotal($schedule, $financedTotal);

        return $schedule;
    }

    public function validateManualSchedule(array $installments, int $financedTotal): void
    {
        $total = array_reduce($installments, fn ($carry, $inst) => $carry + $inst['amount'], 0);

        if ($total > $financedTotal) {
            throw new \InvalidArgumentException(
                'Manual schedule total cannot exceed financed total. '.
                "Financed total: {$financedTotal}, Got: {$total}"
            );
        }

        if ($total < $financedTotal) {
            throw new \InvalidArgumentException(
                'Manual schedule total must equal financed total. '.
                "Expected: {$financedTotal}, Got: {$total}"
            );
        }

        foreach ($installments as $index => $installment) {
            if ($installment['amount'] <= 0) {
                throw new \InvalidArgumentException("Installment #{$index} amount must be greater than 0");
            }

            try {
                CarbonImmutable::parse($installment['due_date']);
            } catch (\Exception) {
                throw new \InvalidArgumentException("Installment #{$index} has invalid due date");
            }
        }
    }

    public function validateScheduleTotal(array $schedule, int $financedTotal): void
    {
        $total = array_reduce($schedule, function ($carry, $inst) {
            $amount = is_array($inst) ? ($inst['amount'] ?? 0) : ($inst->amount ?? 0);

            return $carry + $amount;
        }, 0);

        if ($total !== $financedTotal) {
            throw new \InvalidArgumentException(
                'Schedule total does not match financed total. '.
                "Expected: {$financedTotal}, Got: {$total}"
            );
        }
    }

    public function validateFrequencyInterval(string $frequency, ?int $frequencyIntervalDays): void
    {
        if ($frequency !== self::FREQUENCY_DAYS) {
            return;
        }

        if (
            $frequencyIntervalDays === null
            || $frequencyIntervalDays < 1
            || $frequencyIntervalDays > self::MAX_FREQUENCY_INTERVAL_DAYS
        ) {
            throw new \InvalidArgumentException(
                'A days frequency requires an interval between 1 and '
                .self::MAX_FREQUENCY_INTERVAL_DAYS.' days.',
            );
        }
    }

    private function addFrequency(
        CarbonImmutable $date,
        string $frequency,
        ?int $frequencyIntervalDays = null,
    ): CarbonImmutable
    {
        return match ($frequency) {
            self::FREQUENCY_WEEKLY => $date->addWeek(),
            self::FREQUENCY_BIWEEKLY => $date->addWeeks(2),
            self::FREQUENCY_MONTHLY => $date->addMonthNoOverflow(),
            self::FREQUENCY_QUARTERLY => $date->addMonthsNoOverflow(3),
            self::FREQUENCY_DAYS => $date->addDays((int) $frequencyIntervalDays),
            default => throw new \InvalidArgumentException("Unsupported frequency: {$frequency}"),
        };
    }

    public function getSupportedFrequencies(): array
    {
        return [
            self::FREQUENCY_WEEKLY => 'Weekly',
            self::FREQUENCY_BIWEEKLY => 'Bi-weekly',
            self::FREQUENCY_MONTHLY => 'Monthly',
            self::FREQUENCY_QUARTERLY => 'Quarterly',
            self::FREQUENCY_DAYS => 'Every N days',
        ];
    }

    public function getLastDueDate(array $schedule): ?string
    {
        if (empty($schedule)) {
            return null;
        }

        $last = end($schedule);

        return $last->dueDate;
    }
}
