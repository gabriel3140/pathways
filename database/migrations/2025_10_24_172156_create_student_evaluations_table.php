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
        Schema::create('student_evaluations', function (Blueprint $table) {
            $table->id();
            $table->string('student_id');
            $table->string('company_name');
            $table->string('position');
            $table->string('internship_period');
            $table->string('supervisor_name')->nullable();
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->integer('hours_completed')->default(0);
            $table->integer('required_hours')->default(0);
            
            // Experience ratings (JSON)
            $table->json('experience_ratings')->nullable();
            
            // Company questions (JSON)
            $table->json('company_ratings')->nullable();
            
            // Recommendation questions (JSON)
            $table->json('recommendation_ratings')->nullable();
            
            // Overall assessment
            $table->string('overall_rating')->nullable();
            $table->string('would_recommend')->nullable();
            
            // Comments and feedback
            $table->text('experience_highlights')->nullable();
            $table->text('challenges')->nullable();
            $table->text('learning_outcomes')->nullable();
            $table->text('suggestions')->nullable();
            $table->text('additional_comments')->nullable();
            
            // Permissions
            $table->boolean('contact_permission')->default(false);
            $table->boolean('follow_up_interest')->default(false);
            
            // Metadata
            $table->string('evaluated_by')->default('Student');
            $table->datetime('evaluation_date');
            $table->string('evaluation_type')->default('student_evaluation');
            $table->datetime('submitted_at')->nullable();
            $table->enum('status', ['draft', 'submitted'])->default('draft');
            
            $table->timestamps();

            // Foreign key constraints
            $table->foreign('student_id')->references('student_id')->on('students')->onDelete('cascade');

            // Indexes for better performance
            $table->index(['student_id', 'status']);
            $table->index('company_name');
            $table->index('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_evaluations');
    }
};
