<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_plan_activities', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('company_id');
            $table->unsignedInteger('payment_plan_id');
            $table->unsignedInteger('user_id')->nullable();
            $table->string('action', 50);
            $table->json('meta')->nullable();
            $table->timestamps();

            $table->index('company_id');
            $table->index('payment_plan_id');
            $table->index('user_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_plan_activities');
    }
};
