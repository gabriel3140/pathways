<?php

namespace App\Http\Controllers;

use App\Models\Internship;
use App\Traits\LogsActivity;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class InternshipController extends Controller
{
    use LogsActivity;
    public function index()
    {
        // Frontend expects { data: [...] } with application counts
        $internships = Internship::orderBy('created_at','desc')->get();
        
        // Manually add application counts
        $list = $internships->map(function ($internship) {
            $applicationCount = \App\Models\Application::where('internship_id', $internship->id)->count();
            $internship->applications_count = $applicationCount;
            return $internship;
        });
        
        return response()->json(['data' => $list]);
    }

    public function show($id)
    {
        $i = Internship::findOrFail($id);
        return response()->json(['data' => $i]);
    }

    public function store(Request $req)
    {
        $data = $req->validate([
            'company'         => 'required|string|max:255',
            'position'        => 'required|string|max:255',
            'department'      => 'nullable|string|max:255',
            'description'     => 'nullable|string',
            'requirements'    => 'nullable|string',
            'duration'        => 'nullable|string|max:100',
            'start_date'      => 'nullable|date',
            'end_date'        => 'nullable|date|after_or_equal:start_date',
            'slots'           => 'nullable|integer|min:0',
            'available_slots' => 'nullable|integer|min:0',
            'location'        => 'nullable|string|max:255',
            'contact_person'  => 'nullable|string|max:255',
            'email'           => 'nullable|email|max:255',
            'phone'           => 'nullable|string|max:255',
            'program'         => 'nullable|string|max:255',
            'tech_skills'     => 'nullable|array',
            'soft_skills'     => 'nullable|array',
            'industries'      => 'nullable|array',
            'success_rate'    => 'nullable|integer|min:0|max:100',
            'partner_id'      => 'nullable|integer|exists:partners,id',
        ]);

        // sensible defaults
        $data['slots'] = $data['slots'] ?? 0;
        if (!array_key_exists('available_slots', $data)) {
            $data['available_slots'] = $data['slots'];
        }

        $i = Internship::create($data);
        
        // Log the activity
        $this->logActivity(
            'Post Internship Opportunities',
            'Created new internship posting',
            "{$data['position']} at {$data['company']}",
            "Posted internship for {$data['position']} with {$data['slots']} slots available",
            'completed',
            [
                'internship_id' => $i->id,
                'company' => $data['company'],
                'position' => $data['position'],
                'slots' => $data['slots'],
            ]
        );
        
        return response()->json(['data' => $i], 201);
    }

    public function update(Request $req, $id)
    {
        $i = Internship::findOrFail($id);

        $data = $req->validate([
            'company'         => 'sometimes|required|string|max:255',
            'position'        => 'sometimes|required|string|max:255',
            'department'      => 'nullable|string|max:255',
            'description'     => 'nullable|string',
            'requirements'    => 'nullable|string',
            'duration'        => 'nullable|string|max:100',
            'start_date'      => 'nullable|date',
            'end_date'        => 'nullable|date|after_or_equal:start_date',
            'slots'           => 'nullable|integer|min:0',
            'available_slots' => 'nullable|integer|min:0',
            'location'        => 'nullable|string|max:255',
            'contact_person'  => 'nullable|string|max:255',
            'email'           => 'nullable|email|max:255',
            'phone'           => 'nullable|string|max:255',
            'program'         => 'nullable|string|max:255',
            'tech_skills'     => 'nullable|array',
            'soft_skills'     => 'nullable|array',
            'industries'      => 'nullable|array',
            'success_rate'    => 'nullable|integer|min:0|max:100',
            'partner_id'      => 'nullable|integer|exists:partners,id',
        ]);

        // keep available_slots coherent if only slots given
        if (array_key_exists('slots', $data) && !array_key_exists('available_slots', $data)) {
            $data['available_slots'] = $data['slots'];
        }

        $oldPosition = $i->position;
        $oldCompany = $i->company;
        
        $i->update($data);
        
        // Log the activity
        $this->logActivity(
            'Edit & Manage Listings',
            'Updated internship listing',
            "Modified {$oldPosition} at {$oldCompany}",
            "Updated internship listing details and requirements",
            'completed',
            [
                'internship_id' => $i->id,
                'old_position' => $oldPosition,
                'new_position' => $data['position'] ?? $oldPosition,
                'company' => $data['company'] ?? $oldCompany,
            ]
        );
        
        return response()->json(['data' => $i]);
    }

    public function destroy($id)
    {
        $i = Internship::findOrFail($id);
        $i->delete();
        return response()->json(['ok' => true]);
    }

    // ----- OPTIONAL: simple content-based matching (fallback method) -----
    public function matches(Request $req)
    {
        $studentId = $req->query('student_id');
        $limit = (int) $req->query('limit', 10);

        // fetch student JSON prefs/skills
        $student = \DB::table('students')->where('student_id', $studentId)->first();
        if (!$student) {
            return response()->json(['ok' => false, 'message' => 'Student not found'], 404);
        }

        $sTech = collect(json_decode($student->technical_skills ?? '[]', true));
        $sSoft = collect(json_decode($student->soft_skills ?? '[]', true));
        $sInds = collect(json_decode($student->preferred_industries ?? '[]', true));
        $sProg = trim($student->academic_program ?? '');
        $sDept = strtolower(trim($student->department ?? ''));

        $internships = Internship::where('available_slots', '>', 0)->orderBy('created_at','desc')->get();

        $scored = $internships->map(function ($i) use ($sTech, $sSoft, $sInds, $sProg, $sDept) {
            $iTech = collect($i->tech_skills ?? []);
            $iSoft = collect($i->soft_skills ?? []);
            $iInds = collect($i->industries ?? []);
            $iDept = strtolower(trim($i->department ?? ''));
            $progMatch = ($sProg && $i->program) ? (strcasecmp($sProg, $i->program) === 0 ? 3 : 0) : 0;

            // CRITICAL: Check department matching first - must match department
            $departmentMatch = false;
            if ($sDept && $iDept) {
                // Map department variations to standard abbreviations
                $deptMapping = $this->getDepartmentMapping();
                $mappedStudentDept = $deptMapping[$sDept] ?? $sDept;
                $mappedInternshipDept = $deptMapping[$iDept] ?? $iDept;
                
                $departmentMatch = ($mappedStudentDept === $mappedInternshipDept);
            }

            // Calculate matches
            $techMatches = $iTech->intersect($sTech)->count();
            $softMatches = $iSoft->intersect($sSoft)->count();
            $indMatches = $iInds->intersect($sInds)->count();

            // If no department match, return 0 score
            if (!$departmentMatch) {
                return [
                    'internship'  => $i,
                    'match_score' => 0,
                ];
            }

            // Improved scoring with better normalization - ONLY for department matches
            // Industry/Program matching (35% weight)
            $industryScore = 0;
            if ($iInds->count() === 0 || $sInds->count() === 0) {
                $industryScore = 0;
            } elseif ($indMatches > 0) {
                $matchRatio = $indMatches / max($sInds->count(), 1);
                $industryScore = $matchRatio * 35;
            }
            
            // Technical skills (30% weight)
            $techSkillScore = 0;
            if ($iTech->count() === 0 || $sTech->count() === 0) {
                $techSkillScore = 0;
            } elseif ($techMatches > 0) {
                $matchRatio = $techMatches / max($sTech->count(), 1);
                $techSkillScore = $matchRatio * 30;
            }
            
            // Soft skills (15% weight)
            $softSkillScore = 0;
            if ($iSoft->count() > 0 && $sSoft->count() > 0 && $softMatches > 0) {
                $matchRatio = $softMatches / max($sSoft->count(), 1);
                $softSkillScore = $matchRatio * 15;
            }
            
            // Program match (20% weight) - Increased importance
            $programScore = $progMatch > 0 ? 20 : 0;
            
            // Calculate base percentage
            $percentage = $industryScore + $techSkillScore + $softSkillScore + $programScore;
            
            // Small bonus only for strong matches
            $hasStrongTechMatch = $techMatches > 0 && ($techMatches / max($sTech->count(), 1)) >= 0.5;
            $hasStrongIndustryMatch = $indMatches > 0 && ($indMatches / max($sInds->count(), 1)) >= 0.5;
            
            if ($hasStrongTechMatch && $hasStrongIndustryMatch) {
                $percentage = min(100, $percentage + 5);
            }

            return [
                'internship'  => $i,
                'match_score' => (int) round($percentage),
            ];
        })->filter(function ($match) {
            // Only return internships with match score > 0 (department matches)
            return $match['match_score'] > 0;
        })->sortByDesc('match_score')->values()->take($limit);

        return response()->json(['ok' => true, 'matches' => $scored]);
    }

    /**
     * Get department mapping to normalize department names
     */
    private function getDepartmentMapping(): array
    {
        return [
            // SACE Department mappings
            'sace' => 'sace',
            'school of architecture and computer engineering' => 'sace',
            'science, technology, engineering, and mathematics' => 'sace',
            'stem' => 'sace',
            'architecture' => 'sace',
            'information technology' => 'sace',
            'it' => 'sace',
            'computer engineering' => 'sace',
            'civil engineering' => 'sace',
            
            // SABM Department mappings
            'sabm' => 'sabm',
            'school of accountancy, business, and management' => 'sabm',
            'accountancy, business and management' => 'sabm',
            'abm' => 'sabm',
            'accounting' => 'sabm',
            'financial management' => 'sabm',
            'finance' => 'sabm',
            'marketing' => 'sabm',
            'tourism' => 'sabm',
            'business administration' => 'sabm',
            'business management' => 'sabm',
            
            // SAHS Department mappings
            'sahs' => 'sahs',
            'school of allied health sciences' => 'sahs',
            'allied health sciences' => 'sahs',
            'humanities and social sciences' => 'sahs',
            'humss' => 'sahs',
            'medical technology' => 'sahs',
            'medtech' => 'sahs',
            'medical laboratory science' => 'sahs',
            'nursing' => 'sahs',
            'psychology' => 'sahs',
            'clinical psychology' => 'sahs',
            'political science' => 'sahs',
            'biology' => 'sahs',
            'mathematics' => 'sahs',
        ];
    }
}
