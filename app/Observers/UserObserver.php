<?php

namespace App\Observers;

use App\Models\User;
use App\Models\Partner;
use App\Models\PartnerLogin;

class UserObserver
{
    /**
     * Handle the User "created" event.
     */
    public function created(User $user): void
    {
        // Only process Partner role users
        if ($user->role === 'Partner') {
            $this->createPartnerEntries($user);
        }
    }

    /**
     * Handle the User "updated" event.
     */
    public function updated(User $user): void
    {
        // Only process Partner role users
        if ($user->role === 'Partner') {
            // Check if partner entries exist, if not create them
            $partnerLogin = PartnerLogin::where('email', $user->email)->first();
            $partner = Partner::where('name', $user->company)
                ->orWhere('corporate_name', $user->company)
                ->first();
            
            if (!$partnerLogin || !$partner) {
                $this->createPartnerEntries($user);
            }
        }
    }

    /**
     * Create partner entries in partners and partner_logins tables
     */
    private function createPartnerEntries(User $user): void
    {
        try {
            // Create partner entry
            $partner = Partner::create([
                'name' => $user->company,
                'corporate_name' => $user->company,
                'initials' => substr(strtoupper($user->company), 0, 3),
                'type' => 'Corporate Partner',
                'location' => $user->address ?? 'Not specified',
                'industry_type' => 'General',
                'partnership_category' => 'Industry Partner',
                'description' => "Partner company: {$user->company}",
                'detailed_description' => 'Partner company created from user management system',
                'focus_areas' => json_encode(['General']),
                'partnership_opportunities' => json_encode(['Internship', 'OJT']),
                'contact_info' => json_encode([
                    'email' => $user->email,
                    'phone' => $user->phone ?? 'Not provided'
                ]),
                'is_active' => $user->status === 'Active' ? 1 : 0,
                'is_verified' => 1,
                'verification_status' => 'verified'
            ]);

            // Create login entry
            PartnerLogin::create([
                'name' => $user->name,
                'email' => $user->email,
                'password' => $user->password, // Keep same password hash
                'company' => $user->company,
                'phone' => $user->phone,
                'status' => $user->status === 'Active' ? 'active' : 'inactive'
            ]);

            \Log::info("Automatically created partner entries for user: {$user->email}");
            
        } catch (\Exception $e) {
            \Log::error("Failed to create partner entries for user {$user->email}: " . $e->getMessage());
        }
    }
}
