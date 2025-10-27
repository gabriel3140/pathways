<?php

// 1. MIGRATION FILE
// Create migration: php artisan make:migration create_immersion_opportunities_table

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('immersion_opportunities', function (Blueprint $table) {
            $table->id();
            $table->string('company_name');
            $table->string('position');
            $table->string('department');
            $table->text('description');
            $table->text('requirements')->nullable();
            $table->string('duration');
            $table->date('start_date');
            $table->date('end_date');
            $table->integer('slots');
            $table->integer('available_slots');
            $table->string('location');
            $table->string('contact_person');
            $table->string('email');
            $table->string('phone');
            $table->enum('strand', ['STEM', 'ABM', 'HUMSS']);
            $table->text('skills')->nullable();
            $table->text('benefits')->nullable();
            $table->enum('status', ['Active', 'Full', 'Closed'])->default('Active');
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('immersion_opportunities');
    }
};
