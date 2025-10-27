<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('applications', function (Blueprint $table) {
            $table->id();

            $table->string('student_id');
            $table->foreignId('internship_id')->constrained('internships')->cascadeOnDelete();

            // Applicant info
            $table->string('full_name');
            $table->string('email');
            $table->string('phone')->nullable();
            $table->text('cover_message')->nullable();

            // Optional profile fields (handy for coordinator view/filters)
            $table->string('program')->nullable();
            $table->string('year_level')->nullable();
            $table->string('school_name')->nullable();
            $table->string('gwa')->nullable();
            $table->unsignedInteger('required_hours')->nullable();

            // Files (JSON: { resume:{id,url,filename}, transcript:{...}, ... })
            $table->json('documents')->nullable();

            // Snapshot of internship when applied (so the view is stable)
            $table->json('internship_snapshot')->nullable();

            // Application status: pending | accepted | rejected | completed
            $table->enum('status', ['pending', 'accepted', 'rejected', 'completed'])->default('pending');

            $table->timestamps();

            $table->index(['student_id', 'internship_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('applications');
    }
};
