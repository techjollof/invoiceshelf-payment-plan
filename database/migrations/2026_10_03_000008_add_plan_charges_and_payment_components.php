<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payment_plans', function (Blueprint $table): void {
            $table->boolean('overdue_penalty_enabled')->default(false)->after('interest_amount');
            $table->string('overdue_penalty_type', 20)->default('none')->after('overdue_penalty_enabled');
            $table->unsignedInteger('overdue_penalty_rate')->default(0)->after('overdue_penalty_type');
            $table->unsignedBigInteger('overdue_penalty_amount')->default(0)->after('overdue_penalty_rate');
            $table->string('overdue_penalty_scope', 30)->default('per_installment')->after('overdue_penalty_amount');
            $table->unsignedInteger('overdue_grace_period_days')->default(0)->after('overdue_penalty_scope');
        });

        Schema::table('payment_plan_installments', function (Blueprint $table): void {
            $table->unsignedBigInteger('principal_amount')->default(0)->after('amount');
            $table->unsignedBigInteger('interest_amount')->default(0)->after('principal_amount');
        });

        DB::table('payment_plan_installments')
            ->where('principal_amount', 0)
            ->update([
                'principal_amount' => DB::raw('amount'),
                'interest_amount' => 0,
            ]);

        Schema::create('payment_plan_charges', function (Blueprint $table): void {
            $table->increments('id');
            $table->unsignedInteger('company_id');
            $table->unsignedInteger('payment_plan_id');
            $table->unsignedInteger('payment_plan_installment_id')->nullable();
            $table->unsignedInteger('invoice_id');
            $table->string('type', 30);
            $table->unsignedBigInteger('amount');
            $table->unsignedBigInteger('basis_amount')->default(0);
            $table->unsignedInteger('rate')->default(0);
            $table->string('idempotency_key', 100);
            $table->date('assessed_on');
            $table->timestamps();

            $table->index('company_id');
            $table->index('payment_plan_id');
            $table->index('payment_plan_installment_id');
            $table->unique('invoice_id');
            $table->unique(['payment_plan_id', 'idempotency_key'], 'payment_plan_charge_idempotency_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_plan_charges');

        Schema::table('payment_plan_installments', function (Blueprint $table): void {
            $table->dropColumn(['principal_amount', 'interest_amount']);
        });

        Schema::table('payment_plans', function (Blueprint $table): void {
            $table->dropColumn([
                'overdue_penalty_enabled',
                'overdue_penalty_type',
                'overdue_penalty_rate',
                'overdue_penalty_amount',
                'overdue_penalty_scope',
                'overdue_grace_period_days',
            ]);
        });
    }
};
