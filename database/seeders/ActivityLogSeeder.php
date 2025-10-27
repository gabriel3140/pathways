<?php

namespace Database\Seeders;

use App\Models\ActivityLog;
use App\Models\Internship;
use App\Models\Application;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class ActivityLogSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get some real data to create realistic activity logs
        $internships = Internship::all();
        $applications = Application::all();

        $activities = [];

        // Create activity logs based on existing internships
        foreach ($internships as $internship) {
            $activities[] = [
                'user_id' => null, // Anonymous for now
                'user_type' => 'partner',
                'module' => 'Post Internship Opportunities',
                'action' => 'Created new internship posting',
                'description' => "{$internship->position} at {$internship->company}",
                'details' => "Posted internship for {$internship->position} with {$internship->slots} slots available",
                'status' => 'completed',
                'metadata' => json_encode([
                    'internship_id' => $internship->id,
                    'company' => $internship->company,
                    'position' => $internship->position,
                    'slots' => $internship->slots,
                ]),
                'created_at' => $internship->created_at,
                'updated_at' => $internship->updated_at,
            ];

            // Add an update activity if the internship was modified
            if ($internship->updated_at->gt($internship->created_at)) {
                $activities[] = [
                    'user_id' => null,
                    'user_type' => 'partner',
                    'module' => 'Edit & Manage Listings',
                    'action' => 'Updated internship listing',
                    'description' => "Modified {$internship->position} at {$internship->company}",
                    'details' => 'Updated internship listing details and requirements',
                    'status' => 'completed',
                    'metadata' => json_encode([
                        'internship_id' => $internship->id,
                        'company' => $internship->company,
                        'position' => $internship->position,
                    ]),
                    'created_at' => $internship->updated_at,
                    'updated_at' => $internship->updated_at,
                ];
            }
        }

        // Create activity logs based on existing applications
        foreach ($applications as $application) {
            $statusText = match($application->status) {
                'accepted' => 'Accepted application',
                'declined' => 'Declined application',
                'under_review' => 'Moved application to under review',
                'pending' => 'Application submitted',
                default => 'Updated application status'
            };

            $activities[] = [
                'user_id' => null,
                'user_type' => 'partner',
                'module' => 'Review Student Applications',
                'action' => $statusText,
                'description' => "{$application->full_name} - " . ($application->internship_snapshot['position'] ?? 'Internship'),
                'details' => "Application status: {$application->status}",
                'status' => 'completed',
                'metadata' => json_encode([
                    'application_id' => $application->id,
                    'student_name' => $application->full_name,
                    'status' => $application->status,
                    'internship_id' => $application->internship_id,
                ]),
                'created_at' => $application->updated_at,
                'updated_at' => $application->updated_at,
            ];
        }

        // Add some additional sample activities
        $additionalActivities = [
            [
                'user_id' => null,
                'user_type' => 'partner',
                'module' => 'Company Profile Management',
                'action' => 'Updated company profile',
                'description' => 'Modified contact information and logo',
                'details' => 'Updated office address and uploaded new company logo',
                'status' => 'completed',
                'metadata' => json_encode(['profile_updated' => true]),
                'created_at' => Carbon::now()->subDays(2),
                'updated_at' => Carbon::now()->subDays(2),
            ],
            [
                'user_id' => null,
                'user_type' => 'partner',
                'module' => 'MOA Upload',
                'action' => 'Uploaded MOA document',
                'description' => 'Signed Memorandum of Agreement 2024',
                'details' => 'MOA document uploaded and awaiting AILPO review',
                'status' => 'pending',
                'metadata' => json_encode(['document_type' => 'MOA']),
                'created_at' => Carbon::now()->subDays(1),
                'updated_at' => Carbon::now()->subDays(1),
            ],
            [
                'user_id' => null,
                'user_type' => 'partner',
                'module' => 'Notification',
                'action' => 'Received notification',
                'description' => 'New student application received',
                'details' => 'Application from student for internship position',
                'status' => 'unread',
                'metadata' => json_encode(['notification_type' => 'new_application']),
                'created_at' => Carbon::now()->subHours(3),
                'updated_at' => Carbon::now()->subHours(3),
            ],
        ];

        $activities = array_merge($activities, $additionalActivities);

        // Insert all activities
        ActivityLog::insert($activities);

        $this->command->info('Created ' . count($activities) . ' activity log entries.');
    }
}