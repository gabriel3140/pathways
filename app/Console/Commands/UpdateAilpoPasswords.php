<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UpdateAilpoPasswords extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'ailpo:update-passwords {password}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Update passwords for AILPO accounts (ailpo@gmail.com and ailpo@test.com)';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $newPassword = $this->argument('password');
        $emails = ['ailpo@gmail.com', 'ailpo@test.com'];
        
        $this->info("Updating passwords for AILPO accounts...");
        
        foreach ($emails as $email) {
            $user = User::where('email', $email)->first();
            
            if ($user) {
                $user->password = Hash::make($newPassword);
                $user->save();
                $this->info("✓ Password updated for: {$email}");
            } else {
                $this->warn("✗ User not found: {$email}");
            }
        }
        
        $this->info("\nPassword update completed!");
        $this->info("New password: {$newPassword}");
        
        return 0;
    }
}

