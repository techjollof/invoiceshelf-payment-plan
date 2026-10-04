<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Tests\Unit;

use Modules\PaymentPlan\Services\PaymentPlanScheduleService;
use PHPUnit\Framework\TestCase;

class PaymentPlanScheduleServiceTest extends TestCase
{
    private PaymentPlanScheduleService $service;

    protected function setUp(): void
    {
        $this->service = new PaymentPlanScheduleService;
    }

    public function test_generate_automatic_schedule_monthly(): void
    {
        $schedule = $this->service->generateAutomaticSchedule(
            300000, // $3,000.00
            30,
            PaymentPlanScheduleService::FREQUENCY_MONTHLY,
            '2026-10-01'
        );

        $this->assertCount(30, $schedule);
        $this->assertEquals(10000, $schedule[0]->amount); // $100.00
        $this->assertEquals(10000, $schedule[1]->amount);
        $this->assertEquals(10000, $schedule[29]->amount); // Last installment absorbs remainder
        $this->assertEquals('2026-10-01', $schedule[0]->dueDate);
        $this->assertEquals('2026-11-01', $schedule[1]->dueDate);
        $this->assertEquals('2029-03-01', $schedule[29]->dueDate); // 30 months later
    }

    public function test_generate_automatic_schedule_handles_month_end_and_leap_year_dates(): void
    {
        $schedule = $this->service->generateAutomaticSchedule(
            30000,
            3,
            PaymentPlanScheduleService::FREQUENCY_MONTHLY,
            '2028-01-31'
        );

        $this->assertSame(['2028-01-31', '2028-02-29', '2028-03-29'], array_map(
            fn ($installment) => $installment->dueDate,
            $schedule,
        ));
    }

    public function test_generate_automatic_schedule_rounding(): void
    {
        $schedule = $this->service->generateAutomaticSchedule(
            100000, // $1,000.00
            3,
            PaymentPlanScheduleService::FREQUENCY_MONTHLY,
            '2026-10-01'
        );

        $this->assertCount(3, $schedule);
        $this->assertEquals(33333, $schedule[0]->amount); // $333.33
        $this->assertEquals(33333, $schedule[1]->amount); // $333.33
        $this->assertEquals(33334, $schedule[2]->amount); // $333.34 (absorbs remainder)
        $this->assertEquals(100000, array_reduce($schedule, fn ($c, $i) => $c + $i->amount, 0));
    }

    public function test_generate_automatic_schedule_weekly(): void
    {
        $schedule = $this->service->generateAutomaticSchedule(
            100000,
            4,
            PaymentPlanScheduleService::FREQUENCY_WEEKLY,
            '2026-10-01'
        );

        $this->assertCount(4, $schedule);
        $this->assertEquals('2026-10-01', $schedule[0]->dueDate);
        $this->assertEquals('2026-10-08', $schedule[1]->dueDate);
        $this->assertEquals('2026-10-15', $schedule[2]->dueDate);
        $this->assertEquals('2026-10-22', $schedule[3]->dueDate);
    }

    public function test_generate_automatic_schedule_biweekly(): void
    {
        $schedule = $this->service->generateAutomaticSchedule(
            100000,
            2,
            PaymentPlanScheduleService::FREQUENCY_BIWEEKLY,
            '2026-10-01'
        );

        $this->assertCount(2, $schedule);
        $this->assertEquals('2026-10-01', $schedule[0]->dueDate);
        $this->assertEquals('2026-10-15', $schedule[1]->dueDate);
    }

    public function test_generate_automatic_schedule_quarterly(): void
    {
        $schedule = $this->service->generateAutomaticSchedule(
            120000,
            4,
            PaymentPlanScheduleService::FREQUENCY_QUARTERLY,
            '2026-01-01'
        );

        $this->assertCount(4, $schedule);
        $this->assertEquals('2026-01-01', $schedule[0]->dueDate);
        $this->assertEquals('2026-04-01', $schedule[1]->dueDate);
        $this->assertEquals('2026-07-01', $schedule[2]->dueDate);
        $this->assertEquals('2026-10-01', $schedule[3]->dueDate);
    }

    public function test_generate_automatic_schedule_every_n_days(): void
    {
        $schedule = $this->service->generateAutomaticSchedule(
            100000,
            3,
            PaymentPlanScheduleService::FREQUENCY_DAYS,
            '2026-10-01',
            0,
            10,
        );

        $this->assertSame(['2026-10-01', '2026-10-11', '2026-10-21'], array_map(
            fn ($installment) => $installment->dueDate,
            $schedule,
        ));
    }

    public function test_days_frequency_requires_a_positive_interval(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('requires an interval');

        $this->service->generateAutomaticSchedule(
            100000,
            3,
            PaymentPlanScheduleService::FREQUENCY_DAYS,
            '2026-10-01',
        );
    }

    public function test_validate_manual_schedule_success(): void
    {
        $installments = [
            ['amount' => 50000, 'due_date' => '2026-10-01'],
            ['amount' => 50000, 'due_date' => '2026-11-01'],
        ];

        $this->service->validateManualSchedule($installments, 100000);
        $this->assertTrue(true);
    }

    public function test_validate_manual_schedule_underpayment(): void
    {
        $installments = [
            ['amount' => 40000, 'due_date' => '2026-10-01'],
            ['amount' => 40000, 'due_date' => '2026-11-01'],
        ];

        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('must equal financed total');
        $this->service->validateManualSchedule($installments, 100000);
    }

    public function test_validate_manual_schedule_overpayment(): void
    {
        $installments = [
            ['amount' => 60000, 'due_date' => '2026-10-01'],
            ['amount' => 60000, 'due_date' => '2026-11-01'],
        ];

        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('cannot exceed financed total');
        $this->service->validateManualSchedule($installments, 100000);
    }

    public function test_validate_manual_schedule_zero_amount(): void
    {
        $installments = [
            ['amount' => 0, 'due_date' => '2026-10-01'],
            ['amount' => 100000, 'due_date' => '2026-11-01'],
        ];

        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('amount must be greater than 0');
        $this->service->validateManualSchedule($installments, 100000);
    }

    public function test_validate_manual_schedule_invalid_date(): void
    {
        $installments = [
            ['amount' => 50000, 'due_date' => 'invalid-date'],
            ['amount' => 50000, 'due_date' => '2026-11-01'],
        ];

        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('invalid due date');
        $this->service->validateManualSchedule($installments, 100000);
    }

    public function test_get_last_due_date(): void
    {
        $schedule = $this->service->generateAutomaticSchedule(
            300000,
            30,
            PaymentPlanScheduleService::FREQUENCY_MONTHLY,
            '2026-10-01'
        );

        $lastDueDate = $this->service->getLastDueDate($schedule);
        $this->assertEquals('2029-03-01', $lastDueDate);
    }

    public function test_get_last_due_date_empty(): void
    {
        $this->assertNull($this->service->getLastDueDate([]));
    }

    public function test_generate_automatic_schedule_zero_installments(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('Installment count must be greater than 0');
        $this->service->generateAutomaticSchedule(100000, 0, 'monthly', '2026-10-01');
    }

    public function test_generate_automatic_schedule_zero_financed_total(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('Financed total must be greater than 0');
        $this->service->generateAutomaticSchedule(0, 12, 'monthly', '2026-10-01');
    }

    public function test_generate_automatic_schedule_invalid_frequency(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('Unsupported frequency');
        $this->service->generateAutomaticSchedule(100000, 12, 'invalid', '2026-10-01');
    }
}
