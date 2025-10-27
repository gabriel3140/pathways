<?php

namespace App\Http\Controllers;

use App\Models\Assessment;
use App\Models\Student;
use App\Models\Application;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AssessmentController extends Controller
{
    /**
     * Get completed internships for a student
     */
    public function getCompletedInternships($studentId): JsonResponse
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

            // Get completed applications
            $completedInternships = Application::where('student_id', $studentId)
                ->where('status', 'completed')
                ->with(['internship'])
                ->get()
                ->map(function ($application) {
                    $snapshot = $application->internship_snapshot ?? [];
                    return [
                        'id' => $application->id,
                        'company_name' => $snapshot['company'] ?? 'Unknown Company',
                        'position' => $snapshot['position'] ?? 'Unknown Position',
                        'start_date' => $application->created_at?->format('Y-m-d'),
                        'end_date' => $application->updated_at?->format('Y-m-d'),
                        'location' => $snapshot['location'] ?? '—',
                        'status' => $application->status,
                        'application_id' => $application->id,
                    ];
                });

            return response()->json([
                'success' => true,
                'internships' => $completedInternships
            ]);

        } catch (\Exception $e) {
            \Log::error('Error fetching completed internships', [
                'student_id' => $studentId,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch completed internships: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Submit a new assessment
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $data = $request->validate([
                'internship_id' => 'required|integer',
                'student_id' => 'required|string',
                'company_name' => 'required|string|max:255',
                'position' => 'required|string|max:255',
                'start_date' => 'required|date',
                'end_date' => 'required|date',
                
                // Overall Experience
                'overall_rating' => 'required|integer|min:1|max:5',
                'would_recommend' => 'required|in:yes,maybe,no',
                'experience_met_expectations' => 'required|in:exceeded,met,below',
                
                // Work Environment
                'work_environment_rating' => 'integer|min:0|max:5',
                'supervisor_support_rating' => 'integer|min:0|max:5',
                'team_collaboration_rating' => 'integer|min:0|max:5',
                'work_life_balance_rating' => 'integer|min:0|max:5',
                
                // Learning & Development
                'learning_opportunities_rating' => 'integer|min:0|max:5',
                'skill_development_rating' => 'integer|min:0|max:5',
                'career_guidance_rating' => 'integer|min:0|max:5',
                'training_quality_rating' => 'integer|min:0|max:5',
                
                // Company Culture
                'company_culture_rating' => 'integer|min:0|max:5',
                'communication_rating' => 'integer|min:0|max:5',
                'diversity_inclusion_rating' => 'integer|min:0|max:5',
                'innovation_rating' => 'integer|min:0|max:5',
                
                // Specific Feedback
                'strengths' => 'required|string|max:2000',
                'areas_for_improvement' => 'required|string|max:2000',
                'most_valuable_experience' => 'required|string|max:2000',
                'challenges_faced' => 'nullable|string|max:2000',
                'suggestions_for_improvement' => 'nullable|string|max:2000',
                
                // Additional Comments
                'additional_comments' => 'nullable|string|max:2000',
                
                // Contact Information
                'contact_permission' => 'boolean',
                'follow_up_interest' => 'boolean',
                
                // System fields
                'submitted_at' => 'required|date',
                'status' => 'required|string|in:pending_validation,validated,rejected'
            ]);

            // Check if student exists
            $student = Student::where('student_id', $data['student_id'])->first();
            if (!$student) {
                return response()->json([
                    'success' => false,
                    'message' => 'Student not found'
                ], 404);
            }

            // Check if assessment already exists for this internship
            $existingAssessment = Assessment::where('student_id', $data['student_id'])
                ->where('internship_id', $data['internship_id'])
                ->first();

            if ($existingAssessment) {
                return response()->json([
                    'success' => false,
                    'message' => 'Assessment already submitted for this internship'
                ], 409);
            }

            // Create the assessment
            $assessment = Assessment::create([
                'student_id' => $data['student_id'],
                'internship_id' => $data['internship_id'],
                'company_name' => $data['company_name'],
                'position' => $data['position'],
                'start_date' => $data['start_date'],
                'end_date' => $data['end_date'],
                
                // Overall Experience
                'overall_rating' => $data['overall_rating'],
                'would_recommend' => $data['would_recommend'],
                'experience_met_expectations' => $data['experience_met_expectations'],
                
                // Work Environment
                'work_environment_rating' => $data['work_environment_rating'] ?? 0,
                'supervisor_support_rating' => $data['supervisor_support_rating'] ?? 0,
                'team_collaboration_rating' => $data['team_collaboration_rating'] ?? 0,
                'work_life_balance_rating' => $data['work_life_balance_rating'] ?? 0,
                
                // Learning & Development
                'learning_opportunities_rating' => $data['learning_opportunities_rating'] ?? 0,
                'skill_development_rating' => $data['skill_development_rating'] ?? 0,
                'career_guidance_rating' => $data['career_guidance_rating'] ?? 0,
                'training_quality_rating' => $data['training_quality_rating'] ?? 0,
                
                // Company Culture
                'company_culture_rating' => $data['company_culture_rating'] ?? 0,
                'communication_rating' => $data['communication_rating'] ?? 0,
                'diversity_inclusion_rating' => $data['diversity_inclusion_rating'] ?? 0,
                'innovation_rating' => $data['innovation_rating'] ?? 0,
                
                // Specific Feedback
                'strengths' => $data['strengths'],
                'areas_for_improvement' => $data['areas_for_improvement'],
                'most_valuable_experience' => $data['most_valuable_experience'],
                'challenges_faced' => $data['challenges_faced'] ?? '',
                'suggestions_for_improvement' => $data['suggestions_for_improvement'] ?? '',
                
                // Additional Comments
                'additional_comments' => $data['additional_comments'] ?? '',
                
                // Contact Information
                'contact_permission' => $data['contact_permission'] ?? false,
                'follow_up_interest' => $data['follow_up_interest'] ?? false,
                
                // System fields
                'submitted_at' => $data['submitted_at'],
                'status' => $data['status']
            ]);

            // Log the assessment submission
            \Log::info('Assessment submitted', [
                'assessment_id' => $assessment->id,
                'student_id' => $data['student_id'],
                'internship_id' => $data['internship_id'],
                'company_name' => $data['company_name']
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Assessment submitted successfully',
                'assessment_id' => $assessment->id
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            \Log::error('Error submitting assessment', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'request_data' => $request->all()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to submit assessment: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get assessments for OJT Coordinator validation
     */
    public function getAssessmentsForValidation(Request $request): JsonResponse
    {
        try {
            $perPage = $request->get('per_page', 10);
            $status = $request->get('status', 'pending_validation');
            
            $assessments = Assessment::with(['student'])
                ->when($status, function ($query, $status) {
                    return $query->where('status', $status);
                })
                ->orderBy('submitted_at', 'desc')
                ->paginate($perPage);

            $transformedAssessments = $assessments->map(function ($assessment) {
                return [
                    'id' => $assessment->id,
                    'student_id' => $assessment->student_id,
                    'student_name' => $assessment->student ? 
                        $assessment->student->first_name . ' ' . $assessment->student->last_name : 
                        'Unknown Student',
                    'company_name' => $assessment->company_name,
                    'position' => $assessment->position,
                    'overall_rating' => $assessment->overall_rating,
                    'would_recommend' => $assessment->would_recommend,
                    'submitted_at' => $assessment->submitted_at,
                    'status' => $assessment->status,
                    'contact_permission' => $assessment->contact_permission,
                    'follow_up_interest' => $assessment->follow_up_interest,
                ];
            });

            return response()->json([
                'success' => true,
                'assessments' => $transformedAssessments,
                'pagination' => [
                    'current_page' => $assessments->currentPage(),
                    'last_page' => $assessments->lastPage(),
                    'per_page' => $assessments->perPage(),
                    'total' => $assessments->total(),
                ]
            ]);

        } catch (\Exception $e) {
            \Log::error('Error fetching assessments for validation', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch assessments'
            ], 500);
        }
    }

    /**
     * Get assessment details for validation
     */
    public function getAssessmentDetails($assessmentId): JsonResponse
    {
        try {
            $assessment = Assessment::with(['student'])->find($assessmentId);
            
            if (!$assessment) {
                return response()->json([
                    'success' => false,
                    'message' => 'Assessment not found'
                ], 404);
            }

            $student = $assessment->student;
            
            return response()->json([
                'success' => true,
                'assessment' => [
                    'id' => $assessment->id,
                    'student_id' => $assessment->student_id,
                    'student_name' => $student ? 
                        $student->first_name . ' ' . $student->last_name : 
                        'Unknown Student',
                    'student_email' => $student ? $student->email : 'Unknown',
                    'company_name' => $assessment->company_name,
                    'position' => $assessment->position,
                    'start_date' => $assessment->start_date,
                    'end_date' => $assessment->end_date,
                    
                    // Overall Experience
                    'overall_rating' => $assessment->overall_rating,
                    'would_recommend' => $assessment->would_recommend,
                    'experience_met_expectations' => $assessment->experience_met_expectations,
                    
                    // Work Environment
                    'work_environment_rating' => $assessment->work_environment_rating,
                    'supervisor_support_rating' => $assessment->supervisor_support_rating,
                    'team_collaboration_rating' => $assessment->team_collaboration_rating,
                    'work_life_balance_rating' => $assessment->work_life_balance_rating,
                    
                    // Learning & Development
                    'learning_opportunities_rating' => $assessment->learning_opportunities_rating,
                    'skill_development_rating' => $assessment->skill_development_rating,
                    'career_guidance_rating' => $assessment->career_guidance_rating,
                    'training_quality_rating' => $assessment->training_quality_rating,
                    
                    // Company Culture
                    'company_culture_rating' => $assessment->company_culture_rating,
                    'communication_rating' => $assessment->communication_rating,
                    'diversity_inclusion_rating' => $assessment->diversity_inclusion_rating,
                    'innovation_rating' => $assessment->innovation_rating,
                    
                    // Specific Feedback
                    'strengths' => $assessment->strengths,
                    'areas_for_improvement' => $assessment->areas_for_improvement,
                    'most_valuable_experience' => $assessment->most_valuable_experience,
                    'challenges_faced' => $assessment->challenges_faced,
                    'suggestions_for_improvement' => $assessment->suggestions_for_improvement,
                    
                    // Additional Comments
                    'additional_comments' => $assessment->additional_comments,
                    
                    // Contact Information
                    'contact_permission' => $assessment->contact_permission,
                    'follow_up_interest' => $assessment->follow_up_interest,
                    
                    // System fields
                    'submitted_at' => $assessment->submitted_at,
                    'status' => $assessment->status,
                    'validated_at' => $assessment->validated_at,
                    'validated_by' => $assessment->validated_by,
                    'validation_notes' => $assessment->validation_notes,
                ]
            ]);

        } catch (\Exception $e) {
            \Log::error('Error fetching assessment details', [
                'assessment_id' => $assessmentId,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch assessment details'
            ], 500);
        }
    }

    /**
     * Validate an assessment (OJT Coordinator action)
     */
    public function validateAssessment(Request $request, $assessmentId): JsonResponse
    {
        try {
            $data = $request->validate([
                'status' => 'required|in:validated,rejected',
                'validation_notes' => 'nullable|string|max:1000',
                'validated_by' => 'required|string|max:255'
            ]);

            $assessment = Assessment::find($assessmentId);
            if (!$assessment) {
                return response()->json([
                    'success' => false,
                    'message' => 'Assessment not found'
                ], 404);
            }

            $assessment->update([
                'status' => $data['status'],
                'validation_notes' => $data['validation_notes'] ?? '',
                'validated_by' => $data['validated_by'],
                'validated_at' => now()
            ]);

            \Log::info('Assessment validated', [
                'assessment_id' => $assessmentId,
                'status' => $data['status'],
                'validated_by' => $data['validated_by']
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Assessment validation updated successfully'
            ]);

        } catch (\Exception $e) {
            \Log::error('Error validating assessment', [
                'assessment_id' => $assessmentId,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to validate assessment'
            ], 500);
        }
    }
}
