<?php

namespace App\Http\Controllers;

use App\Models\ImmersionOpportunity;
use App\Http\Controllers\OpportunityApprovalController;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Auth;

class ImmersionOpportunityController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $query = ImmersionOpportunity::query();
            
            // Check if user is authenticated and get their role
            $user = Auth::user();
            
            \Log::info('ImmersionOpportunityController::index - User Info', [
                'is_authenticated' => $user ? 'yes' : 'no',
                'user_id' => $user ? $user->id : null,
                'user_role' => $user ? $user->role : null,
                'user_model' => $user ? get_class($user) : null
            ]);
            
            if ($user) {
                // If user is a student, only show approved opportunities
                if ($user->role === 'student') {
                    $query->visibleToStudents();
                }
                // If user is a partner, only show THEIR OWN opportunities
                elseif ($user instanceof \App\Models\PartnerLogin) {
                    // Filter by partner_login_id to show only opportunities created by this partner account
                    $query->where('partner_login_id', $user->id);
                }
                // For other roles (admin, coordinator, etc.), show all opportunities
            }
            // For unauthenticated users (Industry page), show all opportunities
            
            $opportunities = $query->with(['partner', 'partnerLogin', 'ojtApproval', 'ailpoApproval'])
                ->orderBy('created_at', 'desc')
                ->get();
            
            \Log::info('ImmersionOpportunityController::index - Results', [
                'total_opportunities' => $opportunities->count(),
                'user_role' => $user ? $user->role : 'guest',
                'partner_id' => ($user && ($user->role === 'Partner' || $user instanceof \App\Models\PartnerLogin)) ? $user->id : null
            ]);
            
            return response()->json([
                'status' => 'success',
                'data' => $opportunities,
                'message' => 'Opportunities retrieved successfully'
            ], 200);
        } catch (\Exception $e) {
            \Log::error('ImmersionOpportunityController::index - Error', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to retrieve opportunities',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        try {
            \Log::info('ImmersionOpportunityController::store - Request data', [
                'all_data' => $request->all(),
                'has_photo' => $request->hasFile('photo'),
                'photo_file' => $request->hasFile('photo') ? $request->file('photo')->getSize() : 0
            ]);

            $validatedData = $request->validate([
                'company_name' => 'required|string|max:255',
                'position' => 'required|string|max:255',
                'department' => 'nullable|string|max:255',
                'description' => 'nullable|string', // Optional
                'requirements' => 'nullable|string', // Optional
                'duration' => 'nullable|string|max:255',
                'start_date' => 'required|date',
                'end_date' => 'nullable|date|after:start_date',
                'application_deadline' => 'nullable|date',
                'salary' => 'nullable|numeric',
                'location' => 'nullable|string|max:255',
                'contact_person' => 'nullable|string|max:255',
                'email' => 'nullable|email|max:255',
                'phone' => 'nullable|string|max:255',
                'available_slots' => 'required|integer|min:1',
                'strand' => 'required|string|max:255',
                'skills' => 'nullable|string',
                'benefits' => 'nullable|string',
                'preferred_roles' => 'nullable|array',
                'preferred_roles.*' => 'string',
                'preferred_locations' => 'nullable|array',
                'preferred_locations.*' => 'string',
                'photo' => 'nullable|image|mimes:jpeg,jpg,png,gif|max:2048', // Max 2MB
            ]);

            // Handle file upload
            if ($request->hasFile('photo')) {
                $file = $request->file('photo');
                $filename = time() . '_' . $file->getClientOriginalName();
                $file->storeAs('public/photos', $filename);
                $validatedData['photo'] = 'storage/photos/' . $filename;
            }

            // Only Partners can create opportunities - strict authorization
            $user = Auth::user();
            if (!$user) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Authentication required to create opportunities'
                ], 401);
            }
            
            // Check if user is a PartnerLogin (from partner_logins table)
            if (!($user instanceof \App\Models\PartnerLogin)) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Only Partner accounts can create immersion opportunities'
                ], 403);
            }
            
            // Assign the partner login ID for tracking which account posted
            $validatedData['partner_login_id'] = $user->id;
            
            // Set partner_id to null since the foreign key constraint expects a user ID
            // but partners are stored in partner_logins table, not users table
            $validatedData['partner_id'] = null;
            
            // Map available_slots to slots for database
            if (isset($validatedData['available_slots'])) {
                $validatedData['slots'] = $validatedData['available_slots'];
            }

            $opportunity = ImmersionOpportunity::create($validatedData);

            // Create approval records for OJT Coordinator and AILPO
            OpportunityApprovalController::createApprovalRecords($opportunity);

            // Notify coordinators about new opportunity
            $this->notifyCoordinators($opportunity);

            return response()->json([
                'status' => 'success',
                'data' => $opportunity,
                'message' => 'Opportunity created successfully and submitted for approval'
            ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            \Log::error('ImmersionOpportunityController::store - Validation Error', [
                'errors' => $e->errors(),
                'request_data' => $request->except(['photo'])
            ]);
            return response()->json([
                'status' => 'error',
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            \Log::error('ImmersionOpportunityController::store - Exception', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'line' => $e->getLine(),
                'file' => $e->getFile()
            ]);
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to create opportunity',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id): JsonResponse
    {
        try {
            $opportunity = ImmersionOpportunity::findOrFail($id);
            
            return response()->json([
                'status' => 'success',
                'data' => $opportunity,
                'message' => 'Opportunity retrieved successfully'
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Opportunity not found'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to retrieve opportunity',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        try {
            $opportunity = ImmersionOpportunity::findOrFail($id);
            
            $validatedData = $request->validate([
                'company_name' => 'sometimes|required|string|max:255',
                'position' => 'sometimes|required|string|max:255',
                'department' => 'sometimes|required|string|max:255',
                'description' => 'nullable|string',
                'requirements' => 'nullable|string',
                'duration' => 'sometimes|required|string|max:255',
                'start_date' => 'sometimes|required|date',
                'end_date' => 'sometimes|required|date|after:start_date',
                'slots' => 'sometimes|required|integer|min:1',
                'available_slots' => 'sometimes|integer|min:0',
                'location' => 'sometimes|required|string|max:255',
                'contact_person' => 'sometimes|required|string|max:255',
                'email' => 'sometimes|required|email|max:255',
                'phone' => 'sometimes|required|string|max:20',
                'strand' => ['sometimes', 'required', Rule::in(['SACE', 'SABM', 'SAHS'])],
                'skills' => 'nullable|string',
                'benefits' => 'nullable|string',
                'preferred_roles' => 'nullable|array',
                'preferred_locations' => 'nullable|array',
                'approval_status' => 'nullable|string|in:pending,approved,rejected',
                'status' => ['sometimes', Rule::in(['Active', 'Full', 'Closed'])],
                'photo' => 'nullable|string|max:1000000', // Base64 image string (up to ~750KB)
            ]);

            // Handle photo update if provided
            if ($request->has('photo') && $request->photo) {
                $validatedData['photo'] = $request->photo;
            }

            $opportunity->update($validatedData);
            $opportunity->updateStatus(); // Update status based on available slots

            return response()->json([
                'status' => 'success',
                'data' => $opportunity->fresh(),
                'message' => 'Opportunity updated successfully'
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Opportunity not found'
            ], 404);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to update opportunity',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id): JsonResponse
    {
        try {
            $opportunity = ImmersionOpportunity::findOrFail($id);
            $opportunity->delete();
            
            return response()->json([
                'status' => 'success',
                'message' => 'Opportunity deleted successfully'
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Opportunity not found'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to delete opportunity',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Admin deletion endpoint - allows Super Admin/AILPO to delete any opportunity
     */
    public function adminDestroy(string $id): JsonResponse
    {
        try {
            // Check if user is authenticated and has admin role
            $user = auth()->user();
            
            if (!$user || !in_array($user->role, ['Super Admin', 'AILPO'])) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Unauthorized. Only Super Admin or AILPO can delete opportunities.'
                ], 403);
            }
            
            $opportunity = ImmersionOpportunity::findOrFail($id);
            $opportunity->delete();
            
            return response()->json([
                'status' => 'success',
                'message' => 'Opportunity deleted successfully'
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Opportunity not found'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to delete opportunity',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get opportunities by department
     */
    public function getByDepartment(string $department): JsonResponse
    {
        try {
            $validDepartments = ['SACE', 'SABM', 'SAHS'];
            
            if (!in_array($department, $validDepartments)) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Invalid department. Must be one of: ' . implode(', ', $validDepartments)
                ], 400);
            }

            $opportunities = ImmersionOpportunity::where('strand', $department)
                ->where('status', 'Active')
                ->where('approval_status', 'approved')
                ->orderBy('created_at', 'desc')
                ->get();
            
            return response()->json([
                'status' => 'success',
                'data' => $opportunities,
                'message' => "Opportunities for {$department} department retrieved successfully"
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to retrieve opportunities',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get active opportunities with available slots
     * If student_id is provided, returns matched opportunities
     * Otherwise returns all approved opportunities
     */
    public function getAvailable(Request $request): JsonResponse
    {
        try {
            $studentId = $request->query('student_id');
            
            // Get approved opportunities with available slots
            $query = ImmersionOpportunity::where('status', 'Active')
                ->where('approval_status', 'approved')
                ->where('available_slots', '>', 0);
            
            // If student_id is provided, exclude opportunities they've already applied to
            if ($studentId) {
                $appliedOpportunityIds = \App\Models\Application::where('student_id', $studentId)
                    ->pluck('internship_id')
                    ->toArray();
                
                if (!empty($appliedOpportunityIds)) {
                    $query->whereNotIn('id', $appliedOpportunityIds);
                }
            }
            
            $opportunities = $query->with(['partner', 'ojtApproval', 'ailpoApproval'])
                ->orderBy('created_at', 'desc')
                ->get();
            
            // If student_id is provided, calculate matches
            if ($studentId) {
                $student = \App\Models\Student::where('student_id', $studentId)->first();
                
                if ($student) {
                    // Get student preferences
                    $studentPreferredRoles = collect();
                    if ($student->preferred_industries) {
                        if (is_string($student->preferred_industries)) {
                            $roles = json_decode($student->preferred_industries, true);
                            $studentPreferredRoles = collect($roles ?? []);
                        } else {
                            $studentPreferredRoles = collect($student->preferred_industries);
                        }
                    } elseif ($student->preferred_roles) {
                        if (is_string($student->preferred_roles)) {
                            $roles = json_decode($student->preferred_roles, true);
                            $studentPreferredRoles = collect($roles ?? []);
                        } else {
                            $studentPreferredRoles = collect($student->preferred_roles);
                        }
                    }
                    
                    $studentPreferredLocations = collect();
                    if ($student->preferred_locations) {
                        if (is_string($student->preferred_locations)) {
                            $locations = json_decode($student->preferred_locations, true);
                            $studentPreferredLocations = collect($locations ?? []);
                        } else {
                            $studentPreferredLocations = collect($student->preferred_locations);
                        }
                    }
                    
                    $studentDepartment = $student->department ?? '';
                    $studentAcademicProgram = $student->academic_program ?? '';
                    
                        // Calculate match scores and filter out non-matching opportunities
                        $opportunities = $opportunities->map(function ($opportunity) use ($studentPreferredRoles, $studentPreferredLocations, $studentDepartment, $studentAcademicProgram) {
                            $matchScore = $this->calculateMatchScore($opportunity, $studentPreferredRoles, $studentPreferredLocations, $studentDepartment, $studentAcademicProgram);
                        $opportunity->match_score = $matchScore;
                        return $opportunity;
                        })->filter(function ($opportunity) {
                            // Only return opportunities with match score > 0 (department matches)
                            return $opportunity->match_score > 0;
                    })->sortByDesc('match_score')->values();
                }
            }
            
            return response()->json([
                'status' => 'success',
                'data' => $opportunities,
                'message' => $studentId ? 'Matched opportunities retrieved successfully' : 'Available opportunities retrieved successfully'
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to retrieve available opportunities',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Notify coordinators about new opportunity
     */
    private function notifyCoordinators(ImmersionOpportunity $opportunity)
    {
        // Get partner information
        $partner = User::find($opportunity->partner_id);
        $partnerName = $partner ? $partner->name : 'Unknown Partner';
        $partnerCompany = $partner ? ($partner->company ?? $opportunity->company_name) : $opportunity->company_name;

        // Notify OJT Coordinator
        $ojtCoordinator = User::where('role', 'OJT Coordinator')->first();
        if ($ojtCoordinator) {
            Notification::createForUser(
                $ojtCoordinator->id,
                'OJT Coordinator',
                'new_opportunity',
                'New OJT Opportunity Posted',
                "Partner '{$partnerName}' has posted a new OJT opportunity for '{$opportunity->position}' at {$partnerCompany}. Department: {$opportunity->strand}. This opportunity requires your review and approval.",
                [
                    'opportunity_id' => $opportunity->id,
                    'partner_id' => $opportunity->partner_id,
                    'partner_name' => $partnerName,
                    'company_name' => $partnerCompany,
                    'position' => $opportunity->position,
                    'department' => $opportunity->strand,
                    'location' => $opportunity->location,
                    'slots' => $opportunity->slots,
                    'duration' => $opportunity->duration,
                ],
                'high'
            );
        }

        // Notify all AILPO users
        $ailpoUsers = User::where('role', 'AILPO')->get();
        foreach ($ailpoUsers as $ailpo) {
            Notification::createForUser(
                $ailpo->id,
                'AILPO',
                'new_opportunity',
                'New OJT Opportunity Posted',
                "Partner '{$partnerName}' has posted a new OJT opportunity for '{$opportunity->position}' at {$partnerCompany}. Department: {$opportunity->strand}. This opportunity requires your review and approval.",
                [
                    'opportunity_id' => $opportunity->id,
                    'partner_id' => $opportunity->partner_id,
                    'partner_name' => $partnerName,
                    'company_name' => $partnerCompany,
                    'position' => $opportunity->position,
                    'department' => $opportunity->strand,
                    'location' => $opportunity->location,
                    'slots' => $opportunity->slots,
                    'duration' => $opportunity->duration,
                ],
                'high'
            );
        }
    }


    /**
     * Get student matches for immersion opportunities
     */
    public function studentMatches(Request $request): JsonResponse
    {
        try {
            $request->validate([
                'student_id' => 'required|string',
                'limit' => 'nullable|integer|min:1|max:50'
            ]);

            $studentId = $request->query('student_id');
            $limit = (int) ($request->query('limit', 10));

            // Get student data
            $student = \App\Models\Student::where('student_id', $studentId)->first();
            if (!$student) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Student not found'
                ], 404);
            }

            // Get student preferences - handle JSON strings properly
            // Use preferred_industries (new field) instead of preferred_roles (old field)
            $studentPreferredRoles = collect();
            if ($student->preferred_industries) {
                if (is_string($student->preferred_industries)) {
                    $roles = json_decode($student->preferred_industries, true);
                    $studentPreferredRoles = collect($roles ?? []);
                } else {
                    $studentPreferredRoles = collect($student->preferred_industries);
                }
            } elseif ($student->preferred_roles) {
                // Fallback to old field if new field is empty
                if (is_string($student->preferred_roles)) {
                    $roles = json_decode($student->preferred_roles, true);
                    $studentPreferredRoles = collect($roles ?? []);
                } else {
                    $studentPreferredRoles = collect($student->preferred_roles);
                }
            }
            
            $studentPreferredLocations = collect();
            if ($student->preferred_locations) {
                if (is_string($student->preferred_locations)) {
                    $locations = json_decode($student->preferred_locations, true);
                    $studentPreferredLocations = collect($locations ?? []);
                } else {
                    $studentPreferredLocations = collect($student->preferred_locations);
                }
            }
            
            $studentDepartment = $student->department ?? '';
            $studentAcademicProgram = $student->academic_program ?? '';

            // Get approved opportunities only
            $opportunities = ImmersionOpportunity::where('approval_status', 'approved')
                ->where('available_slots', '>', 0)
                ->with(['partner', 'ojtApproval', 'ailpoApproval'])
                ->get();

            $scoredMatches = $opportunities->map(function ($opportunity) use ($studentPreferredRoles, $studentPreferredLocations, $studentDepartment, $studentAcademicProgram) {
                $matchScore = $this->calculateMatchScore($opportunity, $studentPreferredRoles, $studentPreferredLocations, $studentDepartment, $studentAcademicProgram);
                
                return [
                    'opportunity' => $opportunity,
                    'match_score' => $matchScore
                ];
            })
            ->filter(function ($match) {
                // Only return opportunities with match score > 0 (department matches)
                return $match['match_score'] > 0;
            })
            ->sortByDesc('match_score')
            ->take($limit)
            ->values();

            return response()->json([
                'status' => 'success',
                'data' => $scoredMatches,
                'message' => 'Student matches retrieved successfully'
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to retrieve student matches',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get partner matches - how many students match this opportunity
     */
    public function partnerMatches(Request $request): JsonResponse
    {
        try {
            $request->validate([
                'opportunity_id' => 'required|integer',
                'limit' => 'nullable|integer|min:1|max:100'
            ]);

            $opportunityId = $request->query('opportunity_id');
            $limit = (int) ($request->query('limit', 20));

            $opportunity = ImmersionOpportunity::findOrFail($opportunityId);
            
            // Get all students with preferences
            $students = \App\Models\Student::whereNotNull('preferred_roles')
                ->whereNotNull('preferred_locations')
                ->get();

            $opportunityPreferredRoles = collect($opportunity->preferred_roles ?? []);
            $opportunityPreferredLocations = collect($opportunity->preferred_locations ?? []);
            $opportunityDepartment = $opportunity->strand ?? '';

            $studentMatches = $students->map(function ($student) use ($opportunity, $opportunityPreferredRoles, $opportunityPreferredLocations, $opportunityDepartment) {
                // Use preferred_industries (new field) instead of preferred_roles (old field)
                $studentRoles = collect();
                if ($student->preferred_industries) {
                    if (is_string($student->preferred_industries)) {
                        $roles = json_decode($student->preferred_industries, true);
                        $studentRoles = collect($roles ?? []);
                    } else {
                        $studentRoles = collect($student->preferred_industries);
                    }
                } elseif ($student->preferred_roles) {
                    // Fallback to old field if new field is empty
                    if (is_string($student->preferred_roles)) {
                        $roles = json_decode($student->preferred_roles, true);
                        $studentRoles = collect($roles ?? []);
                    } else {
                        $studentRoles = collect($student->preferred_roles);
                    }
                }
                
                $matchScore = $this->calculateMatchScore(
                    $opportunity, 
                    $studentRoles, 
                    collect($student->preferred_locations ?? []), 
                    $student->department ?? '',
                    $student->academic_program ?? ''
                );

                return [
                    'student' => [
                        'student_id' => $student->student_id,
                        'first_name' => $student->first_name,
                        'last_name' => $student->last_name,
                        'department' => $student->department,
                        'academic_program' => $student->academic_program,
                        'preferred_roles' => $studentRoles->toArray(),
                        'preferred_locations' => $student->preferred_locations ?? []
                    ],
                    'match_score' => $matchScore
                ];
            })
            ->filter(fn($match) => $match['match_score'] > 0) // Only show students with some match
            ->sortByDesc('match_score')
            ->take($limit)
            ->values();

            return response()->json([
                'status' => 'success',
                'data' => [
                    'opportunity' => $opportunity,
                    'student_matches' => $studentMatches,
                    'total_matches' => $studentMatches->count()
                ],
                'message' => 'Partner matches retrieved successfully'
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to retrieve partner matches',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Calculate match score between student preferences and opportunity requirements
     */
    private function calculateMatchScore($opportunity, $studentPreferredRoles, $studentPreferredLocations, $studentDepartment, $studentAcademicProgram = null): int
    {
        // Department matching (50% weight) - CRITICAL: Must match department exactly
        $opportunityStrand = strtolower($opportunity->strand ?? '');
        $isDepartmentMatch = false;
        
        // Only check for department match if both have department info
        if ($opportunityStrand && ($studentDepartment || $studentAcademicProgram)) {
            $studentDept = $studentDepartment ? strtolower($studentDepartment) : '';
            $studentProgram = $studentAcademicProgram ? strtolower($studentAcademicProgram) : '';
            
            // Map student departments to opportunity strands
            $departmentMapping = $this->getDepartmentToStrandMapping();
            $mappedStudentDept = $departmentMapping[$studentDept] ?? $studentDept;
            
            // If student has an academic program, also map it
            if ($studentProgram) {
                $mappedStudentProgram = $departmentMapping[$studentProgram] ?? $studentProgram;
            } else {
                $mappedStudentProgram = '';
            }
            
            // Check if it's an exact department match (SACE, SABM, SAHS, etc.)
            if ($opportunityStrand === $mappedStudentDept) {
                $isDepartmentMatch = true;
            } 
            // Check if the program group matches the department (program-specific matching)
            elseif ($mappedStudentProgram && $this->isProgramSpecificMatch($mappedStudentProgram, $opportunityStrand)) {
                $isDepartmentMatch = true;
            }
            // Check if opportunity is in the same department (e.g., medtech can match general SAHS)
            elseif ($this->checkProgramDepartmentMatch($mappedStudentProgram, $opportunityStrand, $mappedStudentDept)) {
                $isDepartmentMatch = true;
            }
        }
        
        // Only calculate other scores if department matches
        if (!$isDepartmentMatch) {
            return 0;
        }

        // Initialize score with department match (50 points base for department match)
        $score = 50;
        
        // Role matching (30% weight) - CRITICAL for accuracy
        $opportunityPreferredRoles = collect($opportunity->preferred_roles ?? []);
        $opportunityPosition = strtolower($opportunity->position ?? '');
        $roleScore = 0;
        
        if ($studentPreferredRoles->isEmpty() || ($opportunityPreferredRoles->isEmpty() && !$opportunityPosition)) {
            // If no preferences to match, give full role points
            $roleScore = 30;
        } else {
            // Count exact role matches
            $exactMatches = $opportunityPreferredRoles->intersect($studentPreferredRoles)->count();
            
            // Only count fuzzy matches if we have opportunity requirements
            $fuzzyMatches = 0;
            if ($opportunityPreferredRoles->isNotEmpty() || $opportunityPosition) {
                $fuzzyMatches = $this->calculateFuzzyRoleMatches($opportunityPreferredRoles, $studentPreferredRoles, $opportunityPosition);
            }
            
            // Calculate total role matches (exact matches count more)
            $totalRoleMatches = ($exactMatches * 1.0) + ($fuzzyMatches * 0.7);
            
            if ($totalRoleMatches > 0) {
                // Calculate role score based on how many of the student's preferences match
                $matchRatio = min(1.0, $totalRoleMatches / max(1, $studentPreferredRoles->count()));
                $roleScore = $matchRatio * 30; // Max 30 points
            }
            // If no role matches, roleScore stays 0
        }
        $score += $roleScore;

        // Location matching (15% weight) - Enhanced with fuzzy matching
        $opportunityPreferredLocations = collect($opportunity->preferred_locations ?? []);
        $opportunityLocation = strtolower($opportunity->location ?? '');
        $locationScore = 0;
        
        if ($studentPreferredLocations->isEmpty() || ($opportunityPreferredLocations->isEmpty() && !$opportunityLocation)) {
            // If no location preferences, give full location points
            $locationScore = 15;
        } else {
            // Enhanced location matching with fuzzy logic
            $locationMatches = $this->calculateLocationMatches($studentPreferredLocations, $opportunityPreferredLocations, $opportunityLocation);
            
            if ($locationMatches > 0) {
                $matchRatio = min(1.0, $locationMatches / max(1, $studentPreferredLocations->count()));
                $locationScore = $matchRatio * 15; // Max 15 points
            }
            // If no location matches, locationScore stays 0
        }
        $score += $locationScore;

        // Availability bonus (5% weight) - always give full points if slots available
        $availabilityScore = 0;
        if ($opportunity->available_slots > 0) {
            $availabilityScore = 5;
        }
        $score += $availabilityScore;

        // Final score is out of 100
        // Department (50) + Role (0-30) + Location (0-15) + Availability (0-5) = 50-100
        return (int) round(max(0, min(100, $score)));
    }

    private function calculateFuzzyRoleMatches($opportunityRoles, $studentRoles, $opportunityPosition): float
    {
        $fuzzyMatches = 0;
        $roleKeywords = [
            // ARCHITECTURE ROLES - Comprehensive mapping
            'architect' => ['architectural designer', 'building designer', 'project architect', 'lead architect', 'senior architect', 'junior architect'],
            'architectural designer' => ['architect', 'designer', 'building designer', 'draftsperson', 'cad technician'],
            'building designer' => ['architect', 'architectural designer', 'construction designer', 'structural designer'],
            'draftsperson' => ['cad technician', 'drafting technician', 'technical drawer', 'architectural drafter'],
            'cad technician' => ['draftsperson', 'cad operator', 'technical drawer', 'autocad technician'],
            'urban planner' => ['city planner', 'town planner', 'regional planner', 'planning consultant'],
            'landscape architect' => ['landscape designer', 'garden designer', 'outdoor designer', 'landscape planner'],
            'interior designer' => ['interior architect', 'space planner', 'interior decorator', 'interior consultant'],
            'construction manager' => ['project manager', 'site manager', 'construction supervisor', 'building manager'],
            'project manager' => ['construction manager', 'project coordinator', 'project lead', 'project supervisor'],
            'building inspector' => ['construction inspector', 'code inspector', 'safety inspector', 'quality inspector'],
            'surveyor' => ['land surveyor', 'construction surveyor', 'cadastral surveyor', 'topographic surveyor'],
            
            // INFORMATION TECHNOLOGY ROLES - Comprehensive mapping
            'software developer' => ['programmer', 'software engineer', 'application developer', 'web developer', 'mobile developer'],
            'web developer' => ['frontend developer', 'backend developer', 'full stack developer', 'web programmer'],
            'mobile developer' => ['ios developer', 'android developer', 'app developer', 'mobile app programmer'],
            'database administrator' => ['db admin', 'database manager', 'data administrator', 'sql administrator'],
            'network administrator' => ['network engineer', 'system administrator', 'it administrator', 'network manager'],
            'cybersecurity analyst' => ['security analyst', 'information security analyst', 'cyber security specialist'],
            'data analyst' => ['data scientist', 'business analyst', 'data engineer', 'analytics specialist'],
            'system analyst' => ['business analyst', 'systems consultant', 'it analyst', 'technical analyst'],
            'it support' => ['help desk', 'technical support', 'it technician', 'computer support'],
            'devops engineer' => ['cloud engineer', 'automation engineer', 'deployment engineer', 'infrastructure engineer'],
            'ui/ux designer' => ['user interface designer', 'user experience designer', 'interaction designer', 'web designer'],
            'qa tester' => ['quality assurance tester', 'software tester', 'test engineer', 'qa analyst'],
            
            // ENGINEERING ROLES - Comprehensive mapping
            'civil engineer' => ['structural engineer', 'construction engineer', 'site engineer', 'project engineer'],
            'mechanical engineer' => ['design engineer', 'manufacturing engineer', 'project engineer', 'mechanical designer'],
            'electrical engineer' => ['power engineer', 'electronics engineer', 'control engineer', 'electrical designer'],
            'computer engineer' => ['hardware engineer', 'embedded systems engineer', 'computer systems engineer'],
            'software engineer' => ['software developer', 'application engineer', 'systems engineer', 'software architect'],
            'industrial engineer' => ['process engineer', 'manufacturing engineer', 'operations engineer', 'efficiency engineer'],
            'chemical engineer' => ['process engineer', 'plant engineer', 'production engineer', 'chemical process engineer'],
            'environmental engineer' => ['environmental consultant', 'sustainability engineer', 'waste management engineer'],
            'biomedical engineer' => ['medical device engineer', 'clinical engineer', 'biomechanical engineer'],
            'aerospace engineer' => ['aviation engineer', 'flight engineer', 'aircraft engineer', 'space engineer'],
            'project engineer' => ['project coordinator', 'engineering project manager', 'technical project lead'],
            'design engineer' => ['product engineer', 'mechanical designer', 'engineering designer', 'technical designer'],
            
            // MEDICAL TECHNOLOGY ROLES - Comprehensive mapping
            'medical technologist' => ['clinical laboratory scientist', 'lab technologist', 'medical laboratory scientist'],
            'laboratory technician' => ['lab tech', 'clinical lab technician', 'medical lab technician', 'lab assistant'],
            'clinical laboratory scientist' => ['medical technologist', 'lab scientist', 'clinical scientist'],
            'hematology technologist' => ['blood bank technologist', 'hematology technician', 'blood specialist'],
            'microbiology technologist' => ['microbiology technician', 'microbiologist', 'infectious disease specialist'],
            'chemistry technologist' => ['clinical chemistry technician', 'biochemistry technician', 'chemistry analyst'],
            'immunology technologist' => ['immunology technician', 'serology technician', 'immunology specialist'],
            'pathology assistant' => ['pathology technician', 'histology technician', 'tissue specialist'],
            'quality control specialist' => ['qc analyst', 'quality assurance specialist', 'laboratory quality manager'],
            'laboratory supervisor' => ['lab manager', 'laboratory coordinator', 'lab director'],
            'research assistant' => ['research technician', 'laboratory researcher', 'clinical research assistant'],
            'laboratory information specialist' => ['lis specialist', 'laboratory data analyst', 'lab systems coordinator'],
            
            // NURSING ROLES - Comprehensive mapping
            'registered nurse' => ['rn', 'staff nurse', 'clinical nurse', 'bedside nurse'],
            'clinical nurse' => ['staff nurse', 'bedside nurse', 'patient care nurse', 'hospital nurse'],
            'nurse practitioner' => ['advanced practice nurse', 'np', 'primary care nurse'],
            'nurse manager' => ['nursing supervisor', 'nurse coordinator', 'nursing director'],
            'nurse educator' => ['nursing instructor', 'clinical instructor', 'nurse trainer'],
            'pediatric nurse' => ['children nurse', 'pediatric specialist', 'child health nurse'],
            'psychiatric nurse' => ['mental health nurse', 'psychiatric specialist', 'behavioral health nurse'],
            'critical care nurse' => ['icu nurse', 'intensive care nurse', 'critical care specialist'],
            'emergency nurse' => ['er nurse', 'emergency room nurse', 'trauma nurse'],
            'surgical nurse' => ['operating room nurse', 'or nurse', 'perioperative nurse'],
            'home health nurse' => ['home care nurse', 'community nurse', 'visiting nurse'],
            'nurse researcher' => ['nursing researcher', 'clinical research nurse', 'nursing scientist'],
            
            // ACCOUNTING ROLES - Comprehensive mapping
            'accountant' => ['staff accountant', 'general accountant', 'financial accountant', 'accounting specialist'],
            'bookkeeper' => ['accounting clerk', 'bookkeeping clerk', 'accounts payable clerk', 'accounts receivable clerk'],
            'financial analyst' => ['finance analyst', 'investment analyst', 'financial planning analyst'],
            'auditor' => ['internal auditor', 'external auditor', 'compliance auditor', 'financial auditor'],
            'tax specialist' => ['tax accountant', 'tax preparer', 'tax consultant', 'tax advisor'],
            'cost accountant' => ['cost analyst', 'cost controller', 'cost management specialist'],
            'budget analyst' => ['budget specialist', 'budget coordinator', 'financial planning specialist'],
            'payroll specialist' => ['payroll administrator', 'payroll coordinator', 'payroll clerk'],
            'accounts payable specialist' => ['ap specialist', 'payables clerk', 'vendor payment specialist'],
            'accounts receivable specialist' => ['ar specialist', 'receivables clerk', 'customer payment specialist'],
            'financial controller' => ['controller', 'finance manager', 'financial manager'],
            'chief financial officer' => ['cfo', 'finance director', 'financial director'],
            
            // BUSINESS ADMINISTRATION ROLES - Comprehensive mapping
            'business manager' => ['general manager', 'operations manager', 'business administrator'],
            'operations manager' => ['operations coordinator', 'operations supervisor', 'business operations manager'],
            'project manager' => ['project coordinator', 'project lead', 'project supervisor', 'program manager'],
            'administrative manager' => ['admin manager', 'office manager', 'administrative coordinator'],
            'executive assistant' => ['administrative assistant', 'executive secretary', 'personal assistant'],
            'office administrator' => ['office coordinator', 'administrative coordinator', 'office manager'],
            'business analyst' => ['business consultant', 'management analyst', 'business process analyst'],
            'management consultant' => ['business consultant', 'strategy consultant', 'organizational consultant'],
            'business development manager' => ['bd manager', 'business growth manager', 'partnership manager'],
            'strategy manager' => ['strategic planning manager', 'business strategy analyst', 'corporate strategy manager'],
            'change management specialist' => ['change consultant', 'organizational development specialist'],
            'business process analyst' => ['process improvement specialist', 'business process consultant'],
            
            // MARKETING ROLES - Comprehensive mapping
            'marketing manager' => ['marketing coordinator', 'marketing specialist', 'brand manager'],
            'digital marketing specialist' => ['online marketing specialist', 'internet marketing coordinator'],
            'social media manager' => ['social media coordinator', 'social media specialist', 'community manager'],
            'content creator' => ['content writer', 'content developer', 'content strategist', 'copywriter'],
            'brand manager' => ['brand specialist', 'brand coordinator', 'brand strategist'],
            'advertising specialist' => ['advertising coordinator', 'advertising manager', 'advertising analyst'],
            'public relations specialist' => ['pr specialist', 'pr coordinator', 'communications specialist'],
            'market research analyst' => ['market analyst', 'research analyst', 'consumer insights analyst'],
            'sales manager' => ['sales director', 'sales supervisor', 'sales coordinator'],
            'sales representative' => ['sales rep', 'account executive', 'sales consultant', 'business development rep'],
            'customer relationship manager' => ['crm manager', 'customer success manager', 'account manager'],
            'event coordinator' => ['event manager', 'event planner', 'event specialist'],
            
            // TOURISM ROLES - Comprehensive mapping
            'tour guide' => ['travel guide', 'destination guide', 'cultural guide', 'city guide'],
            'travel agent' => ['travel consultant', 'travel advisor', 'travel specialist', 'travel coordinator'],
            'hotel front desk' => ['front desk agent', 'guest services representative', 'receptionist', 'hotel clerk'],
            'event coordinator' => ['event planner', 'event manager', 'event specialist', 'conference coordinator'],
            'travel consultant' => ['travel agent', 'travel advisor', 'travel specialist', 'travel coordinator'],
            'tourism assistant' => ['tourism coordinator', 'tourism specialist', 'tourism support', 'travel assistant'],
            'customer service representative' => ['customer service agent', 'client service representative', 'customer care specialist'],
            'reservation agent' => ['booking agent', 'reservation specialist', 'reservation clerk', 'booking coordinator'],
            'destination specialist' => ['destination expert', 'destination coordinator', 'destination manager', 'destination consultant'],
            'hospitality assistant' => ['hospitality coordinator', 'hospitality specialist', 'guest services assistant'],
            'tourism marketing assistant' => ['tourism marketing coordinator', 'destination marketing specialist', 'travel marketing assistant'],
            'event planner intern' => ['event planning intern', 'conference planning intern', 'event coordination intern'],
            'convention services intern' => ['convention coordinator intern', 'meeting services intern', 'conference services intern'],
            'travel operations intern' => ['travel operations coordinator', 'tourism operations assistant', 'travel logistics intern'],
            'tourism development intern' => ['destination development intern', 'tourism planning intern', 'tourism strategy intern'],
            'travel coordinator' => ['travel organizer', 'travel planner', 'travel administrator', 'travel manager'],
            'tourism research assistant' => ['destination research assistant', 'tourism market research assistant', 'travel research intern'],
            'visitor services representative' => ['visitor information specialist', 'tourist information assistant', 'visitor center representative'],
            'travel sales intern' => ['travel sales representative', 'tourism sales assistant', 'travel booking specialist'],
            
            // PSYCHOLOGY ROLES - Comprehensive mapping
            'psychologist' => ['clinical psychologist', 'counseling psychologist', 'research psychologist'],
            'clinical psychologist' => ['psychologist', 'therapist', 'clinical therapist'],
            'counseling psychologist' => ['counselor', 'therapist', 'mental health counselor'],
            'school psychologist' => ['educational psychologist', 'student counselor', 'academic counselor'],
            'industrial psychologist' => ['organizational psychologist', 'workplace psychologist', 'hr psychologist'],
            'research psychologist' => ['psychology researcher', 'behavioral researcher', 'psychology scientist'],
            'mental health counselor' => ['counselor', 'therapist', 'mental health therapist'],
            'substance abuse counselor' => ['addiction counselor', 'recovery counselor', 'drug counselor'],
            'marriage counselor' => ['couples therapist', 'family therapist', 'relationship counselor'],
            'child psychologist' => ['pediatric psychologist', 'child therapist', 'youth counselor'],
            'forensic psychologist' => ['criminal psychologist', 'legal psychologist', 'court psychologist'],
            'health psychologist' => ['medical psychologist', 'behavioral health specialist'],
            
            // POLITICAL SCIENCE ROLES - Comprehensive mapping
            'policy analyst' => ['policy researcher', 'policy advisor', 'policy consultant'],
            'government relations specialist' => ['government affairs specialist', 'public affairs specialist'],
            'legislative assistant' => ['legislative aide', 'congressional aide', 'policy assistant'],
            'public administrator' => ['government administrator', 'public sector manager', 'civil servant'],
            'political consultant' => ['campaign consultant', 'political strategist', 'election consultant'],
            'diplomat' => ['foreign service officer', 'international relations officer', 'embassy officer'],
            'international relations specialist' => ['global affairs specialist', 'foreign affairs analyst'],
            'public policy researcher' => ['policy researcher', 'government researcher', 'public affairs researcher'],
            'advocacy specialist' => ['lobbyist', 'advocacy coordinator', 'public policy advocate'],
            'election coordinator' => ['election specialist', 'voting coordinator', 'electoral specialist'],
            'constitutional lawyer' => ['public law attorney', 'government lawyer', 'constitutional attorney'],
            'public opinion researcher' => ['pollster', 'survey researcher', 'opinion analyst'],
            
            // MATHEMATICS ROLES - Comprehensive mapping
            'mathematician' => ['applied mathematician', 'theoretical mathematician', 'research mathematician'],
            'statistician' => ['statistical analyst', 'data statistician', 'biostatistician'],
            'actuary' => ['insurance actuary', 'risk analyst', 'pension actuary'],
            'data scientist' => ['data analyst', 'machine learning engineer', 'analytics scientist'],
            'quantitative analyst' => ['quant analyst', 'financial analyst', 'risk analyst'],
            'operations research analyst' => ['operations analyst', 'optimization analyst', 'decision analyst'],
            'mathematical modeler' => ['modeling specialist', 'simulation analyst', 'mathematical analyst'],
            'cryptographer' => ['cryptographic analyst', 'security analyst', 'encryption specialist'],
            'mathematical consultant' => ['math consultant', 'analytical consultant', 'mathematical advisor'],
            'research mathematician' => ['academic mathematician', 'mathematics researcher', 'theoretical researcher'],
            'applied mathematician' => ['mathematical engineer', 'computational mathematician', 'practical mathematician'],
            'mathematical software developer' => ['computational mathematician', 'mathematical programmer'],
            
            // BIOLOGY ROLES - Comprehensive mapping
            'biologist' => ['research biologist', 'field biologist', 'laboratory biologist'],
            'microbiologist' => ['microbiology researcher', 'microbial analyst', 'infectious disease specialist'],
            'molecular biologist' => ['molecular researcher', 'genetics researcher', 'biotechnology researcher'],
            'cell biologist' => ['cellular researcher', 'cell culture specialist', 'cellular analyst'],
            'marine biologist' => ['aquatic biologist', 'oceanographer', 'marine researcher'],
            'environmental biologist' => ['ecologist', 'environmental scientist', 'conservation biologist'],
            'geneticist' => ['genetics researcher', 'genomics specialist', 'heredity researcher'],
            'botanist' => ['plant biologist', 'plant researcher', 'flora specialist'],
            'zoologist' => ['animal biologist', 'wildlife biologist', 'fauna specialist'],
            'biomedical researcher' => ['medical researcher', 'clinical researcher', 'health researcher'],
            'biotechnology specialist' => ['biotech researcher', 'biotech analyst', 'biotech consultant'],
            'laboratory technician' => ['lab tech', 'research technician', 'laboratory assistant'],
            
            // GENERAL ADMINISTRATIVE ROLES
            'assistant' => ['administrative assistant', 'executive assistant', 'personal assistant', 'office assistant'],
            'coordinator' => ['program coordinator', 'project coordinator', 'event coordinator', 'administrative coordinator'],
            'specialist' => ['subject matter specialist', 'domain specialist', 'functional specialist', 'technical specialist'],
            'consultant' => ['business consultant', 'technical consultant', 'management consultant', 'strategy consultant'],
            'intern' => ['internship', 'trainee', 'apprentice', 'student intern', 'co-op student'],
            'trainee' => ['intern', 'apprentice', 'student trainee', 'entry level trainee'],
            'entry level' => ['junior', 'assistant', 'trainee', 'beginner', 'new graduate'],
            'junior' => ['entry level', 'assistant', 'trainee', 'beginner', 'junior level'],
            'senior' => ['lead', 'senior level', 'experienced', 'senior specialist', 'senior analyst'],
            'lead' => ['senior', 'team lead', 'leadership', 'lead specialist', 'lead analyst'],
            'manager' => ['supervisor', 'director', 'coordinator', 'team leader', 'department head'],
            'director' => ['manager', 'supervisor', 'head', 'chief', 'executive'],
            
            // TECHNICAL ROLES
            'technician' => ['technical specialist', 'tech', 'technical support', 'field technician', 'repair technician'],
            'engineer' => ['engineering specialist', 'technical engineer', 'design engineer', 'systems engineer'],
            'designer' => ['design specialist', 'creative designer', 'technical designer', 'graphic designer'],
            'writer' => ['content writer', 'technical writer', 'copywriter', 'content creator', 'documentation writer'],
            'editor' => ['content editor', 'copy editor', 'proofreader', 'editorial specialist'],
            'researcher' => ['research specialist', 'research analyst', 'research assistant', 'market researcher'],
            
            // INDUSTRY-SPECIFIC ROLES
            'retail' => ['sales associate', 'cashier', 'store manager', 'retail assistant', 'customer service representative'],
            'hospitality' => ['hotel staff', 'restaurant staff', 'tourism coordinator', 'guest service representative'],
            'education' => ['teacher', 'instructor', 'educator', 'training specialist', 'educational assistant'],
            'legal' => ['paralegal', 'legal assistant', 'law clerk', 'legal secretary', 'legal researcher'],
            'real estate' => ['real estate agent', 'property manager', 'real estate assistant', 'property coordinator'],
            'insurance' => ['insurance agent', 'claims adjuster', 'insurance specialist', 'underwriter'],
            'banking' => ['bank teller', 'loan officer', 'banking assistant', 'financial services representative'],
            'manufacturing' => ['production worker', 'quality control specialist', 'manufacturing technician', 'assembly worker'],
            'construction' => ['construction worker', 'site supervisor', 'construction assistant', 'project coordinator'],
            'transportation' => ['driver', 'logistics coordinator', 'transportation manager', 'fleet coordinator'],
            'food service' => ['cook', 'chef', 'food service worker', 'restaurant staff', 'kitchen assistant'],
            'maintenance' => ['maintenance worker', 'facilities technician', 'building maintenance', 'repair technician'],
            'security' => ['security guard', 'security officer', 'patrol officer', 'safety coordinator'],
        ];
        
            foreach ($opportunityRoles as $oppRole) {
                $oppRoleLower = strtolower(trim($oppRole));
                
            foreach ($studentRoles as $studentRole) {
                $studentRoleLower = strtolower(trim($studentRole));
                
                // Exact match (highest priority)
                if ($oppRoleLower === $studentRoleLower) {
                    $fuzzyMatches += 1.0;
                    continue;
                }
                
                // Check if roles are in the same keyword group
                foreach ($roleKeywords as $keyword => $relatedRoles) {
                    if (in_array($oppRoleLower, $relatedRoles) && in_array($studentRoleLower, $relatedRoles)) {
                        $fuzzyMatches += 0.9; // Very high similarity
                        break 2; // Break out of both inner loops
                    }
                }
                
                // Check for partial matches (contains)
                if (strpos($oppRoleLower, $studentRoleLower) !== false || strpos($studentRoleLower, $oppRoleLower) !== false) {
                    $fuzzyMatches += 0.7; // High similarity
                    continue;
                }
                
                // Check for word overlap
                $oppWords = array_filter(explode(' ', $oppRoleLower), function($word) {
                    return strlen($word) > 2; // Ignore short words like 'a', 'an', 'of'
                });
                $studentWords = array_filter(explode(' ', $studentRoleLower), function($word) {
                    return strlen($word) > 2; // Ignore short words
                });
                $commonWords = array_intersect($oppWords, $studentWords);
                
                if (count($commonWords) > 0) {
                    $wordSimilarity = count($commonWords) / max(count($oppWords), count($studentWords));
                    $fuzzyMatches += 0.5 * $wordSimilarity; // Medium similarity based on word overlap
                }
                
                // Check for semantic similarity using synonyms
                $semanticMatches = $this->calculateSemanticSimilarity($oppRoleLower, $studentRoleLower);
                $fuzzyMatches += $semanticMatches;
            }
        }
        
        // Also check against position title
            if ($opportunityPosition) {
            $positionLower = strtolower($opportunityPosition);
            foreach ($studentRoles as $studentRole) {
                $studentRoleLower = strtolower(trim($studentRole));
                
                if (strpos($positionLower, $studentRoleLower) !== false) {
                    $fuzzyMatches += 0.8; // Very good match with position
                }
            }
        }
        
        return $fuzzyMatches;
    }
    
    /**
     * Calculate semantic similarity between two role strings
     */
    private function calculateSemanticSimilarity($role1, $role2): float
    {
        $synonyms = [
            // Technical synonyms
            'developer' => ['programmer', 'engineer', 'coder'],
            'programmer' => ['developer', 'engineer', 'coder'],
            'engineer' => ['developer', 'programmer', 'technician'],
            'technician' => ['engineer', 'specialist', 'tech'],
            'specialist' => ['expert', 'technician', 'professional'],
            'analyst' => ['researcher', 'evaluator', 'examiner'],
            'coordinator' => ['organizer', 'manager', 'supervisor'],
            'manager' => ['supervisor', 'director', 'coordinator'],
            'supervisor' => ['manager', 'director', 'coordinator'],
            'director' => ['manager', 'supervisor', 'head'],
            'assistant' => ['helper', 'support', 'aide'],
            'support' => ['assistant', 'help', 'service'],
            'service' => ['support', 'assistance', 'help'],
            
            // Business synonyms
            'accountant' => ['bookkeeper', 'financial analyst'],
            'bookkeeper' => ['accountant', 'clerk'],
            'clerk' => ['assistant', 'bookkeeper', 'secretary'],
            'secretary' => ['assistant', 'clerk', 'administrator'],
            'administrator' => ['manager', 'director', 'coordinator'],
            'representative' => ['agent', 'rep', 'ambassador'],
            'agent' => ['representative', 'rep', 'broker'],
            'consultant' => ['advisor', 'expert', 'specialist'],
            'advisor' => ['consultant', 'counselor', 'expert'],
            
            // Healthcare synonyms
            'nurse' => ['rn', 'registered nurse', 'nursing'],
            'doctor' => ['physician', 'medical doctor', 'md'],
            'physician' => ['doctor', 'medical doctor', 'md'],
            'therapist' => ['counselor', 'specialist', 'practitioner'],
            'counselor' => ['therapist', 'advisor', 'guide'],
            'practitioner' => ['professional', 'specialist', 'therapist'],
            'technologist' => ['technician', 'specialist', 'professional'],
            
            // General synonyms
            'worker' => ['employee', 'staff', 'personnel'],
            'employee' => ['worker', 'staff', 'personnel'],
            'staff' => ['employee', 'worker', 'personnel'],
            'personnel' => ['staff', 'employee', 'worker'],
            'professional' => ['specialist', 'expert', 'practitioner'],
            'expert' => ['specialist', 'professional', 'authority'],
            'intern' => ['trainee', 'apprentice', 'student'],
            'trainee' => ['intern', 'apprentice', 'student'],
            'apprentice' => ['trainee', 'intern', 'student'],
            'student' => ['trainee', 'intern', 'apprentice'],
        ];
        
        $similarity = 0;
        
        foreach ($synonyms as $word => $synonymList) {
            if (strpos($role1, $word) !== false && strpos($role2, $word) !== false) {
                $similarity += 0.3; // Direct word match
            }
            
            foreach ($synonymList as $synonym) {
                if ((strpos($role1, $word) !== false && strpos($role2, $synonym) !== false) ||
                    (strpos($role1, $synonym) !== false && strpos($role2, $word) !== false)) {
                    $similarity += 0.2; // Synonym match
                }
            }
        }
        
        return min($similarity, 0.3); // Cap at 0.3 to avoid over-scoring
    }
    
    /**
     * Calculate location matches with fuzzy matching and normalization
     */
    private function calculateLocationMatches($studentPreferredLocations, $opportunityPreferredLocations, $opportunityLocation): float
    {
        $locationMatches = 0;
        
        // Location normalization mapping
        $locationMapping = [
            // Major cities and their variations
            'manila' => ['metro manila', 'ncr', 'national capital region', 'manila city', 'city of manila'],
            'metro manila' => ['manila', 'ncr', 'national capital region', 'quezon city', 'makati', 'taguig', 'pasig', 'mandaluyong', 'san juan', 'marikina', 'pasay', 'paranaque', 'las pinas', 'muntinlupa', 'caloocan', 'malabon', 'navotas', 'valenzuela'],
            'ncr' => ['metro manila', 'national capital region', 'manila', 'quezon city', 'makati'],
            'quezon city' => ['qc', 'quezon city', 'metro manila', 'ncr'],
            'makati' => ['makati city', 'metro manila', 'ncr'],
            'taguig' => ['taguig city', 'metro manila', 'ncr'],
            'pasig' => ['pasig city', 'metro manila', 'ncr'],
            'mandaluyong' => ['mandaluyong city', 'metro manila', 'ncr'],
            'san juan' => ['san juan city', 'metro manila', 'ncr'],
            'marikina' => ['marikina city', 'metro manila', 'ncr'],
            'pasay' => ['pasay city', 'metro manila', 'ncr'],
            'paranaque' => ['paranaque city', 'metro manila', 'ncr'],
            'las pinas' => ['las pinas city', 'metro manila', 'ncr'],
            'muntinlupa' => ['muntinlupa city', 'metro manila', 'ncr'],
            'caloocan' => ['caloocan city', 'metro manila', 'ncr'],
            'malabon' => ['malabon city', 'metro manila', 'ncr'],
            'navotas' => ['navotas city', 'metro manila', 'ncr'],
            'valenzuela' => ['valenzuela city', 'metro manila', 'ncr'],
            
            // Luzon provinces and cities
            'laguna' => ['laguna province', 'calamba', 'san pedro', 'biñan', 'santa rosa', 'los baños'],
            'calamba' => ['calamba city', 'laguna'],
            'san pedro' => ['san pedro city', 'laguna'],
            'biñan' => ['biñan city', 'laguna'],
            'santa rosa' => ['santa rosa city', 'laguna'],
            'los baños' => ['los baños city', 'laguna'],
            'cavite' => ['cavite province', 'bacoor', 'imus', 'dasmariñas', 'tagaytay', 'general trias'],
            'bacoor' => ['bacoor city', 'cavite'],
            'imus' => ['imus city', 'cavite'],
            'dasmariñas' => ['dasmariñas city', 'cavite'],
            'tagaytay' => ['tagaytay city', 'cavite'],
            'general trias' => ['general trias city', 'cavite'],
            'batangas' => ['batangas province', 'batangas city', 'lipa', 'tanauan', 'calaca'],
            'lipa' => ['lipa city', 'batangas'],
            'tanauan' => ['tanauan city', 'batangas'],
            'calaca' => ['calaca city', 'batangas'],
            'rizal' => ['rizal province', 'antipolo', 'cainta', 'taytay', 'angono'],
            'antipolo' => ['antipolo city', 'rizal'],
            'cainta' => ['cainta city', 'rizal'],
            'taytay' => ['taytay city', 'rizal'],
            'angono' => ['angono city', 'rizal'],
            'bulacan' => ['bulacan province', 'malolos', 'san jose del monte', 'meycauayan'],
            'malolos' => ['malolos city', 'bulacan'],
            'san jose del monte' => ['san jose del monte city', 'bulacan'],
            'meycauayan' => ['meycauayan city', 'bulacan'],
            'pampanga' => ['pampanga province', 'san fernando', 'angeles', 'mabalacat'],
            'san fernando' => ['san fernando city', 'pampanga'],
            'angeles' => ['angeles city', 'pampanga'],
            'mabalacat' => ['mabalacat city', 'pampanga'],
            'tarlac' => ['tarlac province', 'tarlac city'],
            'nueva ecija' => ['nueva ecija province', 'cabanatuan', 'san jose'],
            'cabanatuan' => ['cabanatuan city', 'nueva ecija'],
            'san jose' => ['san jose city', 'nueva ecija'],
            'aurora' => ['aurora province', 'baler'],
            'baler' => ['baler city', 'aurora'],
            'bataan' => ['bataan province', 'balanga', 'mariveles'],
            'balanga' => ['balanga city', 'bataan'],
            'mariveles' => ['mariveles city', 'bataan'],
            'zambales' => ['zambales province', 'olongapo', 'subic'],
            'olongapo' => ['olongapo city', 'zambales'],
            'subic' => ['subic city', 'zambales'],
            
            // Visayas regions
            'cebu' => ['cebu province', 'cebu city', 'lapu-lapu', 'mandaue', 'talisay'],
            'cebu city' => ['cebu', 'cebu province'],
            'lapu-lapu' => ['lapu-lapu city', 'cebu'],
            'mandaue' => ['mandaue city', 'cebu'],
            'talisay' => ['talisay city', 'cebu'],
            'bohol' => ['bohol province', 'tagbilaran'],
            'tagbilaran' => ['tagbilaran city', 'bohol'],
            'negros occidental' => ['negros occidental province', 'bacolod', 'san carlos'],
            'bacolod' => ['bacolod city', 'negros occidental'],
            'san carlos' => ['san carlos city', 'negros occidental'],
            'negros oriental' => ['negros oriental province', 'dumaguete'],
            'dumaguete' => ['dumaguete city', 'negros oriental'],
            'iloilo' => ['iloilo province', 'iloilo city', 'passi'],
            'iloilo city' => ['iloilo', 'iloilo province'],
            'passi' => ['passi city', 'iloilo'],
            'capiz' => ['capiz province', 'roxas'],
            'roxas' => ['roxas city', 'capiz'],
            'aklan' => ['aklan province', 'kalibo'],
            'kalibo' => ['kalibo city', 'aklan'],
            'antique' => ['antique province', 'san jose'],
            'san jose' => ['san jose city', 'antique'],
            'guimaras' => ['guimaras province', 'jordan'],
            'jordan' => ['jordan city', 'guimaras'],
            'siquijor' => ['siquijor province', 'siquijor'],
            'siquijor' => ['siquijor city', 'siquijor'],
            
            // Mindanao regions
            'davao' => ['davao city', 'davao del sur', 'davao del norte', 'davao oriental', 'davao occidental'],
            'davao city' => ['davao', 'davao del sur'],
            'davao del sur' => ['davao city', 'davao'],
            'davao del norte' => ['tagum', 'davao'],
            'tagum' => ['tagum city', 'davao del norte'],
            'davao oriental' => ['mati', 'davao'],
            'mati' => ['mati city', 'davao oriental'],
            'davao occidental' => ['malita', 'davao'],
            'malita' => ['malita city', 'davao occidental'],
            'cagayan de oro' => ['cdo', 'misamis oriental'],
            'cdo' => ['cagayan de oro', 'misamis oriental'],
            'misamis oriental' => ['cagayan de oro', 'cdo'],
            'misamis occidental' => ['ozamiz', 'tangub'],
            'ozamiz' => ['ozamiz city', 'misamis occidental'],
            'tangub' => ['tangub city', 'misamis occidental'],
            'bukidnon' => ['bukidnon province', 'malaybalay', 'valencia'],
            'malaybalay' => ['malaybalay city', 'bukidnon'],
            'valencia' => ['valencia city', 'bukidnon'],
            'camiguin' => ['camiguin province', 'mambajao'],
            'mambajao' => ['mambajao city', 'camiguin'],
            'lanao del norte' => ['iligan', 'tubod'],
            'iligan' => ['iligan city', 'lanao del norte'],
            'tubod' => ['tubod city', 'lanao del norte'],
            'lanao del sur' => ['marawi', 'malabang'],
            'marawi' => ['marawi city', 'lanao del sur'],
            'malabang' => ['malabang city', 'lanao del sur'],
            'cotabato' => ['cotabato city', 'north cotabato', 'south cotabato'],
            'cotabato city' => ['cotabato', 'maguindanao'],
            'north cotabato' => ['kidapawan', 'cotabato'],
            'kidapawan' => ['kidapawan city', 'north cotabato'],
            'south cotabato' => ['koronadal', 'general santos'],
            'koronadal' => ['koronadal city', 'south cotabato'],
            'general santos' => ['gensan', 'south cotabato'],
            'gensan' => ['general santos', 'south cotabato'],
            'sultan kudarat' => ['sultan kudarat province', 'isulan'],
            'isulan' => ['isulan city', 'sultan kudarat'],
            'sarangani' => ['sarangani province', 'alabel'],
            'alabel' => ['alabel city', 'sarangani'],
            'maguindanao' => ['maguindanao province', 'cotabato city'],
            'sulu' => ['sulu province', 'jolo'],
            'jolo' => ['jolo city', 'sulu'],
            'tawi-tawi' => ['tawi-tawi province', 'bongao'],
            'bongao' => ['bongao city', 'tawi-tawi'],
            'basilan' => ['basilan province', 'isabela'],
            'isabela' => ['isabela city', 'basilan'],
            'zamboanga del norte' => ['dipolog', 'zamboanga del norte province'],
            'dipolog' => ['dipolog city', 'zamboanga del norte'],
            'zamboanga del sur' => ['pagadian', 'zamboanga del sur province'],
            'pagadian' => ['pagadian city', 'zamboanga del sur'],
            'zamboanga sibugay' => ['ipil', 'zamboanga sibugay province'],
            'ipil' => ['ipil city', 'zamboanga sibugay'],
            'zamboanga city' => ['zamboanga', 'zamboanga del sur'],
            'zamboanga' => ['zamboanga city', 'zamboanga del sur'],
            'agusan del norte' => ['butuan', 'agusan del norte province'],
            'butuan' => ['butuan city', 'agusan del norte'],
            'agusan del sur' => ['prosperidad', 'agusan del sur province'],
            'prosperidad' => ['prosperidad city', 'agusan del sur'],
            'surigao del norte' => ['surigao', 'surigao del norte province'],
            'surigao' => ['surigao city', 'surigao del norte'],
            'surigao del sur' => ['tandag', 'surigao del sur province'],
            'tandag' => ['tandag city', 'surigao del sur'],
            'dinagat islands' => ['dinagat islands province', 'san jose'],
            'san jose' => ['san jose city', 'dinagat islands'],
        ];
        
        // Normalize location names
        $normalizeLocation = function($location) use ($locationMapping) {
            $location = strtolower(trim($location));
            
            // Remove common suffixes
            $location = preg_replace('/\b(city|municipality|mun|province|prov)\b/', '', $location);
            $location = trim($location);
            
            // Check mapping
            foreach ($locationMapping as $key => $variations) {
                if ($location === $key || in_array($location, $variations)) {
                    return $key; // Return the canonical name
                }
            }
            
            return $location;
        };
        
        // Check preferred locations array
        if ($opportunityPreferredLocations->isNotEmpty()) {
            foreach ($studentPreferredLocations as $studentLocation) {
                $normalizedStudentLocation = $normalizeLocation($studentLocation);
                
                foreach ($opportunityPreferredLocations as $oppLocation) {
                    $normalizedOppLocation = $normalizeLocation($oppLocation);
                    
                    // Exact match
                    if ($normalizedStudentLocation === $normalizedOppLocation) {
                        $locationMatches += 1.0;
                        continue 2; // Break out of both inner loops
                    }
                    
                    // Check if locations are in the same group
                    foreach ($locationMapping as $canonical => $variations) {
                        if (in_array($normalizedStudentLocation, $variations) && 
                            in_array($normalizedOppLocation, $variations)) {
                            $locationMatches += 0.9; // Very high similarity
                            continue 3; // Break out of all loops
                        }
                    }
                    
                    // Partial match
                    if (strpos($normalizedStudentLocation, $normalizedOppLocation) !== false || 
                        strpos($normalizedOppLocation, $normalizedStudentLocation) !== false) {
                        $locationMatches += 0.7; // High similarity
                        continue 2; // Break out of both inner loops
                    }
                }
            }
        }
        
        // Check main location field if no matches found
        if ($locationMatches === 0 && $opportunityLocation) {
            foreach ($studentPreferredLocations as $studentLocation) {
                $normalizedStudentLocation = $normalizeLocation($studentLocation);
                $normalizedOppLocation = $normalizeLocation($opportunityLocation);
                
                // Exact match
                if ($normalizedStudentLocation === $normalizedOppLocation) {
                    $locationMatches += 1.0;
                    break;
                }
                
                // Check if locations are in the same group
                foreach ($locationMapping as $canonical => $variations) {
                    if (in_array($normalizedStudentLocation, $variations) && 
                        in_array($normalizedOppLocation, $variations)) {
                        $locationMatches += 0.9; // Very high similarity
                        break 2; // Break out of both loops
                    }
                }
                
                // Partial match
                if (strpos($normalizedStudentLocation, $normalizedOppLocation) !== false || 
                    strpos($normalizedOppLocation, $normalizedStudentLocation) !== false) {
                    $locationMatches += 0.7; // High similarity
                    break;
                }
            }
        }
        
        return $locationMatches;
    }
    
    /**
     * Calculate skills match between student skills and opportunity requirements
     */
    private function calculateSkillsMatch($opportunity, $studentTechnicalSkills, $studentSoftSkills): int
    {
        $skillsScore = 0;
        $maxSkillsScore = 15; // 15% of total score
        
        // Get opportunity skills/requirements
        $opportunitySkills = collect();
        $opportunityRequirements = collect();
        
        if ($opportunity->required_skills) {
            if (is_string($opportunity->required_skills)) {
                $skills = json_decode($opportunity->required_skills, true);
                $opportunitySkills = collect($skills ?? []);
            } else {
                $opportunitySkills = collect($opportunity->required_skills);
            }
        }
        
        if ($opportunity->requirements) {
            if (is_string($opportunity->requirements)) {
                $requirements = json_decode($opportunity->requirements, true);
                $opportunityRequirements = collect($requirements ?? []);
            } else {
                $opportunityRequirements = collect($opportunity->requirements);
            }
        }
        
        // Technical skills matching (10 points)
        $technicalMatches = 0;
        if ($studentTechnicalSkills->isNotEmpty() && $opportunitySkills->isNotEmpty()) {
            $technicalMatches = $this->calculateSkillMatches($studentTechnicalSkills, $opportunitySkills);
        }
        $skillsScore += min(10, $technicalMatches * 2); // Max 10 points
        
        // Soft skills matching (5 points)
        $softMatches = 0;
        if ($studentSoftSkills->isNotEmpty() && $opportunityRequirements->isNotEmpty()) {
            $softMatches = $this->calculateSkillMatches($studentSoftSkills, $opportunityRequirements);
        }
        $skillsScore += min(5, $softMatches * 1); // Max 5 points
        
        return (int) round($skillsScore);
    }
    
    /**
     * Calculate skill matches between student and opportunity skills
     */
    private function calculateSkillMatches($studentSkills, $opportunitySkills): float
    {
        $matches = 0;
        
        foreach ($studentSkills as $studentSkill) {
            $studentSkillLower = strtolower(trim($studentSkill));
            
            foreach ($opportunitySkills as $oppSkill) {
                $oppSkillLower = strtolower(trim($oppSkill));
                
                // Exact match
                if ($studentSkillLower === $oppSkillLower) {
                    $matches += 1.0;
                    continue;
                }
                
                // Partial match
                if (strpos($studentSkillLower, $oppSkillLower) !== false || 
                    strpos($oppSkillLower, $studentSkillLower) !== false) {
                    $matches += 0.7;
                    continue;
                }
                
                // Word overlap
                $studentWords = array_filter(explode(' ', $studentSkillLower), function($word) {
                    return strlen($word) > 2;
                });
                $oppWords = array_filter(explode(' ', $oppSkillLower), function($word) {
                    return strlen($word) > 2;
                });
                $commonWords = array_intersect($studentWords, $oppWords);
                
                if (count($commonWords) > 0) {
                    $wordSimilarity = count($commonWords) / max(count($studentWords), count($oppWords));
                    $matches += 0.5 * $wordSimilarity;
                }
            }
        }
        
        return $matches;
    }
    
    /**
     * Check if student program and opportunity strand are program-specific matches within the same department
     */
    private function isProgramSpecificMatch($studentProgram, $opportunityStrand): bool
    {
        // Define program-specific matching groups within departments
        $programGroups = [
            // SACE Department Programs
            'architecture' => ['architecture', 'sace'],
            'it' => ['it', 'sace'],
            'civil_engineering' => ['civil_engineering', 'sace'],
            
            // SABM Department Programs
            'accounting' => ['accounting', 'sabm'],
            'financial_management' => ['financial_management', 'sabm'],
            'marketing' => ['marketing', 'sabm'],
            'tourism' => ['tourism', 'sabm'],
            
            // SAHS Department Programs
            'nursing' => ['nursing', 'sahs'],
            'medtech' => ['medtech', 'sahs'],
            'psychology' => ['psychology', 'sahs'],
            
        ];
        
        // Check if the opportunity strand matches any program in the student's program group
        if (isset($programGroups[$studentProgram])) {
            return in_array($opportunityStrand, $programGroups[$studentProgram]);
        }
        
        return false;
    }

    private function getRelatedDepartments($department): array
    {
        $related = [
            'sahs' => ['health', 'medical', 'nursing', 'pharmacy', 'sahs'],
            'sace' => ['engineering', 'technology', 'computer', 'electronics', 'sace', 'it', 'information technology'],
            'sabm' => ['business', 'management', 'accounting', 'marketing', 'sabm', 'finance', 'economics'],
            'socs' => ['social', 'psychology', 'education', 'liberal', 'socs'],
            'cas' => ['arts', 'sciences', 'humanities', 'general', 'cas']
        ];

        $deptLower = strtolower($department);
        return $related[$deptLower] ?? [];
    }

    /**
     * Check if a student's program belongs to the same department as the opportunity
     */
    private function checkProgramDepartmentMatch($mappedStudentProgram, $opportunityStrand, $mappedStudentDept): bool
    {
        if (!$mappedStudentProgram || !$opportunityStrand || !$mappedStudentDept) {
            return false;
        }

        // Map programs to their departments
        $programDepartments = [
            // SAHS programs
            'nursing' => 'sahs',
            'medtech' => 'sahs',
            'psychology' => 'sahs',
            'medical technology' => 'sahs',
            
            // SACE programs
            'architecture' => 'sace',
            'it' => 'sace',
            'civil_engineering' => 'sace',
            
            // SABM programs
            'accounting' => 'sabm',
            'financial_management' => 'sabm',
            'marketing' => 'sabm',
            'tourism' => 'sabm',
        ];
        
        // Get the department for the student's program
        $programDept = $programDepartments[strtolower($mappedStudentProgram)] ?? null;
        
        // If the program's department matches the opportunity strand, or
        // if the opportunity strand is in the same department
        if ($programDept && ($opportunityStrand === $programDept || $opportunityStrand === $mappedStudentDept)) {
            return true;
        }
        
        return false;
    }

    private function getDepartmentToStrandMapping(): array
    {
        return [
            // SACE (Science, Technology, Engineering, Mathematics) - Specific Programs
            'stem' => 'sace',
            'science, technology, engineering, and mathematics' => 'sace',
            'science technology engineering mathematics' => 'sace',
            
            // Architecture Programs
            'architecture' => 'architecture',
            'architectural engineering' => 'architecture',
            'architectural design' => 'architecture',
            'architectural technology' => 'architecture',
            'landscape architecture' => 'architecture',
            'interior architecture' => 'architecture',
            'urban planning' => 'architecture',
            'urban design' => 'architecture',
            
            // Information Technology Programs
            'information technology' => 'it',
            'it' => 'it',
            'computer science' => 'it',
            'cs' => 'it',
            'computer programming' => 'it',
            'software development' => 'it',
            'web development' => 'it',
            'mobile development' => 'it',
            'game development' => 'it',
            'cybersecurity' => 'it',
            'information systems' => 'it',
            'computer information systems' => 'it',
            
            // Civil Engineering Programs
            'civil engineering' => 'civil_engineering',
            'civil engineer' => 'civil_engineering',
            'structural engineering' => 'civil_engineering',
            'construction engineering' => 'civil_engineering',
            'highway engineering' => 'civil_engineering',
            'water resources engineering' => 'civil_engineering',
            'geotechnical engineering' => 'civil_engineering',
            'transportation engineering' => 'civil_engineering',
            'bridge engineering' => 'civil_engineering',
            'foundation engineering' => 'civil_engineering',
            
            
            // SABM (Accountancy, Business, Management) - Specific Programs
            'abm' => 'sabm',
            'accountancy, business and management' => 'sabm',
            'accountancy business management' => 'sabm',
            
            // Accounting Programs
            'accounting' => 'accounting',
            'accountancy' => 'accounting',
            'financial accounting' => 'accounting',
            'management accounting' => 'accounting',
            'auditing' => 'accounting',
            'taxation' => 'accounting',
            
            // Financial Management Programs
            'financial management' => 'financial_management',
            'finance' => 'financial_management',
            'banking' => 'financial_management',
            'investment management' => 'financial_management',
            'financial planning' => 'financial_management',
            'corporate finance' => 'financial_management',
            
            // Marketing Programs
            'marketing' => 'marketing',
            'marketing management' => 'marketing',
            'digital marketing' => 'marketing',
            'advertising' => 'marketing',
            'brand management' => 'marketing',
            'sales management' => 'marketing',
            
            // Tourism Programs
            'tourism' => 'tourism',
            'tourism management' => 'tourism',
            'hospitality management' => 'tourism',
            'hotel management' => 'tourism',
            'restaurant management' => 'tourism',
            'event management' => 'tourism',
            'travel management' => 'tourism',
            'hospitality' => 'tourism',
            'travel' => 'tourism',
            'hospitality services' => 'tourism',
            
            // SAHS (Allied Health Sciences) - Specific Programs
            'humss' => 'sahs',
            'humanities and social sciences' => 'sahs',
            'humanities social sciences' => 'sahs',
            
            // Nursing Programs
            'nursing' => 'nursing',
            'registered nursing' => 'nursing',
            'nursing science' => 'nursing',
            'pediatric nursing' => 'nursing',
            'psychiatric nursing' => 'nursing',
            'critical care nursing' => 'nursing',
            
            // Medical Technology Programs
            'medical technology' => 'medtech',
            'medtech' => 'medtech',
            'medical laboratory science' => 'medtech',
            'clinical laboratory science' => 'medtech',
            'laboratory medicine' => 'medtech',
            'clinical chemistry' => 'medtech',
            'hematology' => 'medtech',
            'microbiology' => 'medtech',
            'immunology' => 'medtech',
            
            
            // Psychology Programs
            'psychology' => 'psychology',
            'clinical psychology' => 'psychology',
            'counseling psychology' => 'psychology',
            'developmental psychology' => 'psychology',
            'educational psychology' => 'psychology',
            
            
            
            
            // Direct mappings (case insensitive)
            'sace' => 'sace',
            'sabm' => 'sabm',
            'sahs' => 'sahs',
        ];
    }
}