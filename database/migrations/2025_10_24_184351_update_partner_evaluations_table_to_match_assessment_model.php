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
        Schema::table('partner_evaluations', function (Blueprint $table) {
            // Remove old columns that don't match Assessment model
            $table->dropColumn([
                'supervisor_name',
                'supervisor_title', 
                'internship_period',
                'hours_completed',
                'required_hours',
                'skills_ratings',
                'performance_ratings',
                'would_hire',
                'future_opportunities',
                'comments',
                'improvements',
                'learning_outcomes',
                'company_recommendation',
                'additional_feedback',
                'evaluated_by',
                'evaluation_date',
                'evaluation_type'
            ]);
            
            // Add new columns to match Assessment model
            $table->string('experience_met_expectations')->nullable();
            
            // Work Environment ratings
            $table->integer('work_environment_rating')->nullable();
            $table->integer('supervisor_support_rating')->nullable();
            $table->integer('team_collaboration_rating')->nullable();
            $table->integer('work_life_balance_rating')->nullable();
            
            // Learning & Development ratings
            $table->integer('learning_opportunities_rating')->nullable();
            $table->integer('skill_development_rating')->nullable();
            $table->integer('career_guidance_rating')->nullable();
            $table->integer('training_quality_rating')->nullable();
            
            // Company Culture ratings
            $table->integer('company_culture_rating')->nullable();
            $table->integer('communication_rating')->nullable();
            $table->integer('diversity_inclusion_rating')->nullable();
            $table->integer('innovation_rating')->nullable();
            
            // Specific Feedback
            $table->text('areas_for_improvement')->nullable();
            $table->text('most_valuable_experience')->nullable();
            $table->text('challenges_faced')->nullable();
            $table->text('suggestions_for_improvement')->nullable();
            
            // Additional Comments
            $table->text('additional_comments')->nullable();
            
            // Contact Information
            $table->boolean('contact_permission')->default(false);
            $table->boolean('follow_up_interest')->default(false);
            
            // System fields
            $table->datetime('validated_at')->nullable();
            $table->unsignedBigInteger('validated_by')->nullable();
            $table->text('validation_notes')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('partner_evaluations', function (Blueprint $table) {
            // Add back old columns
            $table->string('supervisor_name')->nullable();
            $table->string('supervisor_title')->nullable();
            $table->string('internship_period')->nullable();
            $table->integer('hours_completed')->default(0);
            $table->integer('required_hours')->default(0);
            $table->json('skills_ratings')->nullable();
            $table->json('performance_ratings')->nullable();
            $table->boolean('would_hire')->default(false);
            $table->boolean('future_opportunities')->default(false);
            $table->text('comments')->nullable();
            $table->text('improvements')->nullable();
            $table->text('learning_outcomes')->nullable();
            $table->text('company_recommendation')->nullable();
            $table->text('additional_feedback')->nullable();
            $table->string('evaluated_by')->default('Partner');
            $table->datetime('evaluation_date');
            $table->string('evaluation_type')->default('partner_evaluation');
            
            // Remove new columns
            $table->dropColumn([
                'experience_met_expectations',
                'work_environment_rating',
                'supervisor_support_rating',
                'team_collaboration_rating',
                'work_life_balance_rating',
                'learning_opportunities_rating',
                'skill_development_rating',
                'career_guidance_rating',
                'training_quality_rating',
                'company_culture_rating',
                'communication_rating',
                'diversity_inclusion_rating',
                'innovation_rating',
                'areas_for_improvement',
                'most_valuable_experience',
                'challenges_faced',
                'suggestions_for_improvement',
                'additional_comments',
                'contact_permission',
                'follow_up_interest',
                'validated_at',
                'validated_by',
                'validation_notes'
            ]);
        });
    }
};
