<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Change reset_code column to accommodate bcrypt hash (60 chars)
        DB::statement('ALTER TABLE student_password_resets MODIFY COLUMN reset_code VARCHAR(255)');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Revert back to varchar(6)
        DB::statement('ALTER TABLE student_password_resets MODIFY COLUMN reset_code VARCHAR(6)');
    }
};
