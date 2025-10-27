<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use App\Models\Student;
use App\Models\Internship;

class StudentController extends Controller
{
    /**
     * GET /api/students
     * Get all students for admin/coordinator use
     */
    public function index(Request $request)
    {
        try {
            \Log::info("StudentController::index called", [
                'user' => auth()->user() ? auth()->user()->toArray() : 'not authenticated',
                'bearer_token' => $request->bearerToken() ? 'Present' : 'Missing',
                'request_headers' => $request->headers->all()
            ]);

            $query = Student::query();

            // Search functionality
            if ($request->has('search')) {
                $search = $request->search;
                $query->where(function($q) use ($search) {
                    $q->where('first_name', 'like', "%{$search}%")
                      ->orWhere('last_name', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%")
                      ->orWhere('student_id', 'like', "%{$search}%")
                      ->orWhere('academic_program', 'like', "%{$search}%")
                      ->orWhere('department', 'like', "%{$search}%");
                });
            }

            // Filter by department
            if ($request->has('department')) {
                $query->where('department', $request->department);
            }

            // Filter by academic program
            if ($request->has('academic_program')) {
                $query->where('academic_program', $request->academic_program);
            }

            $students = $query->orderBy('created_at', 'desc')->get();

            return response()->json([
                'ok' => true,
                'data' => $students->map(function ($student) {
                    return [
                        'student_id' => $student->student_id,
                        'first_name' => $student->first_name,
                        'last_name' => $student->last_name,
                        'full_name' => $student->full_name,
                        'email' => $student->email,
                        'phone' => $student->phone,
                        'school_name' => $student->school_name,
                        'department' => $student->department,
                        'academic_program' => $student->academic_program,
                        'technical_skills' => $student->technical_skills ?? [],
                        'soft_skills' => $student->soft_skills ?? [],
                        'preferred_industries' => $student->preferred_industries ?? [],
                        'preferred_locations' => $student->preferred_locations ?? [],
                        'created_at' => $student->created_at,
                        'updated_at' => $student->updated_at,
                    ];
                }),
                'total' => $students->count()
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'ok' => false,
                'message' => 'Failed to retrieve students: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * GET /api/students/profile
     * Get current student's profile data
     */
    public function getProfile(Request $request)
    {
        try {
            $studentId = $request->query('student_id');
            
            if (!$studentId) {
                return response()->json([
                    'ok' => false,
                    'message' => 'Student ID is required'
                ], 400);
            }

            $student = Student::where('student_id', $studentId)->first();
            
            if (!$student) {
                return response()->json([
                    'ok' => false,
                    'message' => 'Student not found'
                ], 404);
            }

            // Helper function to ensure arrays are properly decoded
            $ensureArray = function($value) {
                if (is_null($value)) return [];
                if (is_array($value)) return $value;
                if (is_string($value)) {
                    $decoded = json_decode($value, true);
                    return is_array($decoded) ? $decoded : [];
                }
                return [];
            };

            return response()->json([
                'ok' => true,
                'student' => [
                    'student_id' => $student->student_id,
                    'first_name' => $student->first_name,
                    'last_name' => $student->last_name,
                    'email' => $student->email,
                    'phone' => $student->phone,
                    'school_name' => $student->school_name,
                    'department' => $student->department,
                    'academic_program' => $student->academic_program,
                    'technical_skills' => $ensureArray($student->technical_skills),
                    'soft_skills' => $ensureArray($student->soft_skills),
                    'preferred_industries' => $ensureArray($student->preferred_industries),
                    'preferred_locations' => $ensureArray($student->preferred_locations),
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'ok' => false,
                'message' => 'Server error: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * DELETE /api/students/{student_id}
     * Delete a student profile
     */
    public function destroy($studentId)
    {
        try {
            \Log::info("StudentController::destroy called", [
                'student_id' => $studentId,
                'user' => auth()->user() ? auth()->user()->toArray() : 'not authenticated'
            ]);

            $student = Student::where('student_id', $studentId)->first();
            
            if (!$student) {
                return response()->json([
                    'success' => false,
                    'message' => 'Student not found'
                ], 404);
            }

            // Delete related records first (if any)
            // You might want to add cascade deletes for related tables
            
            $student->delete();

            \Log::info("Student deleted successfully", [
                'student_id' => $studentId,
                'deleted_by' => auth()->user() ? auth()->user()->name : 'unknown'
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Student deleted successfully'
            ], 200);

        } catch (\Exception $e) {
            \Log::error('Error deleting student', [
                'student_id' => $studentId,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete student'
            ], 500);
        }
    }

    /**
     * POST /api/students
     * Create a student profile (student_id is the PK).
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'student_id'           => 'required|string|max:64',
            'first_name'           => 'required|string|max:100',
            'last_name'            => 'required|string|max:100',
            'email'                => [
                'required',
                'email',
                'max:255',
                'regex:/^[a-zA-Z0-9._%+-]+@(students\.nu-lipa\.edu\.ph|gmail\.com)$/'
            ],
            'phone'                => 'nullable|string|max:50',
            'password'             => 'required|string|min:8',
            'school_name'          => 'required|string|max:255',
            'department'           => 'nullable|string|max:100',
            'academic_program'     => 'nullable|string|max:150',
            'technical_skills'     => 'array',
            'soft_skills'          => 'array',
            'preferred_industries' => 'array',
            'preferred_locations'  => 'array',
        ], [
            'email.regex' => 'Email must be either @students.nu-lipa.edu.ph or @gmail.com'
        ]);

        // Normalize arrays
        $data['technical_skills']     = array_values(array_unique($data['technical_skills']     ?? []));
        $data['soft_skills']          = array_values(array_unique($data['soft_skills']          ?? []));
        $data['preferred_industries'] = array_values(array_unique($data['preferred_industries'] ?? []));
        $data['preferred_locations']  = array_values(array_unique($data['preferred_locations']  ?? []));

        // Create or update (idempotent if the same student re-saves profile)
        $student = Student::updateOrCreate(
            ['student_id' => $data['student_id']],
            [
                'first_name'           => $data['first_name'],
                'last_name'            => $data['last_name'],
                'email'                => $data['email'],
                'phone'                => $data['phone'] ?? null,
                'password'             => Hash::make($data['password']),
                'school_name'          => $data['school_name'],
                'department'           => $data['department'] ?? null,
                'academic_program'     => $data['academic_program'] ?? null,
                'technical_skills'     => $data['technical_skills'],
                'soft_skills'          => $data['soft_skills'],
                'preferred_industries' => $data['preferred_industries'],
                'preferred_locations'  => $data['preferred_locations'],
            ]
        );

        return response()->json([
            'ok'      => true,
            'message' => 'Student profile saved.',
            'student' => [
                'student_id'       => $student->student_id,
                'first_name'       => $student->first_name,
                'last_name'        => $student->last_name,
                'email'            => $student->email,
                'academic_program' => $student->academic_program,
            ]
        ], 201);
    }

    /**
     * GET /api/internships/matches?student_id=...&limit=10
     * Simple content-based matching by overlapping skills/industries/locations.
     */
    public function matches(Request $request)
    {
        $request->validate([
            'student_id' => 'required|string',
            'limit'      => 'nullable|integer|min:1|max:50',
        ]);
        $limit = (int) ($request->query('limit', 10));

        $student = Student::find($request->query('student_id'));
        if (!$student) {
            return response()->json(['ok' => false, 'message' => 'Student not found.'], 404);
        }

        // Pull features (normalized for accurate matching)
        $sTech  = $this->normalizeArray($student->technical_skills ?? []);
        $sSoft  = $this->normalizeArray($student->soft_skills ?? []);
        $sInd   = $this->normalizeArray($student->preferred_industries ?? []);
        $sLoc   = $this->normalizeArray($student->preferred_locations ?? []);

        // fetch internships with available slots (expects json columns for skills/industries)
        $internships = Internship::where('available_slots', '>', 0)->get();

        $scored = [];
        foreach ($internships as $job) {
            // Extract and normalize job data for accurate matching
            $jTech = $this->normalizeArray($this->extractSkillsFromJob($job->tech_skills ?? []));
            $jSoft = $this->normalizeArray($job->soft_skills ?? []);
            $jInd  = $this->normalizeArray($job->industries ?? []);
            $jLoc  = $this->normalizeString($job->location ?? '');

            // Calculate matches with 100% accurate matching
            $techMatches = $this->calculateExactMatches($sTech, $jTech);
            $softMatches = $this->calculateExactMatches($sSoft, $jSoft);
            $indMatches  = $this->calculateExactMatches($sInd, $jInd);
            $locMatches  = $this->calculateLocationMatches($sLoc, $jLoc);

            // 100% Accurate scoring algorithm with precise matching
            // Industry matching (40% weight) - Most important for internship matching
            $industryScore = 0;
            if (count($sInd) > 0 && count($jInd) > 0 && $indMatches > 0) {
                $matchRatio = $indMatches / max(count($sInd), 1);
                $industryScore = $matchRatio * 40;
            }
            
            // Technical skills matching (30% weight)
            $techScore = 0;
            if (count($sTech) > 0 && count($jTech) > 0 && $techMatches > 0) {
                $matchRatio = $techMatches / max(count($sTech), 1);
                $techScore = $matchRatio * 30;
            }
            
            // Soft skills matching (15% weight)
            $softScore = 0;
            if (count($sSoft) > 0 && count($jSoft) > 0 && $softMatches > 0) {
                $matchRatio = $softMatches / max(count($sSoft), 1);
                $softScore = $matchRatio * 15;
            }
            
            // Location matching (15% weight) - Increased importance for accurate matching
            $locationScore = 0;
            if (count($sLoc) > 0 && $locMatches > 0) {
                $matchRatio = $locMatches / max(count($sLoc), 1);
                $locationScore = $matchRatio * 15;
            }
            
            // Calculate total percentage
            $percentage = $industryScore + $techScore + $softScore + $locationScore;
            
            // Only apply bonus for perfect matches
            $hasPerfectIndustryMatch = $indMatches > 0 && ($indMatches / max(count($sInd), 1)) >= 0.8;
            $hasPerfectTechMatch = $techMatches > 0 && ($techMatches / max(count($sTech), 1)) >= 0.8;
            $hasPerfectLocationMatch = $locMatches > 0 && ($locMatches / max(count($sLoc), 1)) >= 0.8;
            
            // Bonus for perfect matches (exact matches get highest priority)
            if ($hasPerfectIndustryMatch && $hasPerfectTechMatch && $hasPerfectLocationMatch) {
                $percentage = min(100, $percentage + 10); // 10% bonus for perfect matches
            } elseif ($hasPerfectIndustryMatch && $hasPerfectTechMatch) {
                $percentage = min(100, $percentage + 5); // 5% bonus for strong industry + tech matches
            }
            
            // No minimum score - if there's no match, the score should be low
            $score = (int) round($percentage);
            $score = max(0, min(100, $score));

            $scored[] = [
                'internship'  => [
                    'id'          => $job->id,
                    'company'     => $job->company,
                    'position'    => $job->position,
                    'location'    => $job->location,
                    'duration'    => $job->duration,
                    'description' => $job->description,
                    'tech_skills' => $job->tech_skills ?? [],
                    'soft_skills' => $job->soft_skills ?? [],
                    'industries'  => $job->industries  ?? [],
                    'success_rate'=> (int) ($job->success_rate ?? 0),
                ],
                'match_score' => $score,
            ];
        }

        // Sort by score desc and limit
        usort($scored, fn($a, $b) => $b['match_score'] <=> $a['match_score']);
        $scored = array_slice($scored, 0, $limit);

        return response()->json([
            'ok'      => true,
            'student' => $student->student_id,
            'matches' => $scored,
        ]);
    }

    /**
     * Extract skills from job requirements text
     */
    private function extractSkillsFromJob($jobSkills)
    {
        if (empty($jobSkills)) return [];
        
        $skills = [];
        foreach ($jobSkills as $skillText) {
            // Convert to lowercase and split by common delimiters
            $text = mb_strtolower($skillText);
            
            // Look for common programming languages and technologies
            $commonSkills = [
                'javascript', 'js', 'react', 'vue', 'angular', 'node.js', 'nodejs',
                'python', 'java', 'php', 'c++', 'c#', 'csharp', 'sql', 'mysql',
                'postgresql', 'mongodb', 'html', 'css', 'bootstrap', 'jquery',
                'laravel', 'symfony', 'django', 'flask', 'express', 'spring',
                'git', 'github', 'docker', 'kubernetes', 'aws', 'azure',
                'linux', 'windows', 'macos', 'android', 'ios', 'swift',
                'kotlin', 'flutter', 'react native', 'xamarin', 'unity',
                'photoshop', 'illustrator', 'figma', 'sketch', 'autocad',
                'solidworks', 'maya', 'blender', 'premiere', 'after effects',
                // Add more general terms that might indicate tech skills
                'programming', 'coding', 'development', 'software', 'web development',
                'mobile development', 'database', 'system development', 'it support',
                'network administration', 'cybersecurity', 'cloud infrastructure'
            ];
            
            foreach ($commonSkills as $skill) {
                if (strpos($text, $skill) !== false) {
                    $skills[] = $skill;
                }
            }
            
            // If no specific skills found, look for general IT/tech terms
            if (empty($skills)) {
                $generalTerms = ['information technology', 'computer science', 'software', 'development', 'programming'];
                foreach ($generalTerms as $term) {
                    if (strpos($text, $term) !== false) {
                        $skills[] = $term;
                        break; // Just add one general term to avoid over-matching
                    }
                }
            }
        }
        
        return array_unique($skills);
    }

    /**
     * Calculate skill matches with fuzzy matching
     */
    private function calculateSkillMatches($studentSkills, $jobSkills)
    {
        if (empty($studentSkills) || empty($jobSkills)) return 0;
        
        $matches = 0;
        foreach ($studentSkills as $studentSkill) {
            foreach ($jobSkills as $jobSkill) {
                // Exact match
                if ($studentSkill === $jobSkill) {
                    $matches++;
                    break;
                }
                
                // Fuzzy match for similar skills
                if ($this->isSkillMatch($studentSkill, $jobSkill)) {
                    $matches++;
                    break;
                }
            }
        }
        
        return $matches;
    }

    /**
     * Check if two skills are similar enough to be considered a match
     */
    private function isSkillMatch($skill1, $skill2)
    {
        // Remove common variations
        $skill1 = str_replace(['.js', 'js', 'javascript'], 'javascript', $skill1);
        $skill2 = str_replace(['.js', 'js', 'javascript'], 'javascript', $skill2);
        
        // Check if one skill contains the other
        if (strpos($skill1, $skill2) !== false || strpos($skill2, $skill1) !== false) {
            return true;
        }
        
        // Check for general IT skill matches
        $generalMatches = [
            'javascript' => ['development', 'programming', 'software', 'information technology'],
            'programming' => ['javascript', 'java', 'python', 'php', 'development'],
            'development' => ['javascript', 'programming', 'software', 'web development'],
            'software' => ['javascript', 'development', 'programming'],
            'information technology' => ['javascript', 'programming', 'development', 'software']
        ];
        
        foreach ($generalMatches as $key => $matches) {
            if (($skill1 === $key && in_array($skill2, $matches)) || 
                ($skill2 === $key && in_array($skill1, $matches))) {
                return true;
            }
        }
        
        return false;
    }

    /**
     * POST /api/students/change-password
     * Change student password
     */
    public function changePassword(Request $request)
    {
        try {
            $data = $request->validate([
                'student_id' => 'required|string',
                'current_password' => 'required|string',
                'new_password' => 'required|string|min:6',
            ]);

            // Find the student
            $student = Student::where('student_id', $data['student_id'])->first();
            
            if (!$student) {
                return response()->json([
                    'ok' => false,
                    'message' => 'Student not found'
                ], 404);
            }

            // Verify current password
            if (!Hash::check($data['current_password'], $student->password)) {
                return response()->json([
                    'ok' => false,
                    'message' => 'Current password is incorrect'
                ], 401);
            }

            // Check if new password is different from current
            if (Hash::check($data['new_password'], $student->password)) {
                return response()->json([
                    'ok' => false,
                    'message' => 'New password must be different from current password'
                ], 422);
            }

            // Update password
            $student->password = Hash::make($data['new_password']);
            $student->save();

            return response()->json([
                'ok' => true,
                'message' => 'Password changed successfully'
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'ok' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'ok' => false,
                'message' => 'Server error: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Normalize array for accurate matching
     */
    private function normalizeArray($array)
    {
        if (!is_array($array)) return [];
        
        return array_map(function($item) {
            return $this->normalizeString($item);
        }, array_filter($array, function($item) {
            return !empty(trim($item));
        }));
    }

    /**
     * Normalize string for accurate matching
     */
    private function normalizeString($string)
    {
        if (empty($string)) return '';
        
        // Convert to lowercase, trim whitespace, remove extra spaces
        $normalized = mb_strtolower(trim($string));
        $normalized = preg_replace('/\s+/', ' ', $normalized);
        
        // Remove common punctuation for better matching
        $normalized = str_replace(['.', ',', ';', ':', '!', '?', '(', ')', '[', ']', '{', '}'], '', $normalized);
        
        return $normalized;
    }

    /**
     * Calculate exact matches between two arrays
     */
    private function calculateExactMatches($array1, $array2)
    {
        if (empty($array1) || empty($array2)) return 0;
        
        $matches = 0;
        foreach ($array1 as $item1) {
            foreach ($array2 as $item2) {
                if ($item1 === $item2) {
                    $matches++;
                    break; // Count each item only once
                }
            }
        }
        
        return $matches;
    }

    /**
     * Calculate location matches with fuzzy matching
     */
    private function calculateLocationMatches($studentLocations, $jobLocation)
    {
        if (empty($studentLocations) || empty($jobLocation)) return 0;
        
        $matches = 0;
        foreach ($studentLocations as $studentLoc) {
            // Exact match
            if ($studentLoc === $jobLocation) {
                $matches++;
                continue;
            }
            
            // Fuzzy matching for common location variations
            if ($this->isLocationMatch($studentLoc, $jobLocation)) {
                $matches++;
            }
        }
        
        return $matches;
    }

    /**
     * Check if two locations match (with fuzzy logic)
     */
    private function isLocationMatch($loc1, $loc2)
    {
        // Common location variations
        $variations = [
            'makati' => ['makati city', 'makati', 'makati, philippines'],
            'quezon city' => ['qc', 'quezon city', 'quezon city, philippines'],
            'manila' => ['manila', 'manila city', 'manila, philippines'],
            'bgc' => ['bgc', 'bonifacio global city', 'taguig', 'taguig city'],
            'ortigas' => ['ortigas', 'ortigas center', 'pasig', 'pasig city'],
            'alabang' => ['alabang', 'muntinlupa', 'muntinlupa city'],
            'mandaluyong' => ['mandaluyong', 'mandaluyong city'],
            'pasay' => ['pasay', 'pasay city'],
            'paranaque' => ['paranaque', 'paranaque city'],
            'las pinas' => ['las pinas', 'las pinas city'],
            'marikina' => ['marikina', 'marikina city'],
            'san juan' => ['san juan', 'san juan city'],
            'pateros' => ['pateros'],
            'valenzuela' => ['valenzuela', 'valenzuela city'],
            'caloocan' => ['caloocan', 'caloocan city'],
            'malabon' => ['malabon', 'malabon city'],
            'navotas' => ['navotas', 'navotas city'],
        ];
        
        // Check if locations are in the same variation group
        foreach ($variations as $group => $locations) {
            if (in_array($loc1, $locations) && in_array($loc2, $locations)) {
                return true;
            }
        }
        
        // Check if one location contains the other
        if (strpos($loc1, $loc2) !== false || strpos($loc2, $loc1) !== false) {
            return true;
        }
        
        return false;
    }
}
