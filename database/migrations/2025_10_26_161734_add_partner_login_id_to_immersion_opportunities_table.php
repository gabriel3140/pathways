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
            $table->unsignedBigInteger('partner_login_id')->nullable()->after('partner_id');
            $table->foreign('partner_login_id')->references('id')->on('partner_logins')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('immersion_opportunities', function (Blueprint $table) {
            $table->dropForeign(['partner_login_id']);
            $table->dropColumn('partner_login_id');
        });
    }
};
