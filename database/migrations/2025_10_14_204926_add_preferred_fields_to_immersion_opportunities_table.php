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
        Schema::table('immersion_opportunities', function (Blueprint $table) {
            $table->json('preferred_roles')->nullable()->after('benefits');
            $table->json('preferred_locations')->nullable()->after('preferred_roles');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('immersion_opportunities', function (Blueprint $table) {
            $table->dropColumn(['preferred_roles', 'preferred_locations']);
        });
    }
};