<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const TABLE = 'payment_plan_notification_deliveries';

    private const COMPANY_PLAN_INDEX = 'pp_notification_company_plan_idx';

    private const DELIVERY_UNIQUE_INDEX = 'payment_plan_notification_delivery_unique';

    public function up(): void
    {
        if (! Schema::hasTable(self::TABLE)) {
            Schema::create(self::TABLE, function (Blueprint $table): void {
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
            });
        }

        if (! $this->hasIndex(self::TABLE, self::COMPANY_PLAN_INDEX)) {
            Schema::table(self::TABLE, function (Blueprint $table): void {
                $table->index(
                    ['company_id', 'payment_plan_id'],
                    self::COMPANY_PLAN_INDEX,
                );
            });
        }

        if (! $this->hasIndex(self::TABLE, self::DELIVERY_UNIQUE_INDEX)) {
            Schema::table(self::TABLE, function (Blueprint $table): void {
                $table->unique(
                    ['installment_id', 'event', 'channel', 'recipient'],
                    self::DELIVERY_UNIQUE_INDEX,
                );
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists(self::TABLE);
    }

    private function hasIndex(string $table, string $index): bool
    {
        foreach (Schema::getIndexes($table) as $existing) {
            if (($existing['name'] ?? null) === $index) {
                return true;
            }
        }

        return false;
    }
};
