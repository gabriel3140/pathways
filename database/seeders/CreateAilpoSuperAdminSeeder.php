<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class CreateAilpoSuperAdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Check if Super Admin already exists
        $existingSuperAdmin = User::where('email', 'ailpo@gmail.com')->first();
        
        if ($existingSuperAdmin) {
            // Update the existing account
            $existingSuperAdmin->password = Hash::make('abcd1234');
            $existingSuperAdmin->status = 'Active';
            $existingSuperAdmin->save();
            echo "✓ Updated existing Super Admin account: ailpo@gmail.com\n";
        } else {
            // Create new Super Admin account
            User::create([
                'name' => 'Super Admin',
                'email' => 'ailpo@gmail.com',
                'role' => 'Super Admin',
                'password' => Hash::make('abcd1234'),
                'status' => 'Active',
            ]);
            echo "✓ Created new Super Admin account: ailpo@gmail.com\n";
        }
        
        echo "\nSuper Admin credentials:\n";
        echo "Email: ailpo@gmail.com\n";
        echo "Password: abcd1234\n";
        echo "Role: Super Admin\n";
    }
}

