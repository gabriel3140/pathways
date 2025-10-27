<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;


class Partner extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'corporate_name',
        'initials',
        'type',
        'location',
        'industry_type',
        'partnership_category',
        'description',
        'detailed_description',
        'focus_areas',
        'partnership_opportunities',
        'contact_info',
        'website',
        'established_year',
        'employee_count',
        'match_score',
        'school_needs',
        'partnership_history',
        'is_active',
        'is_verified',
        'verification_status',
        'verification_notes',
        // Existing fields
        'industry',
        'start_date',
        'expiration_date',
        'renewal_status',
        'contract_filename',
        'contract_path'
    ];

    protected $casts = [
        'start_date' => 'date',
        'expiration_date' => 'date',
        'focus_areas' => 'array',
        'partnership_opportunities' => 'array',
        'contact_info' => 'array',
        'school_needs' => 'array',
        'partnership_history' => 'array',
        'is_active' => 'boolean',
        'is_verified' => 'boolean',
        'match_score' => 'decimal:2',
    ];

    protected $appends = ['is_near_expiration', 'contract_url'];

    public function getIsNearExpirationAttribute()
    {
        if (!$this->expiration_date) {
            return false;
        }
        
        $today = Carbon::today();
        $expirationDate = $this->expiration_date;
        $daysDiff = $today->diffInDays($expirationDate, false);
        
        return $daysDiff <= 30 && $daysDiff >= 0;
    }

    public function getContractUrlAttribute()
    {
        if ($this->contract_path) {
            return asset('storage/' . $this->contract_path);
        }
        return null;
    }

    /**
     * Scope to filter by type
     */
    public function scopeByType($query, $type)
    {
        if ($type === 'all') return $query;
        return $query->where('type', $type);
    }

    /**
     * Scope to filter by industry type
     */
    public function scopeByIndustryType($query, $industryType)
    {
        if ($industryType === 'all') return $query;
        return $query->where('industry_type', $industryType);
    }

    /**
     * Scope to filter by partnership category
     */
    public function scopeByPartnershipCategory($query, $category)
    {
        if ($category === 'all') return $query;
        return $query->where('partnership_category', $category);
    }

    /**
     * Scope to filter by location
     */
    public function scopeByLocation($query, $location)
    {
        if ($location === 'all') return $query;
        return $query->where('location', 'like', "%{$location}%");
    }

    /**
     * Scope to filter by focus area
     */
    public function scopeByFocusArea($query, $focusArea)
    {
        if ($focusArea === 'all') return $query;
        return $query->whereJsonContains('focus_areas', $focusArea);
    }

    /**
     * Scope to search in name, description, etc.
     */
    public function scopeSearch($query, $searchTerm)
    {
        if (empty($searchTerm)) return $query;
        
        return $query->where(function ($q) use ($searchTerm) {
            $q->where('name', 'like', "%{$searchTerm}%")
              ->orWhere('corporate_name', 'like', "%{$searchTerm}%")
              ->orWhere('description', 'like', "%{$searchTerm}%")
              ->orWhere('detailed_description', 'like', "%{$searchTerm}%")
              ->orWhere('initials', 'like', "%{$searchTerm}%");
        });
    }

    /**
     * Calculate match score based on school needs and partner capabilities
     */
    public function calculateMatchScore($schoolNeeds = [])
    {
        if (empty($schoolNeeds)) {
            return $this->match_score ?? 85; // Use stored score or default
        }

        // Ensure schoolNeeds is an array
        if (is_string($schoolNeeds)) {
            $schoolNeeds = json_decode($schoolNeeds, true) ?: [$schoolNeeds];
        }
        if (!is_array($schoolNeeds)) {
            $schoolNeeds = [];
        }

        // Ensure arrays are properly decoded from JSON
        $partnerCapabilities = is_string($this->focus_areas) ? json_decode($this->focus_areas, true) : ($this->focus_areas ?? []);
        $partnershipOpportunities = is_string($this->partnership_opportunities) ? json_decode($this->partnership_opportunities, true) : ($this->partnership_opportunities ?? []);
        
        // Ensure we have arrays
        if (!is_array($partnerCapabilities)) $partnerCapabilities = [];
        if (!is_array($partnershipOpportunities)) $partnershipOpportunities = [];
        
        // Calculate overlap between school needs and partner capabilities
        $capabilityMatches = count(array_intersect($schoolNeeds, $partnerCapabilities));
        $opportunityMatches = count(array_intersect($schoolNeeds, $partnershipOpportunities));
        
        // Calculate base score
        $totalMatches = $capabilityMatches + $opportunityMatches;
        $totalNeeds = count($schoolNeeds);
        
        if ($totalNeeds === 0) return $this->match_score ?? 85;
        
        $baseScore = ($totalMatches / $totalNeeds) * 100;
        
        // Apply bonuses
        $bonus = 0;
        
        // Bonus for verified partners
        if ($this->is_verified) {
            $bonus += 5;
        }
        
        // Bonus for active partnerships
        $partnershipHistory = is_string($this->partnership_history) ? json_decode($this->partnership_history, true) : ($this->partnership_history ?? []);
        if (is_array($partnershipHistory) && count($partnershipHistory) > 0) {
            $bonus += 3;
        }
        
        // Bonus for large companies (more resources)
        if ($this->employee_count && $this->employee_count > 1000) {
            $bonus += 2;
        }
        
        // Bonus for established companies
        if ($this->established_year && (date('Y') - $this->established_year) > 10) {
            $bonus += 2;
        }
        
        $finalScore = min(100, $baseScore + $bonus);
        
        return round($finalScore, 2);
    }

    /**
     * Get formatted contact information
     */
    public function getFormattedContactAttribute()
    {
        $contact = is_string($this->contact_info) ? json_decode($this->contact_info, true) : ($this->contact_info ?? []);
        return [
            'email' => $contact['email'] ?? 'N/A',
            'phone' => $contact['phone'] ?? 'N/A',
            'website' => $this->website ?? 'N/A',
        ];
    }

    /**
     * Get partnership opportunities as formatted list
     */
    public function getFormattedOpportunitiesAttribute()
    {
        return is_string($this->partnership_opportunities) ? json_decode($this->partnership_opportunities, true) : ($this->partnership_opportunities ?? []);
    }

    /**
     * Get focus areas as formatted list
     */
    public function getFormattedFocusAreasAttribute()
    {
        return is_string($this->focus_areas) ? json_decode($this->focus_areas, true) : ($this->focus_areas ?? []);
    }
}



