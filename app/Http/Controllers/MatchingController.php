<?php

namespace App\Http\Controllers;

use App\Models\MatchingOverride;
use App\Models\Student;
use App\Models\ImmersionOpportunity;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class MatchingController extends Controller
{
    /**
     * Store a new matching override
     * POST /api/matching/override
     */
    public function storeOverride(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'student_id' => 'required|string',
                'original_opportunity_id' => 'required|integer|exists:immersion_opportunities,id',
                'override_opportunity_id' => 'required|integer|exists:immersion_opportunities,id',
                'override_reason' => 'nullable|string|max:1000',
                'original_match_score' => 'nullable|integer|min:0|max:100',
                'override_match_score' => 'nullable|integer|min:0|max:100',
                'expires_at' => 'nullable|date|after:now',
            ]);

            $user = Auth::user();
            if (!$user) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Authentication required'
                ], 401);
            }

            // Get student information
            $student = Student::where('student_id', $validated['student_id'])->first();
            if (!$student) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Student not found'
                ], 404);
            }

            // Get opportunity information
            $originalOpportunity = ImmersionOpportunity::find($validated['original_opportunity_id']);
            $overrideOpportunity = ImmersionOpportunity::find($validated['override_opportunity_id']);

            if (!$originalOpportunity || !$overrideOpportunity) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'One or both opportunities not found'
                ], 404);
            }

            // Check if there's already an active override for this student
            $existingOverride = MatchingOverride::where('student_id', $validated['student_id'])
                ->where('status', 'active')
                ->first();

            if ($existingOverride) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Student already has an active override. Please cancel the existing one first.'
                ], 409);
            }

            // Create the override
            $override = MatchingOverride::create([
                'student_id' => $validated['student_id'],
                'student_name' => $student->full_name,
                'original_opportunity_id' => $validated['original_opportunity_id'],
                'original_opportunity_title' => $originalOpportunity->title ?? $originalOpportunity->position,
                'original_opportunity_company' => $originalOpportunity->partner?->name ?? $originalOpportunity->company_name,
                'override_opportunity_id' => $validated['override_opportunity_id'],
                'override_opportunity_title' => $overrideOpportunity->title ?? $overrideOpportunity->position,
                'override_opportunity_company' => $overrideOpportunity->partner?->name ?? $overrideOpportunity->company_name,
                'override_reason' => $validated['override_reason'],
                'status' => 'active',
                'coordinator_id' => $user->id,
                'coordinator_name' => $user->name,
                'coordinator_role' => $user->role,
                'original_match_score' => $validated['original_match_score'],
                'override_match_score' => $validated['override_match_score'],
                'override_date' => now(),
                'expires_at' => $validated['expires_at'] ?? now()->addDays(30), // Default 30 days
                'metadata' => [
                    'created_via' => 'matching_module',
                    'user_agent' => $request->userAgent(),
                    'ip_address' => $request->ip(),
                ]
            ]);

            Log::info('Matching override created', [
                'override_id' => $override->id,
                'student_id' => $override->student_id,
                'coordinator_id' => $override->coordinator_id,
                'original_opportunity' => $override->original_opportunity_title,
                'override_opportunity' => $override->override_opportunity_title,
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Override created successfully',
                'data' => [
                    'id' => $override->id,
                    'student_id' => $override->student_id,
                    'student_name' => $override->student_name,
                    'original_opportunity' => [
                        'id' => $override->original_opportunity_id,
                        'title' => $override->original_opportunity_title,
                        'company' => $override->original_opportunity_company,
                    ],
                    'override_opportunity' => [
                        'id' => $override->override_opportunity_id,
                        'title' => $override->override_opportunity_title,
                        'company' => $override->override_opportunity_company,
                    ],
                    'override_reason' => $override->override_reason,
                    'status' => $override->status,
                    'coordinator' => [
                        'id' => $override->coordinator_id,
                        'name' => $override->coordinator_name,
                        'role' => $override->coordinator_role,
                    ],
                    'match_scores' => [
                        'original' => $override->original_match_score,
                        'override' => $override->override_match_score,
                        'difference' => $override->getMatchScoreDifference(),
                    ],
                    'dates' => [
                        'override_date' => $override->override_date->toISOString(),
                        'expires_at' => $override->expires_at?->toISOString(),
                    ],
                    'created_at' => $override->created_at->toISOString(),
                ]
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Error creating matching override', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'request_data' => $request->all()
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to create override: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get all overrides for a student
     * GET /api/matching/overrides/student/{student_id}
     */
    public function getStudentOverrides($studentId): JsonResponse
    {
        try {
            $overrides = MatchingOverride::where('student_id', $studentId)
                ->with(['originalOpportunity', 'overrideOpportunity', 'coordinator'])
                ->orderBy('created_at', 'desc')
                ->get();

            return response()->json([
                'status' => 'success',
                'data' => $overrides->map(function ($override) {
                    return [
                        'id' => $override->id,
                        'student_id' => $override->student_id,
                        'student_name' => $override->student_name,
                        'original_opportunity' => [
                            'id' => $override->original_opportunity_id,
                            'title' => $override->original_opportunity_title,
                            'company' => $override->original_opportunity_company,
                        ],
                        'override_opportunity' => [
                            'id' => $override->override_opportunity_id,
                            'title' => $override->override_opportunity_title,
                            'company' => $override->override_opportunity_company,
                        ],
                        'override_reason' => $override->override_reason,
                        'status' => $override->status,
                        'coordinator' => [
                            'id' => $override->coordinator_id,
                            'name' => $override->coordinator_name,
                            'role' => $override->coordinator_role,
                        ],
                        'match_scores' => [
                            'original' => $override->original_match_score,
                            'override' => $override->override_match_score,
                            'difference' => $override->getMatchScoreDifference(),
                        ],
                        'dates' => [
                            'override_date' => $override->override_date->toISOString(),
                            'expires_at' => $override->expires_at?->toISOString(),
                        ],
                        'created_at' => $override->created_at->toISOString(),
                        'updated_at' => $override->updated_at->toISOString(),
                    ];
                }),
                'total' => $overrides->count()
            ]);

        } catch (\Exception $e) {
            Log::error('Error fetching student overrides', [
                'error' => $e->getMessage(),
                'student_id' => $studentId
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to fetch overrides: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get all overrides (for admin/coordinator view)
     * GET /api/matching/overrides
     */
    public function getAllOverrides(Request $request): JsonResponse
    {
        try {
            $query = MatchingOverride::with(['originalOpportunity', 'overrideOpportunity', 'coordinator']);

            // Filter by status
            if ($request->has('status')) {
                $query->where('status', $request->status);
            }

            // Filter by coordinator
            if ($request->has('coordinator_id')) {
                $query->where('coordinator_id', $request->coordinator_id);
            }

            // Filter by date range
            if ($request->has('date_from')) {
                $query->where('created_at', '>=', $request->date_from);
            }
            if ($request->has('date_to')) {
                $query->where('created_at', '<=', $request->date_to);
            }

            // Search
            if ($request->has('search')) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('student_name', 'like', "%{$search}%")
                      ->orWhere('student_id', 'like', "%{$search}%")
                      ->orWhere('original_opportunity_title', 'like', "%{$search}%")
                      ->orWhere('override_opportunity_title', 'like', "%{$search}%")
                      ->orWhere('coordinator_name', 'like', "%{$search}%");
                });
            }

            $overrides = $query->orderBy('created_at', 'desc')->paginate(20);

            return response()->json([
                'status' => 'success',
                'data' => $overrides->items(),
                'pagination' => [
                    'current_page' => $overrides->currentPage(),
                    'last_page' => $overrides->lastPage(),
                    'per_page' => $overrides->perPage(),
                    'total' => $overrides->total(),
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Error fetching all overrides', [
                'error' => $e->getMessage(),
                'request' => $request->all()
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to fetch overrides: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Cancel an override
     * PATCH /api/matching/overrides/{id}/cancel
     */
    public function cancelOverride($id, Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'reason' => 'nullable|string|max:500'
            ]);

            $override = MatchingOverride::findOrFail($id);

            if ($override->status !== 'active') {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Only active overrides can be cancelled'
                ], 400);
            }

            $override->cancel($validated['reason'] ?? 'Cancelled by coordinator');

            Log::info('Matching override cancelled', [
                'override_id' => $override->id,
                'student_id' => $override->student_id,
                'reason' => $validated['reason'] ?? 'Cancelled by coordinator'
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Override cancelled successfully',
                'data' => [
                    'id' => $override->id,
                    'status' => $override->status,
                    'cancelled_at' => now()->toISOString(),
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Error cancelling override', [
                'error' => $e->getMessage(),
                'override_id' => $id
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to cancel override: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get override statistics
     * GET /api/matching/overrides/statistics
     */
    public function getStatistics(): JsonResponse
    {
        try {
            $stats = [
                'total_overrides' => MatchingOverride::count(),
                'active_overrides' => MatchingOverride::active()->count(),
                'cancelled_overrides' => MatchingOverride::cancelled()->count(),
                'expired_overrides' => MatchingOverride::expired()->count(),
                'recent_overrides' => MatchingOverride::recent(7)->count(), // Last 7 days
                'by_coordinator' => MatchingOverride::selectRaw('coordinator_name, COUNT(*) as count')
                    ->groupBy('coordinator_name')
                    ->orderBy('count', 'desc')
                    ->get(),
                'by_status' => MatchingOverride::selectRaw('status, COUNT(*) as count')
                    ->groupBy('status')
                    ->get(),
                'average_match_score_difference' => MatchingOverride::active()
                    ->whereNotNull('original_match_score')
                    ->whereNotNull('override_match_score')
                    ->selectRaw('AVG(override_match_score - original_match_score) as avg_difference')
                    ->value('avg_difference'),
            ];

            return response()->json([
                'status' => 'success',
                'data' => $stats
            ]);

        } catch (\Exception $e) {
            Log::error('Error fetching override statistics', [
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to fetch statistics: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Validate a matching recommendation or override.
     * POST /api/matching/validate
     */
    public function validateMatch(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'student_id' => 'required|string|exists:students,student_id',
                'opportunity_id' => 'required|exists:immersion_opportunities,id',
                'validation_type' => 'required|in:recommendation,override',
                'validation_reason' => 'nullable|string|max:1000',
                'override_id' => 'nullable|exists:matching_overrides,id'
            ]);

            $user = Auth::user();
            if (!$user) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Authentication required'
                ], 401);
            }

            // Get student information
            $student = Student::where('student_id', $validated['student_id'])->first();
            $opportunity = ImmersionOpportunity::find($validated['opportunity_id']);

            if (!$student || !$opportunity) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Student or opportunity not found'
                ], 404);
            }

            // Create validation record
            $validation = MatchingOverride::create([
                'student_id' => $student->student_id,
                'student_name' => $student->full_name,
                'original_opportunity_id' => $validated['opportunity_id'],
                'original_opportunity_title' => $opportunity->position,
                'original_opportunity_company' => $opportunity->company_name,
                'override_opportunity_id' => $validated['opportunity_id'], // Same as original for validation
                'override_opportunity_title' => $opportunity->position,
                'override_opportunity_company' => $opportunity->company_name,
                'override_reason' => $validated['validation_reason'] ?? 'Validated by coordinator',
                'status' => 'validated',
                'coordinator_id' => $user->id,
                'coordinator_name' => $user->name,
                'coordinator_role' => $user->role,
                'original_match_score' => 100, // Perfect score for validated matches
                'override_match_score' => 100,
                'metadata' => [
                    'validation_type' => $validated['validation_type'],
                    'validated_at' => now()->toDateTimeString(),
                    'ip_address' => $request->ip(),
                    'user_agent' => $request->userAgent(),
                ],
            ]);

            // Update student's application status if they have one
            $application = \App\Models\Application::where('student_id', $student->student_id)->first();
            if ($application) {
                $application->update([
                    'status' => 'accepted',
                    'updated_at' => now()
                ]);

                // Create activity log
                \App\Models\ActivityLog::create([
                    'user_id' => $user->id,
                    'user_type' => 'coordinator',
                    'action' => 'validated_match',
                    'description' => "Validated match for student {$student->full_name} with {$opportunity->company_name}",
                    'metadata' => [
                        'student_id' => $student->student_id,
                        'opportunity_id' => $opportunity->id,
                        'validation_id' => $validation->id
                    ]
                ]);
            }

            Log::info('Match validated successfully', [
                'student_id' => $student->student_id,
                'opportunity_id' => $opportunity->id,
                'coordinator_id' => $user->id,
                'validation_id' => $validation->id
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Match validated successfully',
                'data' => $validation->toArray(),
                'dates' => $validation->dates
            ], 200);

        } catch (\Exception $e) {
            Log::error('Error validating match', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to validate match: ' . $e->getMessage()
            ], 500);
        }
    }
}