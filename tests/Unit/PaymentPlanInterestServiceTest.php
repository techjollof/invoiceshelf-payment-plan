<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Tests\Unit;

use Modules\PaymentPlan\Models\PaymentPlan;
use Modules\PaymentPlan\Services\PaymentPlanInterestService;
use PHPUnit\Framework\TestCase;

class PaymentPlanInterestServiceTest extends TestCase
{
    private PaymentPlanInterestService $service;

    protected function setUp(): void
    {
        $this->service = new PaymentPlanInterestService;
    }

    public function test_no_interest(): void
    {
        $interest = $this->service->calculateInterest(300000, PaymentPlan::INTEREST_NONE, 0);
        $this->assertEquals(0, $interest);
    }

    public function test_percentage_interest(): void
    {
        $interest = $this->service->calculateInterest(300000, PaymentPlan::INTEREST_PERCENTAGE, 1000); // 10%
        $this->assertEquals(30000, $interest); // $300.00
    }

    public function test_percentage_interest_rounding(): void
    {
        $interest = $this->service->calculateInterest(100000, PaymentPlan::INTEREST_PERCENTAGE, 1000); // 10%
        $this->assertEquals(10000, $interest); // $100.00
    }

    public function test_fixed_interest(): void
    {
        $interest = $this->service->calculateInterest(300000, PaymentPlan::INTEREST_FIXED, 0, 50000);
        $this->assertEquals(50000, $interest); // $500.00
    }

    public function test_validate_interest_none(): void
    {
        $this->service->validateInterest(PaymentPlan::INTEREST_NONE, 0);
        $this->assertTrue(true);
    }

    public function test_validate_interest_percentage(): void
    {
        $this->service->validateInterest(PaymentPlan::INTEREST_PERCENTAGE, 1000);
        $this->assertTrue(true);
    }

    public function test_validate_interest_percentage_too_high(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->service->validateInterest(PaymentPlan::INTEREST_PERCENTAGE, 10001);
    }

    public function test_validate_interest_fixed(): void
    {
        $this->service->validateInterest(PaymentPlan::INTEREST_FIXED, 0, 50000);
        $this->assertTrue(true);
    }

    public function test_validate_interest_fixed_negative(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->service->validateInterest(PaymentPlan::INTEREST_FIXED, 0, -1000);
    }

    public function test_validate_interest_invalid_type(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->service->validateInterest('invalid', 0);
    }
}
