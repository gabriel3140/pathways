<?php

namespace App\Http\Controllers;

use App\Models\OngoingOjt;
use App\Models\StudentEvaluation;
use App\Models\Assessment;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class EvaluationReviewController extends Controller
{
    /**
     * Get all evaluations for admin review
     */
    public function getAllEvaluations(Request $request): JsonResponse
    {
        try {
            $query = OngoingOjt::with(['student', 'partner', 'application'])
                ->where('status', 'completed')
                ->orderBy('actual_end_date', 'desc');

            // Filter by date range if provided
            if ($request->has('start_date') && $request->has('end_date')) {
                $query->whereBetween('actual_end_date', [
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

            $completedOjts = $query->get();
            
            \Log::info("EvaluationReviewController::getAllEvaluations", [
                'total_completed_ojts' => $completedOjts->count(),
                'ojt_ids' => $completedOjts->pluck('id')->toArray(),
                'student_ids' => $completedOjts->pluck('student_id')->toArray()
            ]);

            // Get student evaluations for these OJTs (both StudentEvaluation and Assessment models)
            $studentIds = $completedOjts->pluck('student_id')->toArray();
            
            // Get StudentEvaluation records
            $studentEvaluations = StudentEvaluation::whereIn('student_id', $studentIds)
                ->where('status', 'submitted')
                ->get()
                ->keyBy('student_id');
            
            // Get Assessment records (post-internship assessments)
            $assessments = Assessment::whereIn('student_id', $studentIds)
                ->whereIn('status', ['pending_validation', 'validated'])
                ->get()
                ->keyBy('student_id');

            // Combine data
            $evaluations = $completedOjts->map(function ($ojt) use ($studentEvaluations, $assessments) {
                $studentEval = $studentEvaluations->get($ojt->student_id);
                $assessment = $assessments->get($ojt->student_id);
                
                // Determine if student has any evaluation (either type)
                $hasStudentEvaluation = $studentEval || $assessment;
                
                // Create student evaluation data (prioritize Assessment over StudentEvaluation)
                $studentEvaluationData = null;
                if ($assessment) {
                    // Use Assessment data (post-internship assessment)
                    $studentEvaluationData = [
                        'overall_rating' => $assessment->overall_rating,
                        'would_recommend' => $assessment->would_recommend,
                        'average_experience_rating' => $this->calculateAssessmentAverageRating($assessment),
                        'submitted_at' => $assessment->submitted_at,
                        'experience_highlights' => $assessment->most_valuable_experience,
                        'challenges' => $assessment->challenges_faced,
                        'suggestions' => $assessment->suggestions_for_improvement,
                        'evaluation_type' => 'post_internship_assessment',
                        'status' => $assessment->status
                    ];
                } elseif ($studentEval) {
                    // Use StudentEvaluation data (legacy evaluation)
                    $studentEvaluationData = [
                        'overall_rating' => $studentEval->overall_rating,
                        'would_recommend' => $studentEval->would_recommend,
                        'average_experience_rating' => $studentEval->getAverageExperienceRating(),
                        'submitted_at' => $studentEval->submitted_at,
                        'experience_highlights' => $studentEval->experience_highlights,
                        'challenges' => $studentEval->challenges,
                        'suggestions' => $studentEval->suggestions,
                        'evaluation_type' => 'student_evaluation',
                        'status' => $studentEval->status
                    ];
                }
                
                return [
                    'id' => $ojt->id,
                    'student_id' => $ojt->student_id,
                    'student_name' => $ojt->student ? 
                        ($ojt->student->full_name ?: $ojt->student->student_id) : 
                        'Unknown Student',
                    'company_name' => $ojt->company_name,
                    'position' => $ojt->position,
                    'program' => $ojt->program,
                    'year_level' => $ojt->year_level,
                    'start_date' => $ojt->start_date,
                    'end_date' => $ojt->actual_end_date,
                    'hours_completed' => $ojt->hours_completed,
                    'required_hours' => $ojt->required_hours,
                    'supervisor_name' => $ojt->supervisor_name,
                    'supervisor_email' => $ojt->supervisor_email,
                    'partner_name' => $ojt->partner->name ?? 'Unknown Partner',
                    'completed_date' => $ojt->actual_end_date,
                    'has_student_evaluation' => $hasStudentEvaluation,
                    'student_evaluation' => $studentEvaluationData,
                    'created_at' => $ojt->created_at,
                    'updated_at' => $ojt->updated_at
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $evaluations,
                'total' => $evaluations->count(),
                'with_student_evaluations' => $evaluations->where('has_student_evaluation', true)->count(),
                'without_student_evaluations' => $evaluations->where('has_student_evaluation', false)->count()
            ]);

        } catch (\Exception $e) {
            \Log::error('Error fetching evaluations for review', [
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
    public function getEvaluationStatistics(Request $request): JsonResponse
    {
        try {
            $stats = [];

            // Total completed OJTs
            $stats['total_completed_ojts'] = OngoingOjt::where('status', 'completed')->count();

            // Total student evaluations submitted (both StudentEvaluation and Assessment)
            $stats['total_student_evaluations'] = StudentEvaluation::where('status', 'submitted')->count() + 
                                                 Assessment::whereIn('status', ['pending_validation', 'validated'])->count();

            // Average ratings (combine both StudentEvaluation and Assessment)
            $studentEvalRatings = StudentEvaluation::where('status', 'submitted')
                ->get()
                ->map(function($eval) {
                    return $eval->getAverageExperienceRating();
                });
            
            $assessmentRatings = Assessment::whereIn('status', ['pending_validation', 'validated'])
                ->get()
                ->map(function($assessment) {
                    return $this->calculateAssessmentAverageRating($assessment);
                });
            
            $allRatings = $studentEvalRatings->merge($assessmentRatings)->filter(function($rating) {
                return $rating > 0;
            });
            
            $stats['average_student_rating'] = $allRatings->avg();

            // Recommendation breakdown (combine both StudentEvaluation and Assessment)
            $studentEvalRecommendations = StudentEvaluation::where('status', 'submitted')
                ->whereNotNull('would_recommend')
                ->selectRaw('would_recommend, COUNT(*) as count')
                ->groupBy('would_recommend')
                ->get()
                ->pluck('count', 'would_recommend');
            
            $assessmentRecommendations = Assessment::whereIn('status', ['pending_validation', 'validated'])
                ->whereNotNull('would_recommend')
                ->selectRaw('would_recommend, COUNT(*) as count')
                ->groupBy('would_recommend')
                ->get()
                ->pluck('count', 'would_recommend');
            
            // Merge recommendations
            $stats['recommendation_breakdown'] = $studentEvalRecommendations->merge($assessmentRecommendations)->toArray();

            // Monthly completion trends
            $stats['monthly_completions'] = OngoingOjt::where('status', 'completed')
                ->selectRaw('DATE_FORMAT(actual_end_date, "%Y-%m") as month, COUNT(*) as count')
                ->groupBy('month')
                ->orderBy('month')
                ->get();

            // Top companies by completion count
            $stats['top_companies'] = OngoingOjt::where('status', 'completed')
                ->selectRaw('company_name, COUNT(*) as completion_count')
                ->groupBy('company_name')
                ->orderByDesc('completion_count')
                ->limit(10)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $stats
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
     * Export evaluations to CSV
     */
    public function exportEvaluations(Request $request): JsonResponse
    {
        try {
            $evaluations = $this->getAllEvaluations($request);
            $data = $evaluations->getData()->data;

            $csvData = [];
            $csvData[] = [
                'Student ID',
                'Student Name',
                'Company',
                'Position',
                'Program',
                'Year Level',
                'Start Date',
                'End Date',
                'Hours Completed',
                'Required Hours',
                'Supervisor Name',
                'Supervisor Email',
                'Partner Name',
                'Has Student Evaluation',
                'Student Overall Rating',
                'Student Recommendation',
                'Student Average Rating',
                'Student Experience Highlights',
                'Student Challenges',
                'Student Suggestions',
                'Completed Date'
            ];

            foreach ($data as $evaluation) {
                $csvData[] = [
                    $evaluation['student_id'],
                    $evaluation['student_name'],
                    $evaluation['company_name'],
                    $evaluation['position'],
                    $evaluation['program'],
                    $evaluation['year_level'],
                    $evaluation['start_date'],
                    $evaluation['end_date'],
                    $evaluation['hours_completed'],
                    $evaluation['required_hours'],
                    $evaluation['supervisor_name'],
                    $evaluation['supervisor_email'],
                    $evaluation['partner_name'],
                    $evaluation['has_student_evaluation'] ? 'Yes' : 'No',
                    $evaluation['student_evaluation']['overall_rating'] ?? '',
                    $evaluation['student_evaluation']['would_recommend'] ?? '',
                    $evaluation['student_evaluation']['average_experience_rating'] ?? '',
                    $evaluation['student_evaluation']['experience_highlights'] ?? '',
                    $evaluation['student_evaluation']['challenges'] ?? '',
                    $evaluation['student_evaluation']['suggestions'] ?? '',
                    $evaluation['completed_date']
                ];
            }

            $filename = 'evaluations_' . date('Y-m-d_H-i-s') . '.csv';
            
            return response()->json([
                'success' => true,
                'filename' => $filename,
                'data' => $csvData
            ]);

        } catch (\Exception $e) {
            \Log::error('Error exporting evaluations', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to export evaluations'
            ], 500);
        }
    }

    /**
     * Get detailed evaluation for a specific OJT
     */
    public function getEvaluationDetails(Request $request, $id): JsonResponse
    {
        try {
            $ojt = OngoingOjt::with(['student', 'partner', 'application'])
                ->findOrFail($id);

            if ($ojt->status !== 'completed') {
                return response()->json([
                    'success' => false,
                    'message' => 'OJT is not completed yet'
                ], 400);
            }

            $studentEvaluation = StudentEvaluation::where('student_id', $ojt->student_id)
                ->where('status', 'submitted')
                ->first();

            $evaluation = [
                'ojt_details' => [
                    'id' => $ojt->id,
                    'student_id' => $ojt->student_id,
                    'student_name' => $ojt->student ? 
                        ($ojt->student->full_name ?: $ojt->student->student_id) : 
                        'Unknown Student',
                    'company_name' => $ojt->company_name,
                    'position' => $ojt->position,
                    'program' => $ojt->program,
                    'year_level' => $ojt->year_level,
                    'start_date' => $ojt->start_date,
                    'end_date' => $ojt->actual_end_date,
                    'hours_completed' => $ojt->hours_completed,
                    'required_hours' => $ojt->required_hours,
                    'supervisor_name' => $ojt->supervisor_name,
                    'supervisor_email' => $ojt->supervisor_email,
                    'supervisor_phone' => $ojt->supervisor_phone,
                    'partner_name' => $ojt->partner->name ?? 'Unknown Partner',
                    'notes' => $ojt->notes
                ],
                'student_evaluation' => $studentEvaluation ? [
                    'overall_rating' => $studentEvaluation->overall_rating,
                    'would_recommend' => $studentEvaluation->would_recommend,
                    'experience_ratings' => $studentEvaluation->experience_ratings,
                    'company_ratings' => $studentEvaluation->company_ratings,
                    'recommendation_ratings' => $studentEvaluation->recommendation_ratings,
                    'average_experience_rating' => $studentEvaluation->getAverageExperienceRating(),
                    'experience_highlights' => $studentEvaluation->experience_highlights,
                    'challenges' => $studentEvaluation->challenges,
                    'learning_outcomes' => $studentEvaluation->learning_outcomes,
                    'suggestions' => $studentEvaluation->suggestions,
                    'additional_comments' => $studentEvaluation->additional_comments,
                    'contact_permission' => $studentEvaluation->contact_permission,
                    'follow_up_interest' => $studentEvaluation->follow_up_interest,
                    'submitted_at' => $studentEvaluation->submitted_at
                ] : null
            ];

            return response()->json([
                'success' => true,
                'data' => $evaluation
            ]);

        } catch (\Exception $e) {
            \Log::error('Error fetching evaluation details', [
                'id' => $id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch evaluation details'
            ], 500);
        }
    }

    /**
     * Calculate average rating for Assessment records
     */
    private function calculateAssessmentAverageRating($assessment)
    {
        $ratings = [
            $assessment->work_environment_rating,
            $assessment->supervisor_support_rating,
            $assessment->team_collaboration_rating,
            $assessment->work_life_balance_rating,
            $assessment->learning_opportunities_rating,
            $assessment->skill_development_rating,
            $assessment->career_guidance_rating,
            $assessment->training_quality_rating,
            $assessment->company_culture_rating,
            $assessment->communication_rating,
            $assessment->diversity_inclusion_rating,
            $assessment->innovation_rating
        ];
        
        $validRatings = array_filter($ratings, function($rating) {
            return is_numeric($rating) && $rating > 0;
        });
        
        return count($validRatings) > 0 ? round(array_sum($validRatings) / count($validRatings), 2) : 0;
    }
}
