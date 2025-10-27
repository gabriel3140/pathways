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
        // Sync existing OJT coordinators to users table
        $coordinators = DB::table('ojt_coordinators')->get();
        
        foreach ($coordinators as $coordinator) {
            // Check if user already exists
            $existingUser = DB::table('users')
                ->where('email', $coordinator->email)
                ->where('role', 'OJT Coordinator')
                ->first();
            
            if (!$existingUser) {
                DB::table('users')->insert([
                    'name' => $coordinator->name,
                    'email' => $coordinator->email,
                    'role' => 'OJT Coordinator',
                    'department' => $coordinator->department,
                    'password' => $coordinator->password,
                    'status' => $coordinator->status === 'active' ? 'Active' : 'Inactive',
                    'created_at' => $coordinator->created_at,
                    'updated_at' => $coordinator->updated_at,
                ]);
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Remove OJT Coordinator users that were synced from ojt_coordinators table
        // This is tricky to reverse safely, so we'll just leave them
        // In practice, you might want to add a flag to track synced users
    }
};
