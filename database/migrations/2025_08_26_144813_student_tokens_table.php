<?php

// database/migrations/2025_08_26_000000_create_student_tokens_table.php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('student_tokens', function (Blueprint $table) {
            $table->id();
            $table->string('email')->index();
            $table->string('token')->unique();
            $table->timestamp('expires_at')->nullable();
            $table->boolean('is_used')->default(false);
            $table->unsignedBigInteger('used_by_student_id')->nullable();
            $table->timestamp('used_at')->nullable();
            $table->timestamps();
        });

        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->string('email')->unique();
            $table->string('name')->nullable();
            $table->string('password')->nullable(); // optional; they’ll set later
            $table->timestamps();
        });
    }

    public function down(): void {
        Schema::dropIfExists('student_tokens');
        Schema::dropIfExists('students');
    }
};

