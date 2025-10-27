<?php

// database/migrations/2025_10_07_000001_create_students_table.php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
  public function up(): void {
    Schema::create('students', function (Blueprint $table) {
      $table->string('student_id')->primary();              // PK
      $table->string('first_name');
      $table->string('last_name');
      $table->string('email')->unique();
      $table->string('phone')->nullable();
      $table->string('password');                           // hashed
      $table->string('school_name');
      $table->string('department');
      $table->string('academic_program');

      // preferences & skills (JSON for flexibility)
      $table->json('technical_skills')->nullable();         // ["React","SQL"]
      $table->json('soft_skills')->nullable();              // ["Teamwork","Communication"]
      $table->json('preferred_industries')->nullable();     // ["Software Development","Fintech"]
      $table->json('preferred_locations')->nullable();      // ["Lipa City","Remote"]

      $table->timestamps();
    });
  }
  public function down(): void { Schema::dropIfExists('students'); }
};

