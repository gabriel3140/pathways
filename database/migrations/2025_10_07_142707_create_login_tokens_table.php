<?php

// database/migrations/2025_10_07_000002_create_login_tokens_table.php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
  public function up(): void {
    Schema::create('login_tokens', function (Blueprint $table) {
      $table->id();
      $table->string('email');              // who this token is for
      $table->string('token')->unique();    // e.g., XJTZ-MQVL-RKNE
      $table->timestamp('expires_at');
      $table->boolean('used')->default(false);
      $table->timestamps();
    });
  }
  public function down(): void { Schema::dropIfExists('login_tokens'); }
};

