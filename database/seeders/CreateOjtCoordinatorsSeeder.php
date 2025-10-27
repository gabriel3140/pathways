<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\OjtCoordinator;
use Illuminate\Support\Facades\Hash;

class CreateOjtCoordinatorsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $coordinators = [
            [
                'name' => 'SACE Coordinator',
                'email' => 'sace@gmail.com',
                'department' => 'SACE',
                'status' => 'active',
            ],
            [
                'name' => 'SABM Coordinator',
                'email' => 'sabm@gmail.com',
                'department' => 'SABM',
                'status' => 'active',
            ],
            [
                'name' => 'SAHS Coordinator',
                'email' => 'sahs@gmail.com',
                'department' => 'SAHS',
                'status' => 'active',
            ],
        ];

        foreach ($coordinators as $coordinatorData) {
            $existingCoordinator = OjtCoordinator::where('email', $coordinatorData['email'])->first();
            
            if ($existingCoordinator) {
                // Update existing coordinator
                $existingCoordinator->password = Hash::make('abcd1234');
                $existingCoordinator->status = 'active';
                $existingCoordinator->save();
                echo "✓ Updated existing OJT Coordinator: {$coordinatorData['email']}\n";
            } else {
                // Create new coordinator in ojt_coordinators table
                $coordinatorData['password'] = Hash::make('abcd1234');
                $coordinatorData['assigned_date'] = now()->toDateString();
                OjtCoordinator::create($coordinatorData);
                echo "✓ Created new OJT Coordinator: {$coordinatorData['email']}\n";
            }

            // Create or update user in users table
            $existingUser = User::where('email', $coordinatorData['email'])->first();
            
            if ($existingUser) {
                $existingUser->password = Hash::make('abcd1234');
                $existingUser->status = 'Active';
                $existingUser->department = $coordinatorData['department'];
                $existingUser->save();
            } else {
                User::create([
                    'name' => $coordinatorData['name'],
                    'email' => $coordinatorData['email'],
                    'role' => 'OJT Coordinator',
                    'department' => $coordinatorData['department'],
                    'password' => Hash::make('abcd1234'),
                    'status' => 'Active',
                ]);
            }
        }
        
        echo "\n✓ OJT Coordinator accounts created successfully!\n\n";
        echo "OJT Coordinator credentials:\n";
        echo "------------------------------\n";
        echo "SACE - Email: sace@gmail.com | Password: abcd1234\n";
        echo "SABM - Email: sabm@gmail.com | Password: abcd1234\n";
        echo "SAHS - Email: sahs@gmail.com | Password: abcd1234\n";
    }
}
