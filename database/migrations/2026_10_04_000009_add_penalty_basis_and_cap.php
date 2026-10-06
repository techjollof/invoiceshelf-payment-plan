<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('payment_plans', 'overdue_penalty_basis')) {
            Schema::table('payment_plans', function (Blueprint $table): void {
                $table->string('overdue_penalty_basis', 30)
                    ->default('installment_total')
                    ->after('overdue_penalty_scope');
            });
        }

        if (! Schema::hasColumn('payment_plans', 'overdue_penalty_max_amount')) {
            Schema::table('payment_plans', function (Blueprint $table): void {
                $table->unsignedBigInteger('overdue_penalty_max_amount')
                    ->default(0)
                    ->after('overdue_penalty_amount');
            });
        }
    }

    public function down(): void
    {
        $columns = array_filter([
            'overdue_penalty_basis',
            'overdue_penalty_max_amount',
        ], fn (string $column): bool => Schema::hasColumn('payment_plans', $column));

        if ($columns !== []) {
            Schema::table('payment_plans', function (Blueprint $table) use ($columns): void {
                $table->dropColumn($columns);
            });
        }
    }
};
