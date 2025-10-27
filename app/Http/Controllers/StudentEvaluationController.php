<?php

namespace App\Http\Controllers;

use App\Models\StudentEvaluation;
use App\Models\OngoingOjt;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class StudentEvaluationController extends Controller
{
    /**
     * Check if student can evaluate (has completed OJT)
     */
    public function checkEvaluationAvailability(Request $request, $studentId): JsonResponse
    {
        try {
            $completedOjts = OngoingOjt::where('student_id', $studentId)
                ->where('status', 'completed')
                ->orderBy('created_at', 'desc')
                ->get();
            
            if ($completedOjts->isEmpty()) {
                return response()->json([
                    'success' => false,
                    'message' => 'No completed OJT programs found. Please complete an internship first.',
                    'can_evaluate' => false
                ]);
            }
            
            // Check if student has already evaluated
            $existingEvaluation = StudentEvaluation::where('student_id', $studentId)
                ->where('status', 'submitted')
                ->first();
            
            return response()->json([
                'success' => true,
                'can_evaluate' => true,
                'has_evaluated' => $existingEvaluation ? true : false,
                'completed_ojts' => $completedOjts,
                'latest_ojt' => $completedOjts->first()
            ]);
            
        } catch (\Exception $e) {
            \Log::error('Error checking evaluation availability', [
                'student_id' => $studentId,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to check evaluation availability'
            ], 500);
        }
    }
    
    /**
     * Get student evaluations
     */
    public function getStudentEvaluations(Request $request, $studentId): JsonResponse
    {
        try {
            $evaluations = StudentEvaluation::where('student_id', $studentId)
                ->orderBy('created_at', 'desc')
                ->get();
            
            return response()->json([
                'success' => true,
                'data' => $evaluations
            ]);
            
        } catch (\Exception $e) {
            \Log::error('Error fetching student evaluations', [
                'student_id' => $studentId,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch evaluations'
            ], 500);
        }
    }
    
    /**
     * Store student evaluation
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'student_id' => 'required|string',
                'company_name' => 'required|string',
                'position' => 'required|string',
                'internship_period' => 'required|string',
                'supervisor_name' => 'nullable|string',
                'start_date' => 'nullable|date',
                'end_date' => 'nullable|date',
                'hours_completed' => 'nullable|integer|min:0',
                'required_hours' => 'nullable|integer|min:0',
                
                // Ratings
                'experience_ratings' => 'nullable|array',
                'company_ratings' => 'nullable|array',
                'recommendation_ratings' => 'nullable|array',
                
                // Overall assessment
                'overall_rating' => 'nullable|string',
                'would_recommend' => 'nullable|string',
                
                // Comments
                'experience_highlights' => 'nullable|string',
                'challenges' => 'nullable|string',
                'learning_outcomes' => 'nullable|string',
                'suggestions' => 'nullable|string',
                'additional_comments' => 'nullable|string',
                
                // Permissions
                'contact_permission' => 'nullable|boolean',
                'follow_up_interest' => 'nullable|boolean',
                
                // Status
                'status' => 'nullable|in:draft,submitted'
            ]);
            
            // Check if student has completed OJT
            $completedOjt = OngoingOjt::where('student_id', $validated['student_id'])
                ->where('status', 'completed')
                ->first();
            
            if (!$completedOjt) {
                return response()->json([
                    'success' => false,
                    'message' => 'You must complete an OJT program before you can evaluate the company.'
                ], 400);
            }
            
            // Check if student has already submitted an evaluation
            $existingEvaluation = StudentEvaluation::where('student_id', $validated['student_id'])
                ->where('status', 'submitted')
                ->first();
            
            if ($existingEvaluation) {
                return response()->json([
                    'success' => false,
                    'message' => 'You have already submitted an evaluation for this OJT program.'
                ], 400);
            }
            
            // Create or update evaluation
            $evaluation = StudentEvaluation::updateOrCreate(
                [
                    'student_id' => $validated['student_id'],
                    'status' => 'draft'
                ],
                array_merge($validated, [
                    'evaluation_date' => now(),
                    'submitted_at' => $validated['status'] === 'submitted' ? now() : null
                ])
            );
            
            // If submitted, create notification for company/partner
            if ($validated['status'] === 'submitted') {
                $this->createEvaluationNotification($evaluation, $completedOjt);
            }
            
            return response()->json([
                'success' => true,
                'data' => $evaluation,
                'message' => $validated['status'] === 'submitted' 
                    ? 'Evaluation submitted successfully!' 
                    : 'Evaluation saved as draft.'
            ]);
            
        } catch (\Exception $e) {
            \Log::error('Error storing student evaluation', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to save evaluation'
            ], 500);
        }
    }
    
    /**
     * Get evaluation statistics
     */
    public function getStatistics(Request $request): JsonResponse
    {
        try {
            $totalEvaluations = StudentEvaluation::where('status', 'submitted')->count();
            $averageRating = StudentEvaluation::where('status', 'submitted')
                ->whereNotNull('overall_rating')
                ->get()
                ->map(function($evaluation) {
                    return $evaluation->getAverageExperienceRating();
                })
                ->avg();
            
            $recommendationStats = StudentEvaluation::where('status', 'submitted')
                ->whereNotNull('would_recommend')
                ->selectRaw('would_recommend, COUNT(*) as count')
                ->groupBy('would_recommend')
                ->get();
            
            return response()->json([
                'success' => true,
                'data' => [
                    'total_evaluations' => $totalEvaluations,
                    'average_rating' => round($averageRating, 2),
                    'recommendation_stats' => $recommendationStats
                ]
            ]);
            
        } catch (\Exception $e) {
            \Log::error('Error fetching evaluation statistics', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch statistics'
            ], 500);
        }
    }
    
    /**
     * Create notification when student submits evaluation
     */
    private function createEvaluationNotification($evaluation, $completedOjt)
    {
        try {
            // Get partner information
            $partner = $completedOjt->partner;
            
            if ($partner) {
                // Create notification for partner
                Notification::createForUser(
                    $partner->id,
                    'partner',
                    'student_evaluation_submitted',
                    'Student Evaluation Received 📝',
                    "A student has submitted an evaluation for their completed OJT program at {$evaluation->company_name}. Review the feedback to improve your internship program.",
                    [
                        'evaluation_id' => $evaluation->id,
                        'student_id' => $evaluation->student_id,
                        'company_name' => $evaluation->company_name,
                        'overall_rating' => $evaluation->overall_rating,
                        'submitted_date' => $evaluation->submitted_at->toISOString(),
                        'redirect_to' => '/evaluation-feedback'
                    ],
                    'medium'
                );
            }
            
            // Also create notification for admin/coordinator
            $studentName = $evaluation->student ? ($evaluation->student->full_name ?: $evaluation->student_id) : $evaluation->student_id;
            
            Notification::createForUser(
                1, // Assuming admin user ID is 1
                'admin',
                'student_evaluation_submitted',
                'New Student Evaluation 📊',
                "Student {$studentName} has submitted an evaluation for {$evaluation->company_name}. Review the feedback for program improvement.",
                [
                    'evaluation_id' => $evaluation->id,
                    'student_id' => $evaluation->student_id,
                    'company_name' => $evaluation->company_name,
                    'overall_rating' => $evaluation->overall_rating,
                    'submitted_date' => $evaluation->submitted_at->toISOString(),
                    'redirect_to' => '/admin/evaluation-review'
                ],
                'medium'
            );
            
        } catch (\Throwable $e) {
            \Log::error('Failed to create evaluation notification', [
                'evaluation_id' => $evaluation->id,
                'error' => $e->getMessage()
            ]);
        }
    }
}
