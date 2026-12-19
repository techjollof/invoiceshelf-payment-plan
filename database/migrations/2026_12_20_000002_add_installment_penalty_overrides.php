<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('payment_plan_installments', 'overdue_penalty_enabled')) {
            Schema::table('payment_plan_installments', function (Blueprint $table): void {
                $table->boolean('overdue_penalty_enabled')->nullable()->after('interest_amount');
                $table->index('overdue_penalty_enabled', 'pp_installments_penalty_enabled_idx');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('payment_plan_installments', 'overdue_penalty_enabled')) {
            Schema::table('payment_plan_installments', function (Blueprint $table): void {
                $table->dropIndex('pp_installments_penalty_enabled_idx');
                $table->dropColumn('overdue_penalty_enabled');
            });
        }
    }
};
