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
        Schema::table('partners', function (Blueprint $table) {
            // Add new columns for partnership recommendations
            $table->string('corporate_name')->nullable()->after('name');
            $table->string('initials', 10)->nullable()->after('corporate_name');
            $table->enum('type', [
                'Academic Institution', 
                'Corporate Partner', 
                'Government Agency', 
                'NGO', 
                'International Organization'
            ])->nullable()->after('initials');
            $table->string('location')->nullable()->after('type');
            $table->string('industry_type')->nullable()->after('location');
            $table->string('partnership_category')->nullable()->after('industry_type');
            $table->text('description')->nullable()->after('partnership_category');
            $table->text('detailed_description')->nullable()->after('description');
            $table->json('focus_areas')->nullable()->after('detailed_description');
            $table->json('partnership_opportunities')->nullable()->after('focus_areas');
            $table->json('contact_info')->nullable()->after('partnership_opportunities');
            $table->string('website')->nullable()->after('contact_info');
            $table->integer('established_year')->nullable()->after('website');
            $table->integer('employee_count')->nullable()->after('established_year');
            $table->decimal('match_score', 5, 2)->default(0)->after('employee_count');
            $table->json('school_needs')->nullable()->after('match_score');
            $table->json('partnership_history')->nullable()->after('school_needs');
            $table->boolean('is_active')->default(true)->after('partnership_history');
            $table->boolean('is_verified')->default(false)->after('is_active');
            $table->string('verification_status')->default('pending')->after('is_verified');
            $table->text('verification_notes')->nullable()->after('verification_status');

            // Add indexes for better performance
            $table->index(['type', 'is_active']);
            $table->index(['industry_type', 'is_active']);
            $table->index(['partnership_category', 'is_active']);
            $table->index(['location']);
            $table->index(['match_score']);
            $table->index(['verification_status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('partners', function (Blueprint $table) {
            // Drop indexes first
            $table->dropIndex(['type', 'is_active']);
            $table->dropIndex(['industry_type', 'is_active']);
            $table->dropIndex(['partnership_category', 'is_active']);
            $table->dropIndex(['location']);
            $table->dropIndex(['match_score']);
            $table->dropIndex(['verification_status']);

            // Drop columns
            $table->dropColumn([
                'corporate_name',
                'initials',
                'type',
                'location',
                'industry_type',
                'partnership_category',
                'description',
                'detailed_description',
                'focus_areas',
                'partnership_opportunities',
                'contact_info',
                'website',
                'established_year',
                'employee_count',
                'match_score',
                'school_needs',
                'partnership_history',
                'is_active',
                'is_verified',
                'verification_status',
                'verification_notes',
            ]);
        });
    }
};