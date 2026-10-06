<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const PLANS_TABLE = 'payment_plans';

    private const SOURCE_CURRENCY_INDEX = 'payment_plans_source_currency_id_index';

    private const RECONCILIATION_REVIEW_INDEX = 'payment_plans_requires_reconciliation_review_index';

    public function up(): void
    {
        $this->addPlanColumns();
        $this->addPlanIndexes();

        DB::table(self::PLANS_TABLE)
            ->orderBy('id')
            ->select([
                'id',
                'original_invoice_id',
                'financed_amount',
                'financed_total',
            ])
            ->chunkById(100, function ($plans): void {
                foreach ($plans as $plan) {
                    $invoice = DB::table('invoices')
                        ->where('id', $plan->original_invoice_id)
                        ->select(['total', 'due_amount', 'currency_id'])
                        ->first();
                    if ($invoice !== null) {
                        DB::table(self::PLANS_TABLE)
                            ->where('id', $plan->id)
                            ->update([
                                'already_paid_amount' => max(0, (int) $invoice->total - (int) $invoice->due_amount),
                                'outstanding_amount' => (int) $invoice->due_amount,
                                'plan_principal_amount' => (int) $invoice->due_amount,
                                'source_currency_id' => (int) $invoice->currency_id,
                                'requires_reconciliation_review' => false,
                                'reconciliation_reason' => null,
                            ]);

                        continue;
                    }

                    DB::table(self::PLANS_TABLE)
                        ->where('id', $plan->id)
                        ->update([
                            'requires_reconciliation_review' => true,
                            'reconciliation_reason' => 'source_invoice_missing',
                        ]);
                }
            }, 'id');
    }

    public function down(): void
    {
        if (Schema::hasIndex(self::PLANS_TABLE, self::SOURCE_CURRENCY_INDEX)) {
            Schema::table(self::PLANS_TABLE, function (Blueprint $table): void {
                $table->dropIndex(self::SOURCE_CURRENCY_INDEX);
            });
        }

        if (Schema::hasIndex(self::PLANS_TABLE, self::RECONCILIATION_REVIEW_INDEX)) {
            Schema::table(self::PLANS_TABLE, function (Blueprint $table): void {
                $table->dropIndex(self::RECONCILIATION_REVIEW_INDEX);
            });
        }

        $columns = array_filter([
            'already_paid_amount',
            'outstanding_amount',
            'plan_principal_amount',
            'source_currency_id',
            'requires_reconciliation_review',
            'reconciliation_reason',
        ], fn (string $column): bool => Schema::hasColumn(self::PLANS_TABLE, $column));

        if ($columns !== []) {
            Schema::table(self::PLANS_TABLE, function (Blueprint $table) use ($columns): void {
                $table->dropColumn($columns);
            });
        }
    }

    private function addPlanColumns(): void
    {
        if (! Schema::hasColumn(self::PLANS_TABLE, 'already_paid_amount')) {
            Schema::table(self::PLANS_TABLE, function (Blueprint $table): void {
                $table->unsignedBigInteger('already_paid_amount')->default(0)->after('original_amount');
            });
        }

        if (! Schema::hasColumn(self::PLANS_TABLE, 'outstanding_amount')) {
            Schema::table(self::PLANS_TABLE, function (Blueprint $table): void {
                $table->unsignedBigInteger('outstanding_amount')->default(0)->after('already_paid_amount');
            });
        }

        if (! Schema::hasColumn(self::PLANS_TABLE, 'plan_principal_amount')) {
            Schema::table(self::PLANS_TABLE, function (Blueprint $table): void {
                $table->unsignedBigInteger('plan_principal_amount')->default(0)->after('outstanding_amount');
            });
        }

        if (! Schema::hasColumn(self::PLANS_TABLE, 'source_currency_id')) {
            Schema::table(self::PLANS_TABLE, function (Blueprint $table): void {
                $table->unsignedInteger('source_currency_id')->nullable()->after('customer_id');
            });
        }

        if (! Schema::hasColumn(self::PLANS_TABLE, 'requires_reconciliation_review')) {
            Schema::table(self::PLANS_TABLE, function (Blueprint $table): void {
                $table->boolean('requires_reconciliation_review')->default(true)->after('financed_total');
            });
        }

        if (! Schema::hasColumn(self::PLANS_TABLE, 'reconciliation_reason')) {
            Schema::table(self::PLANS_TABLE, function (Blueprint $table): void {
                $table->string('reconciliation_reason', 120)->nullable()->after('requires_reconciliation_review');
            });
        }
    }

    private function addPlanIndexes(): void
    {
        if (! Schema::hasIndex(self::PLANS_TABLE, ['source_currency_id'])) {
            Schema::table(self::PLANS_TABLE, function (Blueprint $table): void {
                $table->index('source_currency_id', self::SOURCE_CURRENCY_INDEX);
            });
        }

        if (! Schema::hasIndex(self::PLANS_TABLE, ['requires_reconciliation_review'])) {
            Schema::table(self::PLANS_TABLE, function (Blueprint $table): void {
                $table->index('requires_reconciliation_review', self::RECONCILIATION_REVIEW_INDEX);
            });
        }
    }

};
