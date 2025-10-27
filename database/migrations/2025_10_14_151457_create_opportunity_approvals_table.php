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
        Schema::create('opportunity_approvals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('immersion_opportunity_id')->constrained()->onDelete('cascade');
            $table->foreignId('reviewer_id')->constrained('users')->onDelete('cascade'); // OJT Coordinator or AILPO
            $table->enum('reviewer_role', ['OJT Coordinator', 'AILPO']);
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
            $table->text('review_notes')->nullable(); // Comments from reviewer
            $table->text('rejection_reason')->nullable(); // Reason if rejected
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
            
            // Ensure one approval per opportunity per reviewer role
            $table->unique(['immersion_opportunity_id', 'reviewer_role'], 'opp_approvals_opp_role_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('opportunity_approvals');
    }
};