<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
  public function up(): void {
    Schema::create('ojt_coordinators', function (Blueprint $table) {
      $table->id();
      $table->string('name');
      $table->string('email')->unique();
      $table->string('department'); // SACE, SABM, SAHS
      $table->enum('status', ['active','inactive'])->default('active');
      $table->date('assigned_date')->nullable();
      $table->string('password'); // hashed
      $table->timestamps();
    });
  }

  public function down(): void {
    Schema::dropIfExists('ojt_coordinators');
  }
};
