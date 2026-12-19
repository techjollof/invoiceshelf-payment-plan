<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Tests\Unit;

use PHPUnit\Framework\TestCase;
use Symfony\Component\Process\Process;

class PaymentPlanAutoloadTest extends TestCase
{
    public function test_runtime_contracts_load_without_composer_module_mappings(): void
    {
        $process = new Process([
            PHP_BINARY,
            '-r',
            <<<'PHP'
            require $argv[1].'/app/Platform/Modules/Runtime/ModuleRuntimeAutoloader.php';

            App\Platform\Modules\Runtime\ModuleRuntimeAutoloader::register('PaymentPlan', $argv[1].'/Modules');

            foreach ([
                Modules\PaymentPlan\Contracts\Host\BulkSettingsReader::class,
                Modules\PaymentPlan\Contracts\Host\InvoiceReader::class,
                Modules\PaymentPlan\Contracts\Host\InvoiceCreator::class,
            ] as $contract) {
                if (! interface_exists($contract)) {
                    throw new RuntimeException('Module runtime could not load '.$contract);
                }
            }
            PHP,
            dirname(__DIR__, 4),
        ]);

        $process->run();

        $this->assertTrue($process->isSuccessful(), $process->getErrorOutput());
    }

    public function test_bootstrap_loads_tests_and_factories_before_test_discovery(): void
    {
        $process = new Process([
            PHP_BINARY,
            '-r',
            <<<'PHP'
            require $argv[1].'/Modules/PaymentPlan/tests/bootstrap.php';

            foreach ([
                Modules\PaymentPlan\Tests\Unit\PaymentPlanSettingsServiceTest::class,
                Modules\PaymentPlan\Database\Factories\PaymentPlanFactory::class,
                Modules\PaymentPlan\Database\Factories\PaymentPlanInstallmentFactory::class,
            ] as $class) {
                if (! class_exists($class)) {
                    throw new RuntimeException('Module test bootstrap could not load '.$class);
                }
            }
            PHP,
            dirname(__DIR__, 4),
        ]);

        $process->run();

        $this->assertTrue($process->isSuccessful(), $process->getErrorOutput());
    }
}
