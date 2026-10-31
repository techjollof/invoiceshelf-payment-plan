<?php

declare(strict_types=1);

namespace Modules\PaymentPlan\Lifecycle;

use InvoiceShelf\Modules\Contracts\DataCleanup as DataCleanupContract;

final class DataCleanup implements DataCleanupContract
{
    public function cleanup(): void
    {
        // Reversible migrations remove all module-owned database data.
    }
}
