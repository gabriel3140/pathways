<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\PartnerLogin;

class ListAllPartnersSeeder extends Seeder
{
    public function run(): void
    {
        $partners = PartnerLogin::all();
        
        echo "=== All Partner Accounts ===\n\n";
        
        if ($partners->isEmpty()) {
            echo "No partner accounts found.\n";
            return;
        }
        
        foreach ($partners as $partner) {
            echo "Email: {$partner->email}\n";
            echo "Name: {$partner->name}\n";
            echo "Company: {$partner->company}\n";
            echo "Status: {$partner->status}\n";
            echo "---\n";
        }
        
        echo "\nTotal: {$partners->count()} partner accounts\n";
    }
}
