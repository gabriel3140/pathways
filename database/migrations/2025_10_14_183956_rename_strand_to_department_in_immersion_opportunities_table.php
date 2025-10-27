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
        // First, temporarily change column to VARCHAR to allow any values
        DB::statement("ALTER TABLE immersion_opportunities MODIFY COLUMN strand VARCHAR(10)");
        
        // Then update existing data to map old values to new values
        DB::statement("UPDATE immersion_opportunities SET strand = 'SACE' WHERE strand = 'STEM'");
        DB::statement("UPDATE immersion_opportunities SET strand = 'SABM' WHERE strand = 'ABM'");
        DB::statement("UPDATE immersion_opportunities SET strand = 'SAHS' WHERE strand = 'HUMSS'");
        
        // Finally, update the enum values
        DB::statement("ALTER TABLE immersion_opportunities MODIFY COLUMN strand ENUM('SACE', 'SABM', 'SAHS')");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // First, temporarily change column to VARCHAR to allow any values
        DB::statement("ALTER TABLE immersion_opportunities MODIFY COLUMN strand VARCHAR(10)");
        
        // Then revert the data mapping
        DB::statement("UPDATE immersion_opportunities SET strand = 'STEM' WHERE strand = 'SACE'");
        DB::statement("UPDATE immersion_opportunities SET strand = 'ABM' WHERE strand = 'SABM'");
        DB::statement("UPDATE immersion_opportunities SET strand = 'HUMSS' WHERE strand = 'SAHS'");
        
        // Finally, revert the enum values
        DB::statement("ALTER TABLE immersion_opportunities MODIFY COLUMN strand ENUM('STEM', 'ABM', 'HUMSS')");
    }
};
