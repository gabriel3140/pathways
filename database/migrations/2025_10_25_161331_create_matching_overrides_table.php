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
        Schema::create('matching_overrides', function (Blueprint $table) {
            $table->id();
            
            // Student information
            $table->string('student_id')->index();
            $table->string('student_name')->nullable();
            
            // Opportunity information
            $table->unsignedBigInteger('original_opportunity_id')->index();
            $table->string('original_opportunity_title')->nullable();
            $table->string('original_opportunity_company')->nullable();
            
            $table->unsignedBigInteger('override_opportunity_id')->index();
            $table->string('override_opportunity_title')->nullable();
            $table->string('override_opportunity_company')->nullable();
            
            // Override details
            $table->text('override_reason')->nullable();
            $table->enum('status', ['active', 'cancelled', 'expired'])->default('active');
            
            // Coordinator information
            $table->unsignedBigInteger('coordinator_id')->nullable();
            $table->string('coordinator_name')->nullable();
            $table->string('coordinator_role')->nullable();
            
            // Match score information
            $table->integer('original_match_score')->nullable();
            $table->integer('override_match_score')->nullable();
            
            // Metadata
            $table->timestamp('override_date')->useCurrent();
            $table->timestamp('expires_at')->nullable();
            $table->json('metadata')->nullable(); // For additional data
            
            $table->timestamps();
            
            // Foreign key constraints
            $table->foreign('original_opportunity_id')->references('id')->on('immersion_opportunities')->onDelete('cascade');
            $table->foreign('override_opportunity_id')->references('id')->on('immersion_opportunities')->onDelete('cascade');
            $table->foreign('coordinator_id')->references('id')->on('users')->onDelete('set null');
            
            // Indexes for better performance
            $table->index(['student_id', 'status']);
            $table->index(['coordinator_id', 'created_at']);
            $table->index(['status', 'override_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('matching_overrides');
    }
};
