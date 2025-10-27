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
        Schema::create('partner_evaluations', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('ojt_id');
            $table->string('student_id');
            $table->unsignedBigInteger('partner_id');
            $table->string('company_name');
            $table->string('position');
            $table->string('supervisor_name')->nullable();
            $table->string('supervisor_title')->nullable();
            $table->string('internship_period');
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->integer('hours_completed')->default(0);
            $table->integer('required_hours')->default(0);
            
            // Skills ratings (JSON)
            $table->json('skills_ratings')->nullable();
            
            // Performance questions (JSON)
            $table->json('performance_ratings')->nullable();
            
            // Overall assessment
            $table->string('overall_rating')->nullable();
            $table->string('would_recommend')->nullable();
            $table->boolean('would_hire')->default(false);
            $table->boolean('future_opportunities')->default(false);
            
            // Comments and feedback
            $table->text('comments')->nullable();
            $table->text('improvements')->nullable();
            $table->text('strengths')->nullable();
            $table->text('challenges')->nullable();
            $table->text('learning_outcomes')->nullable();
            $table->text('company_recommendation')->nullable();
            $table->text('additional_feedback')->nullable();
            
            // Metadata
            $table->string('evaluated_by')->default('Partner');
            $table->datetime('evaluation_date');
            $table->string('evaluation_type')->default('partner_evaluation');
            $table->datetime('submitted_at')->nullable();
            $table->enum('status', ['draft', 'submitted'])->default('draft');
            
            $table->timestamps();

            // Foreign key constraints
            $table->foreign('ojt_id')->references('id')->on('ongoing_ojts')->onDelete('cascade');
            $table->foreign('student_id')->references('student_id')->on('students')->onDelete('cascade');
            $table->foreign('partner_id')->references('id')->on('partners')->onDelete('cascade');

            // Indexes for better performance
            $table->index(['ojt_id', 'status']);
            $table->index(['student_id', 'status']);
            $table->index(['partner_id', 'status']);
            $table->index('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('partner_evaluations');
    }
};
