<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const TABLE = 'payment_plan_penalty_deliveries';

    public function up(): void
    {
        Schema::table('payment_plan_charges', function (Blueprint $table): void {
            if (! Schema::hasColumn('payment_plan_charges', 'invoice_status')) {
                $table->string('invoice_status', 20)->default('sent')->after('idempotency_key');
            }

            if (! Schema::hasColumn('payment_plan_charges', 'released_at')) {
                $table->timestamp('released_at')->nullable()->after('assessed_on');
            }

            if (! Schema::hasColumn('payment_plan_charges', 'waived_at')) {
                $table->timestamp('waived_at')->nullable()->after('released_at');
            }

            if (! Schema::hasColumn('payment_plan_charges', 'waived_by')) {
                $table->unsignedInteger('waived_by')->nullable()->after('waived_at');
            }

            if (! Schema::hasColumn('payment_plan_charges', 'waiver_reason')) {
                $table->string('waiver_reason', 255)->nullable()->after('waived_by');
            }
        });

        if (! Schema::hasTable(self::TABLE)) {
            Schema::create(self::TABLE, function (Blueprint $table): void {
                $table->increments('id');
                $table->unsignedInteger('company_id');
                $table->unsignedInteger('payment_plan_id');
                $table->unsignedInteger('payment_plan_charge_id');
                $table->unsignedInteger('invoice_id');
                $table->string('recipient_type', 30);
                $table->string('channel', 20);
                $table->string('status', 20)->default('pending');
                $table->text('failure_message')->nullable();
                $table->unsignedInteger('attempt_count')->default(0);
                $table->timestamp('last_attempt_at')->nullable();
                $table->timestamp('delivered_at')->nullable();
                $table->timestamps();

                $table->index(['company_id', 'payment_plan_id'], 'pp_penalty_delivery_company_plan_idx');
                $table->index('payment_plan_charge_id', 'pp_penalty_delivery_charge_idx');
                $table->unique(
                    ['payment_plan_charge_id', 'recipient_type', 'channel'],
                    'pp_penalty_delivery_unique',
                );
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists(self::TABLE);

        $columns = array_filter([
            'invoice_status',
            'released_at',
            'waived_at',
            'waived_by',
            'waiver_reason',
        ], fn (string $column): bool => Schema::hasColumn('payment_plan_charges', $column));

        if ($columns !== []) {
            Schema::table('payment_plan_charges', function (Blueprint $table) use ($columns): void {
                $table->dropColumn($columns);
            });
        }
    }
};
