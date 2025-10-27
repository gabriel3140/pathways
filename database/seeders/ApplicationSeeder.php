<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Application;
use App\Models\Student;
use App\Models\Internship;
use App\Models\Upload;

class ApplicationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get existing students and internships
        $students = Student::all();
        $internships = Internship::all();

        if ($students->isEmpty() || $internships->isEmpty()) {
            $this->command->info('No students or internships found. Please run student and internship seeders first.');
            return;
        }

        // Sample application data
        $applicationsData = [
            [
                'student_id' => $students->first()->student_id,
                'internship_id' => $internships->first()->id,
                'full_name' => $students->first()->first_name . ' ' . $students->first()->last_name,
                'email' => $students->first()->email,
                'phone' => $students->first()->phone,
                'cover_message' => 'I am very interested in this internship opportunity and believe I would be a great fit for your team.',
                'program' => $students->first()->academic_program,
                'year_level' => '4th Year',
                'school_name' => $students->first()->school_name,
                'gwa' => '1.75',
                'required_hours' => 240,
                'status' => 'accepted',
                'documents' => [
                    'resume' => 'resume_' . strtolower($students->first()->first_name) . '.pdf',
                    'transcript' => 'transcript_' . strtolower($students->first()->first_name) . '.pdf',
                    'cover_letter' => 'cover_letter_' . strtolower($students->first()->first_name) . '.pdf'
                ]
            ],
            [
                'student_id' => $students->skip(1)->first()->student_id ?? $students->first()->student_id,
                'internship_id' => $internships->skip(1)->first()->id ?? $internships->first()->id,
                'full_name' => ($students->skip(1)->first()->first_name ?? $students->first()->first_name) . ' ' . ($students->skip(1)->first()->last_name ?? $students->first()->last_name),
                'email' => $students->skip(1)->first()->email ?? $students->first()->email,
                'phone' => $students->skip(1)->first()->phone ?? $students->first()->phone,
                'cover_message' => 'I am passionate about technology and eager to learn from experienced professionals.',
                'program' => $students->skip(1)->first()->academic_program ?? $students->first()->academic_program,
                'year_level' => '3rd Year',
                'school_name' => $students->skip(1)->first()->school_name ?? $students->first()->school_name,
                'gwa' => '1.85',
                'required_hours' => 240,
                'status' => 'pending',
                'documents' => [
                    'resume' => 'resume_' . strtolower($students->skip(1)->first()->first_name ?? $students->first()->first_name) . '.pdf',
                    'transcript' => 'transcript_' . strtolower($students->skip(1)->first()->first_name ?? $students->first()->first_name) . '.pdf'
                ]
            ],
            [
                'student_id' => $students->first()->student_id,
                'internship_id' => $internships->skip(1)->first()->id ?? $internships->first()->id,
                'full_name' => $students->first()->first_name . ' ' . $students->first()->last_name,
                'email' => $students->first()->email,
                'phone' => $students->first()->phone,
                'cover_message' => 'I would like to apply for this position and contribute to your team.',
                'program' => $students->first()->academic_program,
                'year_level' => '4th Year',
                'school_name' => $students->first()->school_name,
                'gwa' => '1.95',
                'required_hours' => 240,
                'status' => 'under_review',
                'documents' => [
                    'resume' => 'resume_' . strtolower($students->first()->first_name) . '_2.pdf',
                    'transcript' => 'transcript_' . strtolower($students->first()->first_name) . '_2.pdf'
                ]
            ]
        ];

        foreach ($applicationsData as $applicationData) {
            $application = Application::create($applicationData);

            // Create sample uploads for each application
            $uploadData = [
                [
                    'student_id' => $application->student_id,
                    'internship_id' => $application->internship_id,
                    'doc_type' => 'resume',
                    'path' => 'uploads/applications/' . $application->id . '/resume.pdf',
                    'filename' => $applicationData['documents']['resume'],
                    'size' => 245760, // 240 KB
                    'mime' => 'application/pdf',
                    'url' => url('storage/uploads/applications/' . $application->id . '/resume.pdf')
                ],
                [
                    'student_id' => $application->student_id,
                    'internship_id' => $application->internship_id,
                    'doc_type' => 'transcript',
                    'path' => 'uploads/applications/' . $application->id . '/transcript.pdf',
                    'filename' => $applicationData['documents']['transcript'],
                    'size' => 512000, // 500 KB
                    'mime' => 'application/pdf',
                    'url' => url('storage/uploads/applications/' . $application->id . '/transcript.pdf')
                ]
            ];

            if (isset($applicationData['documents']['cover_letter'])) {
                $uploadData[] = [
                    'student_id' => $application->student_id,
                    'internship_id' => $application->internship_id,
                    'doc_type' => 'cover_letter',
                    'path' => 'uploads/applications/' . $application->id . '/cover_letter.pdf',
                    'filename' => $applicationData['documents']['cover_letter'],
                    'size' => 128000, // 125 KB
                    'mime' => 'application/pdf',
                    'url' => url('storage/uploads/applications/' . $application->id . '/cover_letter.pdf')
                ];
            }

            foreach ($uploadData as $upload) {
                Upload::create($upload);
            }

            $this->command->info("Created application for student: {$application->full_name}");
        }

        $this->command->info('Application seeding completed successfully!');
    }
}