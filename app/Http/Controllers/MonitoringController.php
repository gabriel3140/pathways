<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Models\Application;
use App\Models\Student;
use App\Models\Internship;
use App\Models\Upload;
use Illuminate\Support\Facades\DB;

class MonitoringController extends Controller
{
    /**
     * Get all student applications for monitoring
     */
    public function getStudentApplications(Request $request): JsonResponse
    {
        try {
            $searchQuery = $request->input('search', '');
            $programFilter = $request->input('program', 'all');
            $statusFilter = $request->input('status', 'all');
            $partnerFilter = $request->input('partner', 'all');
            $dateFrom = $request->input('date_from');
            $dateTo = $request->input('date_to');

            // Build the query with joins
            $query = Application::query()
                ->join('students', 'applications.student_id', '=', 'students.student_id')
                ->join('internships', 'applications.internship_id', '=', 'internships.id')
                ->leftJoin('partners', 'internships.partner_id', '=', 'partners.id')
                ->select([
                    'applications.*',
                    'students.student_id as student_number',
                    'students.first_name',
                    'students.last_name',
                    'students.academic_program as program',
                    'students.department',
                    'students.school_name',
                    'students.email as student_email',
                    'students.phone as student_phone',
                    'internships.position as internship_title',
                    'internships.company as company_name',
                    'internships.location as internship_location',
                    'partners.name as partner_name',
                    'partners.industry',
                    DB::raw('DATE(applications.created_at) as application_date')
                ]);

            // Apply filters
            if (!empty($searchQuery)) {
                $query->where(function($q) use ($searchQuery) {
                    $q->where('students.first_name', 'like', "%{$searchQuery}%")
                      ->orWhere('students.last_name', 'like', "%{$searchQuery}%")
                      ->orWhere('students.student_id', 'like', "%{$searchQuery}%")
                      ->orWhere('internships.position', 'like', "%{$searchQuery}%")
                      ->orWhere('internships.company', 'like', "%{$searchQuery}%");
                });
            }

            if ($programFilter !== 'all') {
                $query->where('students.academic_program', $programFilter);
            }

            if ($statusFilter !== 'all') {
                $query->where('applications.status', $statusFilter);
            }

            if ($partnerFilter !== 'all') {
                $query->where('partners.id', $partnerFilter);
            }

            if ($dateFrom) {
                $query->whereDate('applications.created_at', '>=', $dateFrom);
            }

            if ($dateTo) {
                $query->whereDate('applications.created_at', '<=', $dateTo);
            }

            // Order by most recent applications first
            $applications = $query->orderBy('applications.created_at', 'desc')->get();

            // Transform the data for frontend
            $transformedApplications = $applications->map(function ($application) {
                // Get documents for this application
                $documents = Upload::where('student_id', $application->student_number)
                    ->where('internship_id', $application->internship_id)
                    ->select('id', 'filename', 'path', 'size', 'url', 'created_at')
                    ->get()
                    ->map(function ($upload) {
                        return [
                            'id' => $upload->id,
                            'name' => $upload->filename,
                            'url' => $upload->url,
                            'size' => $upload->size,
                            'uploaded_at' => $upload->created_at->format('Y-m-d H:i:s')
                        ];
                    });

                return [
                    'id' => $application->id,
                    'application_id' => $application->application_id ?? 'APP-' . str_pad($application->id, 6, '0', STR_PAD_LEFT),
                    'student_number' => $application->student_number,
                    'student_name' => trim($application->first_name . ' ' . $application->last_name),
                    'student_email' => $application->student_email,
                    'student_phone' => $application->student_phone,
                    'program' => $application->program,
                    'department' => $application->department,
                    'school_name' => $application->school_name,
                    'status' => $application->status,
                    'application_date' => $application->application_date,
                    'created_at' => $application->created_at->format('Y-m-d H:i:s'),
                    'updated_at' => $application->updated_at->format('Y-m-d H:i:s'),
                    'internship' => [
                        'id' => $application->internship_id,
                        'title' => $application->internship_title,
                        'company_name' => $application->company_name,
                        'location' => $application->internship_location
                    ],
                    'partner' => [
                        'id' => $application->partner_id,
                        'name' => $application->partner_name,
                        'industry' => $application->industry
                    ],
                    'documents' => $documents,
                    'documents_count' => $documents->count(),
                    'total_documents_required' => 5, // You can make this dynamic based on requirements
                    'application_notes' => $application->notes ?? '',
                    'rejection_reason' => $application->rejection_reason ?? null,
                    'interview_date' => $application->interview_date ?? null,
                    'start_date' => $application->start_date ?? null,
                    'end_date' => $application->end_date ?? null
                ];
            });

            // Get filter options
            $programs = Student::distinct()->pluck('academic_program')->filter()->sort()->values();
            $statuses = Application::distinct()->pluck('status')->filter()->sort()->values();
            $partners = DB::table('partners')
                ->join('internships', 'partners.id', '=', 'internships.partner_id')
                ->select('partners.id', 'partners.name')
                ->distinct()
                ->orderBy('partners.name')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $transformedApplications,
                'meta' => [
                    'total_applications' => $transformedApplications->count(),
                    'total_students' => Student::count(),
                    'total_internships' => Internship::count(),
                    'total_partners' => $partners->count(),
                    'filter_options' => [
                        'programs' => $programs,
                        'statuses' => $statuses,
                        'partners' => $partners
                    ],
                    'status_summary' => $this->getStatusSummary($applications),
                    'program_summary' => $this->getProgramSummary($applications),
                    'partner_summary' => $this->getPartnerSummary($applications)
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch student applications: ' . $e->getMessage(),
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get application statistics
     */
    public function getApplicationStatistics(): JsonResponse
    {
        try {
            $stats = [
                'total_applications' => Application::count(),
                'total_students' => Student::count(),
                'total_internships' => Internship::count(),
                'total_partners' => DB::table('partners')->count(),
                
                'applications_by_status' => Application::select('status', DB::raw('count(*) as count'))
                    ->groupBy('status')
                    ->get()
                    ->pluck('count', 'status'),
                
                'applications_by_program' => DB::table('applications')
                    ->join('students', 'applications.student_id', '=', 'students.student_id')
                    ->select('students.academic_program', DB::raw('count(*) as count'))
                    ->groupBy('students.academic_program')
                    ->get()
                    ->pluck('count', 'academic_program'),
                
                'applications_by_month' => Application::select(
                        DB::raw('DATE_FORMAT(created_at, "%Y-%m") as month'),
                        DB::raw('count(*) as count')
                    )
                    ->groupBy('month')
                    ->orderBy('month', 'desc')
                    ->limit(12)
                    ->get()
                    ->pluck('count', 'month'),
                
                'recent_applications' => Application::orderBy('created_at', 'desc')
                    ->limit(10)
                    ->get()
            ];

            return response()->json([
                'success' => true,
                'data' => $stats
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch application statistics: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update application status
     */
    public function updateApplicationStatus(Request $request, $applicationId): JsonResponse
    {
        try {
            $request->validate([
                'status' => 'required|in:pending,approved,rejected,interview_scheduled,onboarding,completed,cancelled',
                'notes' => 'nullable|string',
                'rejection_reason' => 'nullable|string',
                'interview_date' => 'nullable|date',
                'start_date' => 'nullable|date',
                'end_date' => 'nullable|date'
            ]);

            $application = Application::findOrFail($applicationId);
            
            $application->update([
                'status' => $request->status,
                'notes' => $request->notes,
                'rejection_reason' => $request->rejection_reason,
                'interview_date' => $request->interview_date,
                'start_date' => $request->start_date,
                'end_date' => $request->end_date
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Application status updated successfully',
                'data' => $application
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update application status: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get detailed application information
     */
    public function getApplicationDetails($applicationId): JsonResponse
    {
        try {
            $application = Application::with([
                'student',
                'internship.partner',
                'uploads'
            ])->findOrFail($applicationId);

            $documents = $application->uploads->map(function ($upload) {
                return [
                    'id' => $upload->id,
                    'name' => $upload->original_name,
                    'url' => url('storage/' . $upload->file_path),
                    'size' => $upload->file_size,
                    'uploaded_at' => $upload->created_at->format('Y-m-d H:i:s')
                ];
            });

            $applicationData = [
                'id' => $application->id,
                'application_id' => $application->application_id ?? 'APP-' . str_pad($application->id, 6, '0', STR_PAD_LEFT),
                'status' => $application->status,
                'notes' => $application->notes,
                'rejection_reason' => $application->rejection_reason,
                'interview_date' => $application->interview_date,
                'start_date' => $application->start_date,
                'end_date' => $application->end_date,
                'created_at' => $application->created_at->format('Y-m-d H:i:s'),
                'updated_at' => $application->updated_at->format('Y-m-d H:i:s'),
                'student' => [
                    'id' => $application->student->student_id,
                    'student_number' => $application->student->student_id,
                    'name' => trim($application->student->first_name . ' ' . $application->student->last_name),
                    'email' => $application->student->email,
                    'phone' => $application->student->phone,
                    'program' => $application->student->academic_program,
                    'department' => $application->student->department,
                    'school_name' => $application->student->school_name,
                    'technical_skills' => $application->student->technical_skills,
                    'soft_skills' => $application->student->soft_skills
                ],
                'internship' => [
                    'id' => $application->internship->id,
                    'title' => $application->internship->position,
                    'company_name' => $application->internship->company,
                    'location' => $application->internship->location,
                    'description' => $application->internship->description,
                    'requirements' => $application->internship->requirements,
                    'duration' => $application->internship->duration,
                    'slots' => $application->internship->slots,
                    'available_slots' => $application->internship->available_slots
                ],
                'partner' => [
                    'id' => $application->internship->partner->id,
                    'name' => $application->internship->partner->name,
                    'industry' => $application->internship->partner->industry,
                    'email' => $application->internship->partner->email,
                    'phone' => $application->internship->partner->phone,
                    'website' => $application->internship->partner->website
                ],
                'documents' => $documents,
                'documents_count' => $documents->count()
            ];

            return response()->json([
                'success' => true,
                'data' => $applicationData
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch application details: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get status summary for applications
     */
    private function getStatusSummary($applications)
    {
        return $applications->groupBy('status')
            ->map(function ($group) {
                return $group->count();
            });
    }

    /**
     * Get program summary for applications
     */
    private function getProgramSummary($applications)
    {
        return $applications->groupBy('program')
            ->map(function ($group) {
                return $group->count();
            });
    }

    /**
     * Get partner summary for applications
     */
    private function getPartnerSummary($applications)
    {
        return $applications->groupBy('partner_name')
            ->map(function ($group) {
                return $group->count();
            });
    }

    /**
     * Export applications to CSV
     */
    public function exportApplications(Request $request): JsonResponse
    {
        try {
            // Get filtered applications (same logic as getStudentApplications)
            $searchQuery = $request->input('search', '');
            $programFilter = $request->input('program', 'all');
            $statusFilter = $request->input('status', 'all');
            $partnerFilter = $request->input('partner', 'all');

            $query = Application::query()
                ->join('students', 'applications.student_id', '=', 'students.student_id')
                ->join('internships', 'applications.internship_id', '=', 'internships.id')
                ->leftJoin('partners', 'internships.partner_id', '=', 'partners.id')
                ->select([
                    'applications.*',
                    'students.student_id as student_number',
                    'students.first_name',
                    'students.last_name',
                    'students.academic_program',
                    'students.department',
                    'students.school_name',
                    'students.email as student_email',
                    'internships.position as internship_title',
                    'internships.company as company_name',
                    'partners.name as partner_name',
                    'partners.industry'
                ]);

            // Apply same filters as getStudentApplications
            if (!empty($searchQuery)) {
                $query->where(function($q) use ($searchQuery) {
                    $q->where('students.first_name', 'like', "%{$searchQuery}%")
                      ->orWhere('students.last_name', 'like', "%{$searchQuery}%")
                      ->orWhere('students.student_id', 'like', "%{$searchQuery}%");
                });
            }

            if ($programFilter !== 'all') {
                $query->where('students.academic_program', $programFilter);
            }

            if ($statusFilter !== 'all') {
                $query->where('applications.status', $statusFilter);
            }

            if ($partnerFilter !== 'all') {
                $query->where('partners.id', $partnerFilter);
            }

            $applications = $query->orderBy('applications.created_at', 'desc')->get();

            // Generate CSV content
            $csvContent = "Student ID,Student Name,Program,Year Level,Email,Internship Title,Company,Partner,Industry,Status,Application Date\n";
            
            foreach ($applications as $app) {
                $studentName = trim($app->first_name . ' ' . ($app->middle_name ? $app->middle_name . ' ' : '') . $app->last_name);
                $csvContent .= sprintf(
                    "%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s\n",
                    $app->student_number,
                    $studentName,
                    $app->program,
                    $app->year_level,
                    $app->student_email,
                    $app->internship_title,
                    $app->company_name,
                    $app->partner_name,
                    $app->industry,
                    $app->status,
                    $app->created_at->format('Y-m-d')
                );
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'csv_content' => $csvContent,
                    'filename' => 'student_applications_' . date('Y-m-d_H-i-s') . '.csv',
                    'total_records' => $applications->count()
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to export applications: ' . $e->getMessage()
            ], 500);
        }
    }
}