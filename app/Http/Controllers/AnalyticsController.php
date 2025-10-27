<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Models\Student;
use App\Models\Application;
use App\Models\Internship;
use App\Models\Partner;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    /**
     * Get comprehensive analytics data
     */
    public function getAnalytics(Request $request): JsonResponse
    {
        try {
            $period = $request->input('period', 'all'); // all, 3months, 6months, 1year
            
            // Calculate date filter
            $dateFilter = null;
            if ($period === '3months') {
                $dateFilter = now()->subMonths(3);
            } elseif ($period === '6months') {
                $dateFilter = now()->subMonths(6);
            } elseif ($period === '1year') {
                $dateFilter = now()->subYear();
            }

            // Get department statistics
            $departmentQuery = DB::table('students')
                ->select('department', DB::raw('count(*) as total_students'))
                ->groupBy('department');

            if ($dateFilter) {
                $departmentQuery->where('created_at', '>=', $dateFilter);
            }

            $departmentStats = $departmentQuery->get();

            // Get applications by department
            $applicationsQuery = DB::table('applications')
                ->join('students', 'applications.student_id', '=', 'students.student_id')
                ->select('students.department', DB::raw('count(*) as total_applications'))
                ->groupBy('students.department');

            if ($dateFilter) {
                $applicationsQuery->where('applications.created_at', '>=', $dateFilter);
            }

            $applicationsByDept = $applicationsQuery->get()->keyBy('department');

            // Get successful placements (accepted/completed applications)
            $placementsQuery = DB::table('applications')
                ->join('students', 'applications.student_id', '=', 'students.student_id')
                ->whereIn('applications.status', ['accepted', 'completed'])
                ->select('students.department', DB::raw('count(*) as placed_students'))
                ->groupBy('students.department');

            if ($dateFilter) {
                $placementsQuery->where('applications.created_at', '>=', $dateFilter);
            }

            $placementsByDept = $placementsQuery->get()->keyBy('department');

            // Get partners by department (through internships)
            $partnersQuery = DB::table('internships')
                ->join('applications', 'internships.id', '=', 'applications.internship_id')
                ->join('students', 'applications.student_id', '=', 'students.student_id')
                ->select('students.department', DB::raw('count(distinct internships.partner_id) as partner_count'))
                ->groupBy('students.department');

            if ($dateFilter) {
                $partnersQuery->where('applications.created_at', '>=', $dateFilter);
            }

            $partnersByDept = $partnersQuery->get()->keyBy('department');

            // Build department data
            $departmentData = [];
            foreach ($departmentStats as $dept) {
                $deptName = $dept->department ?: 'Unknown';
                $totalStudents = $dept->total_students;
                $placed = isset($placementsByDept[$deptName]) ? $placementsByDept[$deptName]->placed_students : 0;
                $partners = isset($partnersByDept[$deptName]) ? $partnersByDept[$deptName]->partner_count : 0;
                $successRate = $totalStudents > 0 ? round(($placed / $totalStudents) * 100) : 0;

                $departmentData[] = [
                    'department' => $deptName,
                    'students' => $totalStudents,
                    'placed' => $placed,
                    'partners' => $partners,
                    'successRate' => $successRate,
                ];
            }

            // Sort by department name
            usort($departmentData, function($a, $b) {
                return strcmp($a['department'], $b['department']);
            });

            // Get monthly progress
            $monthlyQuery = DB::table('applications')
                ->select(
                    DB::raw('DATE_FORMAT(created_at, "%Y-%m") as month'),
                    DB::raw('DATE_FORMAT(created_at, "%b") as month_short'),
                    DB::raw('count(*) as applications'),
                    DB::raw('sum(case when status = "approved" then 1 else 0 end) as placements')
                )
                ->groupBy('month', 'month_short')
                ->orderBy('month', 'asc');

            if ($dateFilter) {
                $monthlyQuery->where('created_at', '>=', $dateFilter);
            }

            $monthlyData = $monthlyQuery->get();

            // Get interview counts (if available in applications)
            $monthlyProgress = $monthlyData->map(function($item) {
                return [
                    'month' => $item->month_short,
                    'applications' => $item->applications,
                    'interviews' => 0, // You can add this field if available
                    'placements' => $item->placements,
                ];
            })->toArray();

            // Get partner distribution
            $partnerDistribution = DB::table('partners')
                ->select('industry', DB::raw('count(*) as count'))
                ->whereNotNull('industry')
                ->where('industry', '!=', '')
                ->groupBy('industry')
                ->get()
                ->map(function($item) {
                    return [
                        'name' => $item->industry ?: 'Other',
                        'value' => (int)$item->count,
                    ];
                })->toArray();
            
            // If no partner distribution data, return empty array
            if (empty($partnerDistribution)) {
                $partnerDistribution = [];
            }

            // Calculate totals
            $totalStudents = array_sum(array_column($departmentData, 'students'));
            $totalPlaced = array_sum(array_column($departmentData, 'placed'));
            $totalPartners = Partner::distinct()->count('id');
            $overallSuccessRate = $totalStudents > 0 ? round(($totalPlaced / $totalStudents) * 100) : 0;

            // Get recent placements
            $recentPlacements = DB::table('applications')
                ->join('students', 'applications.student_id', '=', 'students.student_id')
                ->join('internships', 'applications.internship_id', '=', 'internships.id')
                ->whereIn('applications.status', ['accepted', 'completed'])
                ->select(
                    DB::raw('CONCAT(students.first_name, " ", students.last_name) as student_name'),
                    'students.department',
                    'internships.company',
                    'internships.position',
                    'applications.created_at as date'
                )
                ->orderBy('applications.created_at', 'desc')
                ->limit(10)
                ->get()
                ->map(function($item) {
                    return [
                        'student' => $item->student_name,
                        'department' => $item->department,
                        'company' => $item->company,
                        'position' => $item->position,
                        'date' => $item->date,
                    ];
                })->toArray();

            return response()->json([
                'success' => true,
                'data' => [
                    'departmentData' => $departmentData,
                    'monthlyProgress' => $monthlyProgress,
                    'partnerDistribution' => $partnerDistribution,
                    'recentPlacements' => $recentPlacements,
                    'totals' => [
                        'totalStudents' => $totalStudents,
                        'totalPlaced' => $totalPlaced,
                        'totalPartners' => $totalPartners,
                        'overallSuccessRate' => $overallSuccessRate,
                    ],
                ],
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch analytics: ' . $e->getMessage(),
                'error' => $e->getMessage()
            ], 500);
        }
    }
}

