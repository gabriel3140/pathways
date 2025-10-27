<?php

namespace App\Http\Controllers;

use App\Models\PartnerEvaluation;
use App\Models\OngoingOjt;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class PartnerEvaluationController extends Controller
{
    /**
     * Store partner evaluation
     */
    // public function store(Request $request): JsonResponse
    // {
    //     try {
    //         $validated = $request->validate([
    //             'ojt_id' => 'required|exists:ongoing_ojts,id',
    //             'student_id' => 'required|string',
    //             'partner_id' => 'required|integer',
    //             'company_name' => 'required|string',
    //             'position' => 'required|string',
    //             'start_date' => 'nullable|date',
    //             'end_date' => 'nullable|date',
                
    //             // Overall Experience
    //             'overall_rating' => 'nullable|string',
    //             'would_recommend' => 'nullable|string',
    //             'experience_met_expectations' => 'nullable|string',
                
    //             // Work Environment ratings
    //             'work_environment_rating' => 'nullable|integer|min:1|max:5',
    //             'supervisor_support_rating' => 'nullable|integer|min:1|max:5',
    //             'team_collaboration_rating' => 'nullable|integer|min:1|max:5',
    //             'work_life_balance_rating' => 'nullable|integer|min:1|max:5',
                
    //             // Learning & Development ratings
    //             'learning_opportunities_rating' => 'nullable|integer|min:1|max:5',
    //             'skill_development_rating' => 'nullable|integer|min:1|max:5',
    //             'career_guidance_rating' => 'nullable|integer|min:1|max:5',
    //             'training_quality_rating' => 'nullable|integer|min:1|max:5',
                
    //             // Company Culture ratings
    //             'company_culture_rating' => 'nullable|integer|min:1|max:5',
    //             'communication_rating' => 'nullable|integer|min:1|max:5',
    //             'diversity_inclusion_rating' => 'nullable|integer|min:1|max:5',
    //             'innovation_rating' => 'nullable|integer|min:1|max:5',
                
    //             // Specific Feedback
    //             'strengths' => 'nullable|string',
    //             'areas_for_improvement' => 'nullable|string',
    //             'most_valuable_experience' => 'nullable|string',
    //             'challenges_faced' => 'nullable|string',
    //             'suggestions_for_improvement' => 'nullable|string',
                
    //             // Additional Comments
    //             'additional_comments' => 'nullable|string',
                
    //             // Contact Information
    //             'contact_permission' => 'nullable|boolean',
    //             'follow_up_interest' => 'nullable|boolean',
                
    //             // Status
    //             'status' => 'nullable|in:draft,submitted'
    //         ]);
            
    //         // Check if OJT exists and is completed
    //         $ojt = OngoingOjt::findOrFail($validated['ojt_id']);
            
    //         if ($ojt->status !== 'completed') {
    //             return response()->json([
    //                 'success' => false,
    //                 'message' => 'OJT must be completed before evaluation can be submitted.'
    //             ], 400);
    //         }
            
    //         // Check if evaluation already exists
    //         $existingEvaluation = PartnerEvaluation::where('ojt_id', $validated['ojt_id'])
    //             ->where('status', 'submitted')
    //             ->first();
            
    //         if ($existingEvaluation) {
    //             return response()->json([
    //                 'success' => false,
    //                 'message' => 'Evaluation for this OJT has already been submitted.'
    //             ], 400);
    //         }
            
    //         // Create or update evaluation
    //         $evaluation = PartnerEvaluation::updateOrCreate(
    //             [
    //                 'ojt_id' => $validated['ojt_id'],
    //                 'status' => 'draft'
    //             ],
    //             array_merge($validated, [
    //                 'submitted_at' => $validated['status'] === 'submitted' ? now() : null
    //             ])
    //         );
            
    //         // If submitted, create notifications for admin and superadmin
    //         if ($validated['status'] === 'submitted') {
    //             $this->createEvaluationNotifications($evaluation, $ojt);
    //         }
            
    //         return response()->json([
    //             'success' => true,
    //             'data' => $evaluation,
    //             'message' => $validated['status'] === 'submitted' 
    //                 ? 'Evaluation submitted successfully!' 
    //                 : 'Evaluation saved as draft.'
    //         ]);
            
    //     } catch (\Exception $e) {
    //         \Log::error('Error storing partner evaluation', [
    //             'error' => $e->getMessage(),
    //             'trace' => $e->getTraceAsString()
    //         ]);
            
    //         return response()->json([
    //             'success' => false,
    //             'message' => 'Failed to save evaluation'
    //         ], 500);
    //     }
    // }

    public function store(Request $request): JsonResponse
{
    try {
        $validated = $request->validate([
            'ojt_id' => 'required|exists:ongoing_ojts,id',
            'student_id' => 'required|string',
            'partner_id' => 'required|integer',
            'company_name' => 'required|string',
            'position' => 'required|string',
           'start_date' => 'nullable|date',
                'end_date' => 'nullable|date',
                
                // Overall Experience
                'overall_rating' => 'nullable|string',
                'would_recommend' => 'nullable|string',
                'experience_met_expectations' => 'nullable|string',
                
                // Work Environment ratings
                'work_environment_rating' => 'nullable|integer|min:1|max:5',
                'supervisor_support_rating' => 'nullable|integer|min:1|max:5',
                'team_collaboration_rating' => 'nullable|integer|min:1|max:5',
                'work_life_balance_rating' => 'nullable|integer|min:1|max:5',
                
                // Learning & Development ratings
                'learning_opportunities_rating' => 'nullable|integer|min:1|max:5',
                'skill_development_rating' => 'nullable|integer|min:1|max:5',
                'career_guidance_rating' => 'nullable|integer|min:1|max:5',
                'training_quality_rating' => 'nullable|integer|min:1|max:5',
                
                // Company Culture ratings
                'company_culture_rating' => 'nullable|integer|min:1|max:5',
                'communication_rating' => 'nullable|integer|min:1|max:5',
                'diversity_inclusion_rating' => 'nullable|integer|min:1|max:5',
                'innovation_rating' => 'nullable|integer|min:1|max:5',
                
                // Specific Feedback
                'strengths' => 'nullable|string',
                'areas_for_improvement' => 'nullable|string',
                'most_valuable_experience' => 'nullable|string',
                'challenges_faced' => 'nullable|string',
                'suggestions_for_improvement' => 'nullable|string',
                
                // Additional Comments
                'additional_comments' => 'nullable|string',
                
                // Contact Information
                'contact_permission' => 'nullable|boolean',
                'follow_up_interest' => 'nullable|boolean',
                
            'status' => 'nullable|in:draft,submitted'
        ]);

        // Use null-coalescing operator so missing keys don't throw undefined index
        $status = $validated['status'] ?? 'draft';

        // Check if OJT exists and is completed
        $ojt = OngoingOjt::findOrFail($validated['ojt_id']);

        if ($ojt->status !== 'completed') {
            return response()->json([
                'success' => false,
                'message' => 'OJT must be completed before evaluation can be submitted.'
            ], 400);
        }

        // If you want uniqueness by ojt_id (not by status), use only ojt_id as lookup
        $evaluation = PartnerEvaluation::updateOrCreate(
            ['ojt_id' => $validated['ojt_id']], // key to match an existing evaluation
            array_merge($validated, [
                'status' => $status,
                'submitted_at' => $status === 'submitted' ? now() : null
            ])
        );

        if ($status === 'submitted') {
            $this->createEvaluationNotifications($evaluation, $ojt);
        }

        return response()->json([
            'success' => true,
            'data' => $evaluation,
            'message' => $status === 'submitted' 
                ? 'Evaluation submitted successfully!' 
                : 'Evaluation saved as draft.'
        ]);

    } catch (\Exception $e) {
        \Log::error('Error storing partner evaluation', [
            'error' => $e->getMessage(),
            'trace' => $e->getTraceAsString()
        ]);

        return response()->json([
            'success' => false,
            'message' => 'Failed to save evaluation',
            'error' => config('app.debug') ? $e->getMessage() : null
        ], 500);
    }
}

    
    /**
     * Get partner evaluations for a specific OJT
     */
    public function getByOjt(Request $request, $ojtId): JsonResponse
    {
        try {
            $evaluation = PartnerEvaluation::where('ojt_id', $ojtId)
                ->where('status', 'submitted')
                ->with(['ojt', 'student', 'partner'])
                ->first();
            
            if (!$evaluation) {
                return response()->json([
                    'success' => false,
                    'message' => 'No evaluation found for this OJT'
                ], 404);
            }
            
            return response()->json([
                'success' => true,
                'data' => $evaluation
            ]);
            
        } catch (\Exception $e) {
            \Log::error('Error fetching partner evaluation', [
                'ojt_id' => $ojtId,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch evaluation'
            ], 500);
        }
    }
    
    /**
     * Get all partner evaluations for admin review
     */
    public function getAllEvaluations(Request $request): JsonResponse
    {
        try {
            $query = PartnerEvaluation::with(['ojt', 'student', 'partner'])
                ->where('status', 'submitted')
                ->orderBy('submitted_at', 'desc');

            // Filter by date range if provided
            if ($request->has('start_date') && $request->has('end_date')) {
                $query->whereBetween('submitted_at', [
                    $request->start_date,
                    $request->end_date
                ]);
            }

            // Filter by company if provided
            if ($request->has('company')) {
                $query->where('company_name', 'like', '%' . $request->company . '%');
            }

            // Filter by student if provided
            if ($request->has('student_id')) {
                $query->where('student_id', 'like', '%' . $request->student_id . '%');
            }

            $evaluations = $query->get();

            // Format the data for frontend
            $formattedEvaluations = $evaluations->map(function ($evaluation) {
                return [
                    'id' => $evaluation->id,
                    'ojt_id' => $evaluation->ojt_id,
                    'student_id' => $evaluation->student_id,
                    'student_name' => $evaluation->student ? ($evaluation->student->full_name ?: $evaluation->student_id) : 'Unknown Student',
                    'company_name' => $evaluation->company_name,
                    'position' => $evaluation->position,
                    'program' => $evaluation->ojt->program ?? 'Unknown',
                    'year_level' => $evaluation->ojt->year_level ?? 'Unknown',
                    'supervisor_name' => $evaluation->supervisor_name,
                    'supervisor_title' => $evaluation->supervisor_title,
                    'start_date' => $evaluation->start_date,
                    'end_date' => $evaluation->end_date,
                    'hours_completed' => $evaluation->hours_completed,
                    'required_hours' => $evaluation->required_hours,
                    'partner_name' => $evaluation->partner->name ?? 'Unknown Partner',
                    'submitted_at' => $evaluation->submitted_at,
                    'overall_rating' => $evaluation->overall_rating,
                    'would_recommend' => $evaluation->would_recommend,
                    'would_hire' => $evaluation->would_hire,
                    'future_opportunities' => $evaluation->future_opportunities,
                    'average_skills_rating' => $evaluation->getAverageSkillsRating(),
                    'skills_ratings' => $evaluation->skills_ratings,
                    'performance_ratings' => $evaluation->performance_ratings,
                    'comments' => $evaluation->comments,
                    'strengths' => $evaluation->strengths,
                    'challenges' => $evaluation->challenges,
                    'learning_outcomes' => $evaluation->learning_outcomes,
                    'company_recommendation' => $evaluation->company_recommendation,
                    'additional_feedback' => $evaluation->additional_feedback,
                    'evaluation_type' => 'Partner Evaluation'
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $formattedEvaluations,
                'total' => $formattedEvaluations->count()
            ]);

        } catch (\Exception $e) {
            \Log::error('Error fetching partner evaluations', [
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
     * Get evaluation statistics
     */
    public function getStatistics(Request $request): JsonResponse
    {
        try {
            $totalEvaluations = PartnerEvaluation::where('status', 'submitted')->count();
            $averageRating = PartnerEvaluation::where('status', 'submitted')
                ->whereNotNull('skills_ratings')
                ->get()
                ->map(function($evaluation) {
                    return $evaluation->getAverageSkillsRating();
                })
                ->avg();
            
            $recommendationStats = PartnerEvaluation::where('status', 'submitted')
                ->whereNotNull('would_recommend')
                ->selectRaw('would_recommend, COUNT(*) as count')
                ->groupBy('would_recommend')
                ->get();
            
            $hireStats = PartnerEvaluation::where('status', 'submitted')
                ->selectRaw('would_hire, COUNT(*) as count')
                ->groupBy('would_hire')
                ->get();
            
            return response()->json([
                'success' => true,
                'data' => [
                    'total_evaluations' => $totalEvaluations,
                    'average_rating' => round($averageRating, 2),
                    'recommendation_stats' => $recommendationStats,
                    'hire_stats' => $hireStats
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
     * Create notifications when partner submits evaluation
     */
    private function createEvaluationNotifications($evaluation, $ojt)
    {
        try {
            // Create notification for SuperAdmin (AILPO)
            Notification::createForUser(
                1, // Assuming SuperAdmin user ID is 1
                'superadmin',
                'partner_evaluation_submitted',
                'Partner Evaluation Received 📊',
                "Partner " . ($evaluation->partner->name ?? 'Unknown') . " has submitted an evaluation for student " . ($evaluation->student ? ($evaluation->student->full_name ?: $evaluation->student_id) : $evaluation->student_id) . " at {$evaluation->company_name}. Review the evaluation details.",
                [
                    'evaluation_id' => $evaluation->id,
                    'ojt_id' => $evaluation->ojt_id,
                    'student_id' => $evaluation->student_id,
                    'company_name' => $evaluation->company_name,
                    'partner_name' => $evaluation->partner->name ?? 'Unknown',
                    'overall_rating' => $evaluation->overall_rating,
                    'submitted_date' => $evaluation->submitted_at->toISOString(),
                    'redirect_to' => '/evaluation-feedback'
                ],
                'high'
            );
            
            // Create notification for OJT Coordinator (Admin)
            Notification::createForUser(
                2, // Assuming OJT Coordinator user ID is 2
                'admin',
                'partner_evaluation_submitted',
                'Partner Evaluation Received 📊',
                "Partner " . ($evaluation->partner->name ?? 'Unknown') . " has submitted an evaluation for student " . ($evaluation->student ? ($evaluation->student->full_name ?: $evaluation->student_id) : $evaluation->student_id) . " at {$evaluation->company_name}. Review the evaluation details.",
                [
                    'evaluation_id' => $evaluation->id,
                    'ojt_id' => $evaluation->ojt_id,
                    'student_id' => $evaluation->student_id,
                    'company_name' => $evaluation->company_name,
                    'partner_name' => $evaluation->partner->name ?? 'Unknown',
                    'overall_rating' => $evaluation->overall_rating,
                    'submitted_date' => $evaluation->submitted_at->toISOString(),
                    'redirect_to' => '/A_evaluation_feedback'
                ],
                'high'
            );
            
        } catch (\Throwable $e) {
            \Log::error('Failed to create evaluation notification', [
                'evaluation_id' => $evaluation->id,
                'error' => $e->getMessage()
            ]);
        }
    }
}
