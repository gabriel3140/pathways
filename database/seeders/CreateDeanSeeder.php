<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class CreateDeanSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Check if Dean already exists
        $existingDean = User::where('email', 'dean@gmail.com')->first();
        
        if ($existingDean) {
            // Update the existing account
            $existingDean->password = Hash::make('abcd1234');
            $existingDean->status = 'Active';
            $existingDean->save();
            echo "✓ Updated existing Dean account: dean@gmail.com\n";
        } else {
            // Create new Dean account
            User::create([
                'name' => 'Dean',
                'email' => 'dean@gmail.com',
                'role' => 'Dean',
                'password' => Hash::make('abcd1234'),
                'status' => 'Active',
            ]);
            echo "✓ Created new Dean account: dean@gmail.com\n";
        }
        
        echo "\nDean credentials:\n";
        echo "Email: dean@gmail.com\n";
        echo "Password: abcd1234\n";
        echo "Role: Dean\n";
    }
}
