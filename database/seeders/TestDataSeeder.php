<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\ImmersionOpportunity;
use App\Models\OpportunityApproval;

class TestDataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create test users
        $partner = User::create([
            'name' => 'Test Partner',
            'email' => 'partner@test.com',
            'role' => 'Partner',
            'password' => bcrypt('password'),
            'status' => 'Active',
            'company' => 'Test Company Inc.'
        ]);

        $ojtCoordinator = User::create([
            'name' => 'Test OJT Coordinator',
            'email' => 'ojt@test.com',
            'role' => 'OJT Coordinator',
            'password' => bcrypt('password'),
            'status' => 'Active',
            'department' => 'SACE'
        ]);

        $ailpo = User::create([
            'name' => 'Test AILPO',
            'email' => 'ailpo@test.com',
            'role' => 'AILPO',
            'password' => bcrypt('password'),
            'status' => 'Active'
        ]);

        // Create test opportunities
        $opportunity1 = ImmersionOpportunity::create([
            'company_name' => 'Tech Solutions Inc.',
            'position' => 'Software Developer Intern',
            'department' => 'IT',
            'description' => 'Join our development team and work on cutting-edge web applications.',
            'requirements' => 'Computer Science student, basic programming knowledge',
            'duration' => '3 months',
            'start_date' => '2024-01-15',
            'end_date' => '2024-04-15',
            'slots' => 3,
            'available_slots' => 3,
            'location' => 'Makati City',
            'contact_person' => 'Jane Smith',
            'email' => 'jane@techsolutions.com',
            'phone' => '09171234567',
            'strand' => 'STEM',
            'skills' => 'PHP, JavaScript, MySQL',
            'benefits' => 'Stipend, Certificate, Mentorship',
            'status' => 'Active',
            'approval_status' => 'pending',
            'partner_id' => $partner->id
        ]);

        $opportunity2 = ImmersionOpportunity::create([
            'company_name' => 'Business Corp',
            'position' => 'Marketing Assistant',
            'department' => 'Marketing',
            'description' => 'Assist with marketing campaigns and social media management.',
            'requirements' => 'Business student, creative thinking',
            'duration' => '2 months',
            'start_date' => '2024-02-01',
            'end_date' => '2024-03-31',
            'slots' => 2,
            'available_slots' => 2,
            'location' => 'BGC Taguig',
            'contact_person' => 'Mike Johnson',
            'email' => 'mike@businesscorp.com',
            'phone' => '09187654321',
            'strand' => 'ABM',
            'skills' => 'Social Media, Content Creation',
            'benefits' => 'Stipend, Networking Opportunities',
            'status' => 'Active',
            'approval_status' => 'pending',
            'partner_id' => $partner->id
        ]);

        // Create approval records
        OpportunityApproval::create([
            'immersion_opportunity_id' => $opportunity1->id,
            'reviewer_id' => $ojtCoordinator->id,
            'reviewer_role' => 'OJT Coordinator',
            'status' => 'pending'
        ]);

        OpportunityApproval::create([
            'immersion_opportunity_id' => $opportunity1->id,
            'reviewer_id' => $ailpo->id,
            'reviewer_role' => 'AILPO',
            'status' => 'pending'
        ]);

        OpportunityApproval::create([
            'immersion_opportunity_id' => $opportunity2->id,
            'reviewer_id' => $ojtCoordinator->id,
            'reviewer_role' => 'OJT Coordinator',
            'status' => 'pending'
        ]);

        OpportunityApproval::create([
            'immersion_opportunity_id' => $opportunity2->id,
            'reviewer_id' => $ailpo->id,
            'reviewer_role' => 'AILPO',
            'status' => 'pending'
        ]);

        $this->command->info('Test data created successfully!');
        $this->command->info('Partner: partner@test.com / password');
        $this->command->info('OJT Coordinator: ojt@test.com / password');
        $this->command->info('AILPO: ailpo@test.com / password');
    }
}