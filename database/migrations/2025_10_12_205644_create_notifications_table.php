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
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->nullable(); // User who receives the notification
            $table->string('user_type'); // 'partner', 'admin', 'student', etc.
            $table->string('type'); // 'moa_status', 'application_status', 'contract_expiration', etc.
            $table->string('title');
            $table->text('message');
            $table->json('data')->nullable(); // Additional data like links, IDs, etc.
            $table->boolean('is_read')->default(false);
            $table->timestamp('read_at')->nullable();
            $table->string('priority')->default('medium'); // 'low', 'medium', 'high', 'urgent'
            $table->timestamps();

            // Indexes
            $table->index(['user_id', 'user_type']);
            $table->index(['user_type', 'is_read']);
            $table->index('type');
            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};