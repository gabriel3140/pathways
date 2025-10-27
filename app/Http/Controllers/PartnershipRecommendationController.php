<?php

namespace App\Http\Controllers;

use App\Models\Partner;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class PartnershipRecommendationController extends Controller
{
    /**
     * Get partnership recommendations with filtering and content-based matching
     */
    public function index(Request $request): JsonResponse
    {
        $searchTerm = $request->input('search', '');
        $type = $request->input('type', 'all');
        $industryType = $request->input('industry_type', 'all');
        $partnershipCategory = $request->input('partnership_category', 'all');
        $location = $request->input('location', 'all');
        $focusArea = $request->input('focus_area', 'all');
        $schoolNeeds = $request->input('school_needs', []); // Array of school needs for matching
        
        // Ensure schoolNeeds is an array
        if (is_string($schoolNeeds)) {
            $schoolNeeds = explode(',', $schoolNeeds);
            $schoolNeeds = array_map('trim', $schoolNeeds);
            $schoolNeeds = array_filter($schoolNeeds); // Remove empty values
        }
        if (!is_array($schoolNeeds)) {
            $schoolNeeds = [];
        }
        $sortBy = $request->input('sort_by', 'match_score'); // match_score, name, established_year
        $sortOrder = $request->input('sort_order', 'desc'); // asc, desc
        $limit = $request->input('limit', 50);

        // Build query with filters
        $query = Partner::where('is_active', true)
            ->search($searchTerm)
            ->byType($type)
            ->byIndustryType($industryType)
            ->byPartnershipCategory($partnershipCategory)
            ->byLocation($location)
            ->byFocusArea($focusArea);

        // Get all partners first to calculate match scores
        $partners = $query->get();

        // Calculate match scores for each partner based on school needs
        $partnersWithScores = $partners->map(function ($partner) use ($schoolNeeds) {
            $partner->match_score = $partner->calculateMatchScore($schoolNeeds);
            return $partner;
        });

        // Sort by specified criteria
        $sortedPartners = $partnersWithScores->sortBy(function ($partner) use ($sortBy, $sortOrder) {
            switch ($sortBy) {
                case 'name':
                    return $partner->name;
                case 'established_year':
                    return $partner->established_year ?? 0;
                case 'match_score':
                default:
                    return $partner->match_score;
            }
        }, SORT_REGULAR, $sortOrder === 'desc');

        // Limit results
        $paginatedPartners = $sortedPartners->take($limit);

        // Format response
        $formattedPartners = $paginatedPartners->map(function ($partner) {
            return [
                'id' => $partner->id,
                'name' => $partner->name,
                'corporate_name' => $partner->corporate_name,
                'initials' => $partner->initials,
                'type' => $partner->type,
                'location' => $partner->location,
                'industry_type' => $partner->industry_type,
                'partnership_category' => $partner->partnership_category,
                'description' => $partner->description,
                'detailed_description' => $partner->detailed_description,
                'focus_areas' => $partner->formatted_focus_areas,
                'partnership_opportunities' => $partner->formatted_opportunities,
                'contact_info' => $partner->formatted_contact,
                'website' => $partner->website,
                'established_year' => $partner->established_year,
                'employee_count' => $partner->employee_count,
                'match_score' => $partner->match_score,
                'is_verified' => $partner->is_verified,
                'partnership_history' => $partner->partnership_history,
                'created_at' => $partner->created_at->toISOString(),
                'updated_at' => $partner->updated_at->toISOString(),
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $formattedPartners->values(),
            'meta' => [
                'total' => $sortedPartners->count(),
                'showing' => $paginatedPartners->count(),
                'filters' => [
                    'search' => $searchTerm,
                    'type' => $type,
                    'industry_type' => $industryType,
                    'partnership_category' => $partnershipCategory,
                    'location' => $location,
                    'focus_area' => $focusArea,
                    'school_needs' => $schoolNeeds,
                ],
                'sort' => [
                    'by' => $sortBy,
                    'order' => $sortOrder,
                ],
            ],
        ]);
    }

    /**
     * Get filter options for the frontend
     */
    public function getFilterOptions(): JsonResponse
    {
        $partners = Partner::where('is_active', true)->get();

        // Extract unique values for filter options
        $types = $partners->pluck('type')->unique()->sort()->values();
        $industryTypes = $partners->pluck('industry_type')->unique()->sort()->values();
        $partnershipCategories = $partners->pluck('partnership_category')->unique()->sort()->values();
        
        // Extract locations (get unique regions/cities)
        $locations = $partners->pluck('location')->map(function ($location) {
            // Extract region/city from full location string
            $parts = explode(',', $location);
            return trim($parts[0] ?? $location);
        })->unique()->sort()->values();
        
        // Extract focus areas from JSON arrays
        $focusAreas = $partners->pluck('focus_areas')
            ->flatten()
            ->unique()
            ->sort()
            ->values();

        return response()->json([
            'success' => true,
            'data' => [
                'types' => $types,
                'industry_types' => $industryTypes,
                'partnership_categories' => $partnershipCategories,
                'locations' => $locations,
                'focus_areas' => $focusAreas,
            ],
        ]);
    }

    /**
     * Get school needs categories for matching
     */
    public function getSchoolNeedsCategories(): JsonResponse
    {
        $categories = [
            'Internship Programs',
            'Industry Projects',
            'Career Development',
            'Research Funding',
            'Digital Innovation Projects',
            'ICT Training',
            '5G Research',
            'Startup Incubation',
            'Business Management Training',
            'Franchise Development',
            'Supply Chain Management',
            'Marketing Research',
            'Retail Management Training',
            'Real Estate Development',
            'Financial Services',
            'Tourism Studies',
            'Renewable Energy Research',
            'Engineering Projects',
            'Financial Technology',
            'Sustainable Development',
            'Network Infrastructure',
            'Digital Transformation',
            'Cybersecurity',
            'Data Analytics',
            'Academic Collaboration',
            'Faculty Development',
            'Student Exchange',
            'Joint Research',
            'Technology Transfer',
            'Community Outreach',
        ];

        return response()->json([
            'success' => true,
            'data' => $categories,
        ]);
    }

    /**
     * Get partnership statistics
     */
    public function getStatistics(): JsonResponse
    {
        $totalPartners = Partner::where('is_active', true)->count();
        $verifiedPartners = Partner::where('is_active', true)->where('is_verified', true)->count();
        
        $byType = Partner::where('is_active', true)
            ->selectRaw('type, count(*) as count')
            ->groupBy('type')
            ->get()
            ->pluck('count', 'type');
        
        $byIndustry = Partner::where('is_active', true)
            ->selectRaw('industry_type, count(*) as count')
            ->groupBy('industry_type')
            ->orderBy('count', 'desc')
            ->limit(10)
            ->get()
            ->pluck('count', 'industry_type');

        $byLocation = Partner::where('is_active', true)
            ->selectRaw('location, count(*) as count')
            ->groupBy('location')
            ->orderBy('count', 'desc')
            ->limit(10)
            ->get()
            ->pluck('count', 'location');

        return response()->json([
            'success' => true,
            'data' => [
                'total_partners' => $totalPartners,
                'verified_partners' => $verifiedPartners,
                'by_type' => $byType,
                'by_industry' => $byIndustry,
                'by_location' => $byLocation,
            ],
        ]);
    }

    /**
     * Get a specific partnership recommendation
     */
    public function show($id): JsonResponse
    {
        $partner = Partner::where('is_active', true)->findOrFail($id);
        
        // Calculate match score with default school needs
        $defaultNeeds = [
            'Internship Programs',
            'Industry Projects',
            'Career Development',
            'Research Funding',
        ];
        $partner->match_score = $partner->calculateMatchScore($defaultNeeds);

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $partner->id,
                'name' => $partner->name,
                'corporate_name' => $partner->corporate_name,
                'initials' => $partner->initials,
                'type' => $partner->type,
                'location' => $partner->location,
                'industry_type' => $partner->industry_type,
                'partnership_category' => $partner->partnership_category,
                'description' => $partner->description,
                'detailed_description' => $partner->detailed_description,
                'focus_areas' => $partner->formatted_focus_areas,
                'partnership_opportunities' => $partner->formatted_opportunities,
                'contact_info' => $partner->formatted_contact,
                'website' => $partner->website,
                'established_year' => $partner->established_year,
                'employee_count' => $partner->employee_count,
                'match_score' => $partner->match_score,
                'is_verified' => $partner->is_verified,
                'partnership_history' => $partner->partnership_history,
                'created_at' => $partner->created_at->toISOString(),
                'updated_at' => $partner->updated_at->toISOString(),
            ],
        ]);
    }

    /**
     * Create a new partnership recommendation (for admin use)
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'corporate_name' => 'required|string|max:255',
            'initials' => 'required|string|max:10',
            'type' => 'required|string|in:Academic Institution,Corporate Partner,Government Agency,NGO,International Organization',
            'location' => 'required|string|max:255',
            'industry_type' => 'required|string|max:255',
            'partnership_category' => 'required|string|max:255',
            'description' => 'required|string',
            'detailed_description' => 'required|string',
            'focus_areas' => 'required|array',
            'partnership_opportunities' => 'required|array',
            'contact_info' => 'required|array',
            'website' => 'nullable|url',
            'established_year' => 'nullable|integer|min:1800|max:' . date('Y'),
            'employee_count' => 'nullable|integer|min:1',
            'school_needs' => 'nullable|array',
            'partnership_history' => 'nullable|array',
        ]);

        $partner = Partner::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Partnership recommendation created successfully',
            'data' => $partner,
        ], 201);
    }
}