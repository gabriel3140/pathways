<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\PartnerLogin;
use App\Models\ImmersionOpportunity;
use Carbon\Carbon;

class PartnerOpportunitiesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create different partner accounts
        $partners = [
            [
                'name' => 'Tech Solutions Inc.',
                'email' => 'tech@techsolutions.com',
                'password' => Hash::make('password'),
                'company' => 'Tech Solutions Inc.',
                'phone' => '+63 2 1234 5678',
                'status' => 'active',
            ],
            [
                'name' => 'Healthcare Partners Ltd.',
                'email' => 'hr@healthcarepartners.com',
                'password' => Hash::make('password'),
                'company' => 'Healthcare Partners Ltd.',
                'phone' => '+63 2 2345 6789',
                'status' => 'active',
            ],
            [
                'name' => 'Business Corp Philippines',
                'email' => 'admin@businesscorp.ph',
                'password' => Hash::make('password'),
                'company' => 'Business Corp Philippines',
                'phone' => '+63 2 3456 7890',
                'status' => 'active',
            ],
            [
                'name' => 'Acer Philippines',
                'email' => 'hr@acer.com.ph',
                'password' => Hash::make('password'),
                'company' => 'Acer Philippines',
                'phone' => '+63 2 4567 8901',
                'status' => 'active',
            ],
        ];

        foreach ($partners as $partnerData) {
            $partner = PartnerLogin::create($partnerData);
            
            // Create different opportunities for each partner
            $this->createOpportunitiesForPartner($partner);
        }
    }

    private function createOpportunitiesForPartner($partner)
    {
        $companyName = $partner->company;
        $partnerId = $partner->id;
        
        // Different opportunities based on company type
        if (str_contains($companyName, 'Tech')) {
            $this->createTechOpportunities($partnerId, $companyName);
        } elseif (str_contains($companyName, 'Healthcare')) {
            $this->createHealthcareOpportunities($partnerId, $companyName);
        } elseif (str_contains($companyName, 'Business')) {
            $this->createBusinessOpportunities($partnerId, $companyName);
        } elseif (str_contains($companyName, 'Acer')) {
            $this->createAcerOpportunities($partnerId, $companyName);
        }
    }

    private function createTechOpportunities($partnerId, $companyName)
    {
        $opportunities = [
            [
                'company_name' => $companyName,
                'position' => 'Software Developer Intern',
                'department' => 'IT Department',
                'description' => 'Join our development team and work on cutting-edge software solutions. You will learn modern programming languages and development frameworks.',
                'requirements' => 'Computer Science or IT student, basic programming knowledge, problem-solving skills',
                'duration' => '3 months',
                'start_date' => Carbon::now()->addMonth(),
                'end_date' => Carbon::now()->addMonths(4),
                'slots' => 5,
                'location' => 'Makati City',
                'contact_person' => 'John Smith',
                'email' => 'john.smith@techsolutions.com',
                'phone' => '+63 2 1234 5678',
                'strand' => 'SACE',
                'skills' => 'JavaScript, Python, React, Node.js',
                'benefits' => 'Mentorship, real-world projects, certificate of completion',
                'preferred_roles' => ['Software Developer', 'Frontend Developer', 'Backend Developer'],
                'preferred_locations' => ['Metro Manila', 'Makati City'],
                'approval_status' => 'approved',
                'partner_id' => $partnerId,
            ],
            [
                'company_name' => $companyName,
                'position' => 'DevOps Intern',
                'department' => 'IT Operations',
                'description' => 'Learn about cloud infrastructure, CI/CD pipelines, and system administration in a modern tech environment.',
                'requirements' => 'IT or Computer Science student, Linux knowledge preferred',
                'duration' => '4 months',
                'start_date' => Carbon::now()->addMonth(),
                'end_date' => Carbon::now()->addMonths(5),
                'slots' => 3,
                'location' => 'Taguig City',
                'contact_person' => 'Sarah Johnson',
                'email' => 'sarah.johnson@techsolutions.com',
                'phone' => '+63 2 1234 5679',
                'strand' => 'SACE',
                'skills' => 'Docker, Kubernetes, AWS, Linux',
                'benefits' => 'Cloud certifications, hands-on experience',
                'preferred_roles' => ['DevOps Engineer', 'System Administrator', 'Cloud Engineer'],
                'preferred_locations' => ['Metro Manila', 'Taguig City'],
                'approval_status' => 'approved',
                'partner_id' => $partnerId,
            ],
        ];

        foreach ($opportunities as $opportunity) {
            ImmersionOpportunity::create($opportunity);
        }
    }

    private function createHealthcareOpportunities($partnerId, $companyName)
    {
        $opportunities = [
            [
                'company_name' => $companyName,
                'position' => 'Nursing Assistant Intern',
                'department' => 'Nursing Department',
                'description' => 'Gain hands-on experience in patient care, vital signs monitoring, and healthcare procedures under supervision.',
                'requirements' => 'Nursing student, BLS certification preferred, compassionate nature',
                'duration' => '6 months',
                'start_date' => Carbon::now()->addMonth(),
                'end_date' => Carbon::now()->addMonths(7),
                'slots' => 8,
                'location' => 'Quezon City',
                'contact_person' => 'Dr. Maria Santos',
                'email' => 'maria.santos@healthcarepartners.com',
                'phone' => '+63 2 2345 6789',
                'strand' => 'SAHS',
                'skills' => 'Patient Care, Vital Signs, Medical Terminology',
                'benefits' => 'Clinical experience, professional references, stipend',
                'preferred_roles' => ['Nursing Assistant', 'Patient Care Assistant', 'Clinical Assistant'],
                'preferred_locations' => ['Quezon City', 'Metro Manila'],
                'approval_status' => 'approved',
                'partner_id' => $partnerId,
            ],
            [
                'company_name' => $companyName,
                'position' => 'Medical Technology Intern',
                'department' => 'Laboratory Department',
                'description' => 'Work in our state-of-the-art laboratory and learn various diagnostic procedures and equipment operation.',
                'requirements' => 'Medical Technology student, attention to detail, laboratory safety knowledge',
                'duration' => '5 months',
                'start_date' => Carbon::now()->addMonth(),
                'end_date' => Carbon::now()->addMonths(6),
                'slots' => 4,
                'location' => 'Manila',
                'contact_person' => 'Dr. Roberto Cruz',
                'email' => 'roberto.cruz@healthcarepartners.com',
                'phone' => '+63 2 2345 6790',
                'strand' => 'SAHS',
                'skills' => 'Laboratory Techniques, Specimen Handling, Quality Control',
                'benefits' => 'Laboratory experience, certification opportunities',
                'preferred_roles' => ['Medical Technologist Intern', 'Laboratory Technician', 'Clinical Laboratory Assistant'],
                'preferred_locations' => ['Manila', 'Metro Manila'],
                'approval_status' => 'approved',
                'partner_id' => $partnerId,
            ],
        ];

        foreach ($opportunities as $opportunity) {
            ImmersionOpportunity::create($opportunity);
        }
    }

    private function createBusinessOpportunities($partnerId, $companyName)
    {
        $opportunities = [
            [
                'company_name' => $companyName,
                'position' => 'Marketing Assistant Intern',
                'department' => 'Marketing Department',
                'description' => 'Assist in marketing campaigns, social media management, and market research activities.',
                'requirements' => 'Marketing or Business student, creative thinking, communication skills',
                'duration' => '3 months',
                'start_date' => Carbon::now()->addMonth(),
                'end_date' => Carbon::now()->addMonths(4),
                'slots' => 6,
                'location' => 'BGC Taguig',
                'contact_person' => 'Lisa Garcia',
                'email' => 'lisa.garcia@businesscorp.ph',
                'phone' => '+63 2 3456 7890',
                'strand' => 'SABM',
                'skills' => 'Social Media Marketing, Content Creation, Market Research',
                'benefits' => 'Portfolio building, networking opportunities',
                'preferred_roles' => ['Marketing Assistant', 'Digital Marketing Intern', 'Social Media Manager'],
                'preferred_locations' => ['BGC Taguig', 'Metro Manila'],
                'approval_status' => 'approved',
                'partner_id' => $partnerId,
            ],
            [
                'company_name' => $companyName,
                'position' => 'Accounting Assistant Intern',
                'department' => 'Finance Department',
                'description' => 'Learn accounting principles, financial reporting, and bookkeeping procedures in a corporate environment.',
                'requirements' => 'Accountancy student, attention to detail, basic accounting knowledge',
                'duration' => '4 months',
                'start_date' => Carbon::now()->addMonth(),
                'end_date' => Carbon::now()->addMonths(5),
                'slots' => 4,
                'location' => 'Ortigas Center',
                'contact_person' => 'Michael Tan',
                'email' => 'michael.tan@businesscorp.ph',
                'phone' => '+63 2 3456 7891',
                'strand' => 'SABM',
                'skills' => 'Bookkeeping, Financial Reporting, Excel',
                'benefits' => 'CPA preparation support, real-world experience',
                'preferred_roles' => ['Accounting Assistant', 'Bookkeeper', 'Financial Analyst'],
                'preferred_locations' => ['Ortigas Center', 'Metro Manila'],
                'approval_status' => 'approved',
                'partner_id' => $partnerId,
            ],
        ];

        foreach ($opportunities as $opportunity) {
            ImmersionOpportunity::create($opportunity);
        }
    }

    private function createAcerOpportunities($partnerId, $companyName)
    {
        $opportunities = [
            [
                'company_name' => $companyName,
                'position' => 'Technician for Laptops',
                'department' => 'Technical Support',
                'description' => 'Learn laptop repair, hardware troubleshooting, and customer service in a professional tech environment.',
                'requirements' => 'IT or Electronics student, technical aptitude, customer service skills',
                'duration' => '3 months',
                'start_date' => Carbon::now()->addMonth(),
                'end_date' => Carbon::now()->addMonths(4),
                'slots' => 7,
                'location' => 'Quezon City',
                'contact_person' => 'Engineer Carlos Reyes',
                'email' => 'carlos.reyes@acer.com.ph',
                'phone' => '+63 2 4567 8901',
                'strand' => 'SACE',
                'skills' => 'Hardware Repair, Troubleshooting, Customer Service',
                'benefits' => 'Technical certifications, hands-on training',
                'preferred_roles' => ['Computer Technician', 'Hardware Technician', 'Technical Support'],
                'preferred_locations' => ['Quezon City', 'Metro Manila'],
                'approval_status' => 'approved',
                'partner_id' => $partnerId,
            ],
            [
                'company_name' => $companyName,
                'position' => 'Backend Developer Intern',
                'department' => 'Software Development',
                'description' => 'Work on server-side applications, database management, and API development for our internal systems.',
                'requirements' => 'Computer Science or IT student, programming experience, database knowledge',
                'duration' => '4 months',
                'start_date' => Carbon::now()->addMonth(),
                'end_date' => Carbon::now()->addMonths(5),
                'slots' => 3,
                'location' => 'Makati City',
                'contact_person' => 'Anna Martinez',
                'email' => 'anna.martinez@acer.com.ph',
                'phone' => '+63 2 4567 8902',
                'strand' => 'SACE',
                'skills' => 'Java, Python, SQL, REST APIs',
                'benefits' => 'Software development experience, mentorship',
                'preferred_roles' => ['Backend Developer', 'Software Developer', 'Database Developer'],
                'preferred_locations' => ['Makati City', 'Metro Manila'],
                'approval_status' => 'approved',
                'partner_id' => $partnerId,
            ],
        ];

        foreach ($opportunities as $opportunity) {
            ImmersionOpportunity::create($opportunity);
        }
    }
}