<?php
require_once "vendor/autoload.php";

// Bootstrap Laravel
$app = require_once "bootstrap/app.php";
$app->make("Illuminate\Contracts\Console\Kernel")->bootstrap();

echo "=== Manual Partner Standardization Script ===\n\n";

// Get all partner users that need standardization
$userPartners = \App\Models\User::where("role", "Partner")->get();

foreach ($userPartners as $userPartner) {
    echo "Processing: {$userPartner->email}\n";
    
    // Check if already standardized
    $partnerLogin = \App\Models\PartnerLogin::where("email", $userPartner->email)->first();
    $partner = \App\Models\Partner::where("name", $userPartner->company)
        ->orWhere("corporate_name", $userPartner->company)
        ->first();
    
    if ($partnerLogin && $partner) {
        echo "  ✅ Already standardized\n";
        continue;
    }
    
    // Create missing entries
    if (!$partner) {
        $partner = \App\Models\Partner::create([
            "name" => $userPartner->company,
            "corporate_name" => $userPartner->company,
            "initials" => substr(strtoupper($userPartner->company), 0, 3),
            "type" => "Corporate Partner",
            "location" => $userPartner->address ?? "Not specified",
            "industry_type" => "General",
            "partnership_category" => "Industry Partner",
            "description" => "Partner company: {$userPartner->company}",
            "detailed_description" => "Partner company created from user management system",
            "focus_areas" => json_encode(["General"]),
            "partnership_opportunities" => json_encode(["Internship", "OJT"]),
            "contact_info" => json_encode([
                "email" => $userPartner->email,
                "phone" => $userPartner->phone ?? "Not provided"
            ]),
            "is_active" => $userPartner->status === "Active" ? 1 : 0,
            "is_verified" => 1,
            "verification_status" => "verified"
        ]);
        echo "  ✅ Created partner entry (ID: {$partner->id})\n";
    }
    
    if (!$partnerLogin) {
        $partnerLogin = \App\Models\PartnerLogin::create([
            "name" => $userPartner->name,
            "email" => $userPartner->email,
            "password" => $userPartner->password,
            "company" => $userPartner->company,
            "phone" => $userPartner->phone,
            "status" => $userPartner->status === "Active" ? "active" : "inactive"
        ]);
        echo "  ✅ Created login entry (ID: {$partnerLogin->id})\n";
    }
    
    // Update opportunities
    $opportunities = \App\Models\ImmersionOpportunity::where("partner_id", $userPartner->id)->get();
    foreach ($opportunities as $opportunity) {
        $opportunity->partner_id = $partner->id;
        $opportunity->partner_login_id = $partnerLogin->id;
        $opportunity->save();
    }
    
    if ($opportunities->count() > 0) {
        echo "  ✅ Updated {$opportunities->count()} opportunities\n";
    }
    
    echo "---\n";
}

echo "✅ Manual standardization complete!\n";
