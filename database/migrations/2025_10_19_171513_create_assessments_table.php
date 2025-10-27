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
        Schema::create('assessments', function (Blueprint $table) {
            $table->id();
            $table->string('student_id');
            $table->unsignedBigInteger('internship_id');
            $table->string('company_name');
            $table->string('position');
            $table->date('start_date');
            $table->date('end_date');
            
            // Overall Experience
            $table->integer('overall_rating'); // 1-5
            $table->enum('would_recommend', ['yes', 'maybe', 'no']);
            $table->enum('experience_met_expectations', ['exceeded', 'met', 'below']);
            
            // Work Environment (0-5, 0 means not rated)
            $table->integer('work_environment_rating')->default(0);
            $table->integer('supervisor_support_rating')->default(0);
            $table->integer('team_collaboration_rating')->default(0);
            $table->integer('work_life_balance_rating')->default(0);
            
            // Learning & Development (0-5, 0 means not rated)
            $table->integer('learning_opportunities_rating')->default(0);
            $table->integer('skill_development_rating')->default(0);
            $table->integer('career_guidance_rating')->default(0);
            $table->integer('training_quality_rating')->default(0);
            
            // Company Culture (0-5, 0 means not rated)
            $table->integer('company_culture_rating')->default(0);
            $table->integer('communication_rating')->default(0);
            $table->integer('diversity_inclusion_rating')->default(0);
            $table->integer('innovation_rating')->default(0);
            
            // Specific Feedback
            $table->text('strengths');
            $table->text('areas_for_improvement');
            $table->text('most_valuable_experience');
            $table->text('challenges_faced')->nullable();
            $table->text('suggestions_for_improvement')->nullable();
            
            // Additional Comments
            $table->text('additional_comments')->nullable();
            
            // Contact Information
            $table->boolean('contact_permission')->default(false);
            $table->boolean('follow_up_interest')->default(false);
            
            // System fields
            $table->timestamp('submitted_at');
            $table->enum('status', ['pending_validation', 'validated', 'rejected'])->default('pending_validation');
            $table->timestamp('validated_at')->nullable();
            $table->string('validated_by')->nullable();
            $table->text('validation_notes')->nullable();
            
            $table->timestamps();
            
            // Foreign keys
            $table->foreign('student_id')->references('student_id')->on('students')->onDelete('cascade');
            $table->foreign('internship_id')->references('id')->on('applications')->onDelete('cascade');
            
            // Indexes
            $table->index(['student_id', 'internship_id']);
            $table->index('status');
            $table->index('submitted_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('assessments');
    }
};
