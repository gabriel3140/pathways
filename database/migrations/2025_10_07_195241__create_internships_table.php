<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
  public function up(): void {
    Schema::create('internships', function (Blueprint $table) {
      $table->id();
      $table->string('company');
      $table->string('position');
      $table->string('department')->nullable();
      $table->text('description')->nullable();
      $table->text('requirements')->nullable();
      $table->string('duration')->nullable();
      $table->date('start_date')->nullable();
      $table->date('end_date')->nullable();
      $table->integer('slots')->default(0);
      $table->integer('available_slots')->default(0);
      $table->string('location')->nullable();
      $table->string('contact_person')->nullable();
      $table->string('email')->nullable();
      $table->string('phone')->nullable();
      $table->string('program')->nullable();         // preferred program
      $table->json('tech_skills')->nullable();       // ["React","AutoCAD"]
      $table->json('soft_skills')->nullable();       // optional
      $table->json('industries')->nullable();        // ["Software","Marketing"]
      $table->unsignedInteger('success_rate')->default(0);
      $table->foreignId('partner_id')->nullable()->constrained('partners')->nullOnDelete();
      $table->timestamps();
    });
  }

  public function down(): void {
    Schema::dropIfExists('internships');
  }
};
