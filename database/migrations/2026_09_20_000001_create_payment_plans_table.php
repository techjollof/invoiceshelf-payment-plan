<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_plans', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('company_id');
            $table->unsignedInteger('original_invoice_id');
            $table->unsignedInteger('customer_id');
            $table->string('reference', 50)->unique();
            $table->string('status', 20)->default('draft');
            $table->unsignedBigInteger('original_amount');
            $table->unsignedBigInteger('down_payment_amount')->default(0);
            $table->string('interest_type', 20)->default('none');
            $table->unsignedInteger('interest_rate')->default(0);
            $table->unsignedBigInteger('interest_amount')->default(0);
            $table->unsignedBigInteger('financed_amount');
            $table->unsignedBigInteger('financed_total');
            $table->string('schedule_type', 20)->default('automatic');
            $table->unsignedInteger('installment_count')->default(0);
            $table->string('frequency', 20)->nullable();
            $table->date('first_due_date')->nullable();
            $table->date('last_due_date')->nullable();
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->timestamps();

            $table->index('company_id');
            $table->index('original_invoice_id');
            $table->index('customer_id');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_plans');
    }
};
