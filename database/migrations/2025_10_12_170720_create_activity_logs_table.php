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
        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->nullable(); // Partner/Admin who performed the action
            $table->string('user_type')->nullable(); // 'partner', 'admin', 'student', etc.
            $table->string('module'); // 'Post Internship Opportunities', 'Review Student Applications', etc.
            $table->string('action'); // 'Created new internship posting', 'Reviewed application', etc.
            $table->string('description'); // Brief description of what was done
            $table->text('details')->nullable(); // Detailed information
            $table->string('status')->default('completed'); // 'completed', 'pending', 'failed'
            $table->json('metadata')->nullable(); // Additional data like IDs, names, etc.
            $table->string('ip_address')->nullable();
            $table->string('user_agent')->nullable();
            $table->timestamps();

            // Indexes for better performance
            $table->index(['user_id', 'user_type']);
            $table->index('module');
            $table->index('status');
            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('activity_logs');
    }
};