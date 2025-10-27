<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class CreateSubAdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Check if Sub-admin already exists
        $existingSubAdmin = User::where('email', 'subadmin@gmail.com')->first();
        
        if ($existingSubAdmin) {
            // Update the existing account
            $existingSubAdmin->password = Hash::make('abcd1234');
            $existingSubAdmin->status = 'Active';
            $existingSubAdmin->save();
            echo "✓ Updated existing Sub-admin account: subadmin@gmail.com\n";
        } else {
            // Create new Sub-admin account (Academic Director uses Super Admin role)
            User::create([
                'name' => 'Sub-admin',
                'email' => 'subadmin@gmail.com',
                'role' => 'Super Admin',
                'password' => Hash::make('abcd1234'),
                'status' => 'Active',
            ]);
            echo "✓ Created new Sub-admin account: subadmin@gmail.com\n";
        }
        
        echo "\nSub-admin (Academic Director) credentials:\n";
        echo "Email: subadmin@gmail.com\n";
        echo "Password: abcd1234\n";
        echo "Role: Super Admin\n";
    }
}
