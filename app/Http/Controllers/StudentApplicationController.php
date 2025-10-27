<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class StudentApplicationController extends Controller
{
    /**
     * Get all applications for a specific student
     */
    public function getStudentApplications(Request $request, $studentId): JsonResponse
    {
        try {
            // Validate student exists
            $student = Student::where('student_id', $studentId)->first();
            if (!$student) {
                return response()->json([
                    'success' => false,
                    'message' => 'Student not found'
                ], 404);
            }

            // Get applications with pagination
            $perPage = $request->get('per_page', 10);
            $applications = Application::where('student_id', $studentId)
                ->orderBy('created_at', 'desc')
                ->paginate($perPage);

            // Transform applications for frontend
            $transformedApplications = $applications->map(function ($app) {
                $snapshot = $app->internship_snapshot ?? [];
                
                return [
                    'id' => $app->id,
                    'company' => $snapshot['company'] ?? 'Unknown Company',
                    'position' => $snapshot['position'] ?? 'Unknown Position',
                    'location' => $snapshot['location'] ?? '—',
                    'status' => $app->status ?? 'pending',
                    'applied_at' => $app->created_at?->toISOString(),
                    'internship_snapshot' => $snapshot,
                    'documents' => $app->documents ?? [],
                    'cover_message' => $app->cover_message,
                    'program' => $app->program,
                    'year_level' => $app->year_level,
                    'school_name' => $app->school_name,
                    'gwa' => $app->gwa,
                    'required_hours' => $app->required_hours,
                ];
            });

            return response()->json([
                'success' => true,
                'applications' => $transformedApplications,
                'pagination' => [
                    'current_page' => $applications->currentPage(),
                    'last_page' => $applications->lastPage(),
                    'per_page' => $applications->perPage(),
                    'total' => $applications->total(),
                ]
            ]);

        } catch (\Exception $e) {
            \Log::error('Error fetching student applications', [
                'student_id' => $studentId,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch applications: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get application statistics for a student
     */
    public function getApplicationStats($studentId): JsonResponse
    {
        try {
            $stats = Application::where('student_id', $studentId)
                ->selectRaw('
                    COUNT(*) as total,
                    SUM(CASE WHEN status = "pending" THEN 1 ELSE 0 END) as pending,
                    SUM(CASE WHEN status = "approved" THEN 1 ELSE 0 END) as approved,
                    SUM(CASE WHEN status = "rejected" THEN 1 ELSE 0 END) as rejected,
                    SUM(CASE WHEN status = "under_review" THEN 1 ELSE 0 END) as under_review
                ')
                ->first();

            return response()->json([
                'success' => true,
                'stats' => [
                    'total' => $stats->total ?? 0,
                    'pending' => $stats->pending ?? 0,
                    'approved' => $stats->approved ?? 0,
                    'rejected' => $stats->rejected ?? 0,
                    'under_review' => $stats->under_review ?? 0,
                ]
            ]);

        } catch (\Exception $e) {
            \Log::error('Error fetching application stats', [
                'student_id' => $studentId,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch application statistics'
            ], 500);
        }
    }

    /**
     * Get a specific application by ID
     */
    public function getApplication($applicationId): JsonResponse
    {
        try {
            $application = Application::find($applicationId);
            
            if (!$application) {
                return response()->json([
                    'success' => false,
                    'message' => 'Application not found'
                ], 404);
            }

            $snapshot = $application->internship_snapshot ?? [];
            
            $transformedApplication = [
                'id' => $application->id,
                'student_id' => $application->student_id,
                'internship_id' => $application->internship_id,
                'company' => $snapshot['company'] ?? 'Unknown Company',
                'position' => $snapshot['position'] ?? 'Unknown Position',
                'location' => $snapshot['location'] ?? '—',
                'status' => $application->status ?? 'pending',
                'applied_at' => $application->created_at?->toISOString(),
                'updated_at' => $application->updated_at?->toISOString(),
                'internship_snapshot' => $snapshot,
                'documents' => $application->documents ?? [],
                'cover_message' => $application->cover_message,
                'program' => $application->program,
                'year_level' => $application->year_level,
                'school_name' => $application->school_name,
                'gwa' => $application->gwa,
                'required_hours' => $application->required_hours,
            ];

            return response()->json([
                'success' => true,
                'application' => $transformedApplication
            ]);

        } catch (\Exception $e) {
            \Log::error('Error fetching application', [
                'application_id' => $applicationId,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch application'
            ], 500);
        }
    }
}
