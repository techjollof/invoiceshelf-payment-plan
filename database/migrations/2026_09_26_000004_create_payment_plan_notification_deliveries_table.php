<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_plan_notification_deliveries', function (Blueprint $table): void {
            $table->increments('id');
            $table->unsignedInteger('company_id');
            $table->unsignedInteger('payment_plan_id');
            $table->unsignedInteger('installment_id');
            $table->string('event', 80);
            $table->string('channel', 20);
            $table->string('recipient', 255);
            $table->string('status', 20)->default('pending');
            $table->text('failure_message')->nullable();
            $table->unsignedInteger('attempt_count')->default(0);
            $table->timestamp('last_attempt_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->timestamps();

            $table->index(['company_id', 'payment_plan_id']);
            $table->unique(
                ['installment_id', 'event', 'channel', 'recipient'],
                'payment_plan_notification_delivery_unique',
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_plan_notification_deliveries');
    }
};
