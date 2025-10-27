<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\PartnerLogin;

class UpdatePartnerPasswordsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $partners = PartnerLogin::all();
        
        echo "Total partners found: " . $partners->count() . "\n\n";
        
        foreach ($partners as $partner) {
            $partner->password = Hash::make('abcd1234');
            $partner->save();
            echo "✓ Updated password for: {$partner->email} (ID: {$partner->id})\n";
        }
        
        echo "\n✓ All partner passwords have been updated to 'abcd1234'\n";
        echo "Total partners updated: " . $partners->count() . "\n";
    }
}
