<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('student_password_resets', function (Blueprint $table) {
            $table->id();
            $table->string('student_id')->index(); // Reference to students table
            $table->string('email');
            $table->string('reset_code', 6); // 6-digit code (stored as hash)
            $table->timestamp('expires_at'); // Code expiration (15 minutes)
            $table->boolean('is_used')->default(false); // Track if code was used
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_password_resets');
    }
};
