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
        // Add 'Student' to the role enum
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('Super Admin','Admin','Dean','OJT Coordinator','AILPO','Partner','Student')");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Remove 'Student' from the role enum
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('Super Admin','Admin','Dean','OJT Coordinator','AILPO','Partner')");
    }
};
