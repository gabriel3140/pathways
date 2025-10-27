<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('partner_logins', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->string('company')->nullable();
            $table->string('phone')->nullable();
            $table->enum('status', ['active', 'inactive'])->default('active');
            $table->rememberToken();
            $table->timestamps();
        });
        
        // Insert dummy partner accounts
        DB::table('partner_logins')->insert(values: [
            [
                'name' => 'Test Partner',
                'email' => 'partner@test.com',
                'password' => Hash::make('password123'),
                'company' => 'Test Company Inc.',
                'phone' => '+1234567890',
                'status' => 'active',
                'email_verified_at' => now(),
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Demo Partner',
                'email' => 'demo@partner.com',
                'password' => Hash::make('demo123'),
                'company' => 'Demo Solutions Ltd.',
                'phone' => '+0987654321',
                'status' => 'active',
                'email_verified_at' => now(),
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Admin Partner',
                'email' => 'admin@partner.com',
                'password' => Hash::make('admin123'),
                'company' => 'Admin Corp.',
                'phone' => '+1122334455',
                'status' => 'active',
                'email_verified_at' => now(),
                'created_at' => now(),
                'updated_at' => now(),
            ]
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('partner_logins');
    }
};