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
        Schema::create('moa_documents', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('partner_id')->nullable(); // Partner who uploaded
            $table->string('file_name');
            $table->string('original_name');
            $table->string('file_path');
            $table->string('file_size');
            $table->string('file_type');
            $table->enum('status', ['pending', 'approved', 'rejected', 'needs_revision'])->default('pending');
            $table->text('feedback')->nullable(); // Admin feedback
            $table->unsignedBigInteger('reviewed_by')->nullable(); // Admin who reviewed
            $table->timestamp('reviewed_at')->nullable();
            $table->json('metadata')->nullable(); // Additional data
            $table->timestamps();

            // Indexes
            $table->index('partner_id');
            $table->index('status');
            $table->index('reviewed_by');
            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('moa_documents');
    }
};