<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('payment_plans', 'frequency_interval_days')) {
            Schema::table('payment_plans', function (Blueprint $table): void {
                $table->unsignedInteger('frequency_interval_days')->nullable();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('payment_plans', 'frequency_interval_days')) {
            Schema::table('payment_plans', function (Blueprint $table): void {
                $table->dropColumn('frequency_interval_days');
            });
        }
    }
};
