<?php

namespace Database\Seeders;

use App\Models\Notification;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class NotificationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $notifications = [
            // Partner notifications
            [
                'user_id' => null, // Will be set when partners exist
                'user_type' => 'partner',
                'type' => 'moa_approved',
                'title' => 'MOA Approved',
                'message' => 'Your MOA document "Partnership_Agreement_ABC_Corp.pdf" has been approved and is now active.',
                'data' => json_encode([
                    'moa_id' => 1,
                    'moa_name' => 'Partnership_Agreement_ABC_Corp.pdf',
                    'status' => 'approved',
                ]),
                'is_read' => false,
                'read_at' => null,
                'priority' => 'success',
                'created_at' => Carbon::now()->subHours(2),
                'updated_at' => Carbon::now()->subHours(2),
            ],
            [
                'user_id' => null,
                'user_type' => 'partner',
                'type' => 'moa_needs_revision',
                'title' => 'MOA Needs Revision',
                'message' => 'Your MOA document "Service_MOA_XYZ_Ltd.pdf" needs revision. Please review the feedback and make the necessary changes.',
                'data' => json_encode([
                    'moa_id' => 2,
                    'moa_name' => 'Service_MOA_XYZ_Ltd.pdf',
                    'status' => 'needs_revision',
                    'feedback' => 'Please update section 3.2 regarding payment terms and add the missing signatures on page 5.',
                ]),
                'is_read' => false,
                'read_at' => null,
                'priority' => 'medium',
                'created_at' => Carbon::now()->subHours(4),
                'updated_at' => Carbon::now()->subHours(4),
            ],
            [
                'user_id' => null,
                'user_type' => 'partner',
                'type' => 'application_status',
                'title' => 'New Student Application',
                'message' => 'You have received a new application from Angelo Agojo for the Software Intern position.',
                'data' => json_encode([
                    'application_id' => 7,
                    'student_name' => 'Angelo Agojo',
                    'position' => 'Software Intern',
                ]),
                'is_read' => true,
                'read_at' => Carbon::now()->subHours(1),
                'priority' => 'medium',
                'created_at' => Carbon::now()->subHours(6),
                'updated_at' => Carbon::now()->subHours(1),
            ],

            // Admin notifications
            [
                'user_id' => null,
                'user_type' => 'admin',
                'type' => 'moa_submission',
                'title' => 'New MOA Submission',
                'message' => 'A new MOA document "Research_Collaboration_MOA.pdf" has been submitted and requires review.',
                'data' => json_encode([
                    'moa_id' => 3,
                    'moa_name' => 'Research_Collaboration_MOA.pdf',
                    'partner_name' => 'Research Corp',
                ]),
                'is_read' => false,
                'read_at' => null,
                'priority' => 'medium',
                'created_at' => Carbon::now()->subHours(1),
                'updated_at' => Carbon::now()->subHours(1),
            ],
            [
                'user_id' => null,
                'user_type' => 'admin',
                'type' => 'system_alert',
                'title' => 'System Maintenance',
                'message' => 'Scheduled system maintenance will occur tonight from 11 PM to 1 AM. Please save your work.',
                'data' => json_encode([
                    'maintenance_start' => '2025-10-13 23:00:00',
                    'maintenance_end' => '2025-10-14 01:00:00',
                ]),
                'is_read' => false,
                'read_at' => null,
                'priority' => 'high',
                'created_at' => Carbon::now()->subHours(3),
                'updated_at' => Carbon::now()->subHours(3),
            ],
            [
                'user_id' => null,
                'user_type' => 'admin',
                'type' => 'user_activity',
                'title' => 'High Application Volume',
                'message' => 'You have 5 pending applications that need review. Consider prioritizing urgent cases.',
                'data' => json_encode([
                    'pending_count' => 5,
                    'urgent_count' => 2,
                ]),
                'is_read' => true,
                'read_at' => Carbon::now()->subMinutes(30),
                'priority' => 'medium',
                'created_at' => Carbon::now()->subHours(8),
                'updated_at' => Carbon::now()->subMinutes(30),
            ],
        ];

        Notification::insert($notifications);

        $this->command->info('Created ' . count($notifications) . ' sample notifications.');
    }
}