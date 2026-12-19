<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payment_plans', function (Blueprint $table) {
            $table->unsignedInteger('down_payment_collected_amount')->default(0)->after('down_payment_amount');
        });

        Schema::table('payment_plan_activities', function (Blueprint $table) {
            $table->unsignedInteger('payment_plan_id')->nullable()->change();
            $table->string('payment_plan_reference', 100)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('payment_plan_activities', function (Blueprint $table) {
            $table->dropColumn('payment_plan_reference');
        });

        Schema::table('payment_plans', function (Blueprint $table) {
            $table->dropColumn('down_payment_collected_amount');
        });
    }
};
