<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class PartnerEvaluation extends Model
{
    use HasFactory;

    protected $table = 'partner_evaluations';

    protected $fillable = [
        'ojt_id',
        'student_id',
        'partner_id',
        'company_name',
        'position',
        'start_date',
        'end_date',
        
        // Overall Experience
        'overall_rating',
        'would_recommend',
        'experience_met_expectations',
        
        // Work Environment
        'work_environment_rating',
        'supervisor_support_rating',
        'team_collaboration_rating',
        'work_life_balance_rating',
        
        // Learning & Development
        'learning_opportunities_rating',
        'skill_development_rating',
        'career_guidance_rating',
        'training_quality_rating',
        
        // Company Culture
        'company_culture_rating',
        'communication_rating',
        'diversity_inclusion_rating',
        'innovation_rating',
        
        // Specific Feedback
        'strengths',
        'areas_for_improvement',
        'most_valuable_experience',
        'challenges_faced',
        'suggestions_for_improvement',
        
        // Additional Comments
        'additional_comments',
        
        // Contact Information
        'contact_permission',
        'follow_up_interest',
        
        // System fields
        'submitted_at',
        'status',
        'validated_at',
        'validated_by',
        'validation_notes',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'submitted_at' => 'datetime',
        'validated_at' => 'datetime',
        'contact_permission' => 'boolean',
        'follow_up_interest' => 'boolean',
    ];

    // Relationships
    public function ojt()
    {
        return $this->belongsTo(OngoingOjt::class, 'ojt_id');
    }

    public function student()
    {
        return $this->belongsTo(Student::class, 'student_id', 'student_id');
    }

    public function partner()
    {
        return $this->belongsTo(Partner::class, 'partner_id');
    }

    // Scopes
    public function scopeByStudent($query, $studentId)
    {
        return $query->where('student_id', $studentId);
    }

    public function scopeByPartner($query, $partnerId)
    {
        return $query->where('partner_id', $partnerId);
    }

    public function scopeSubmitted($query)
    {
        return $query->where('status', 'submitted');
    }

    public function scopeDraft($query)
    {
        return $query->where('status', 'draft');
    }

    // Helper methods
    public function isSubmitted()
    {
        return $this->status === 'submitted';
    }

    public function isDraft()
    {
        return $this->status === 'draft';
    }

    public function getOverallRatingText()
    {
        $ratings = [
            'excellent' => 'Excellent',
            'very-good' => 'Very Good',
            'good' => 'Good',
            'fair' => 'Fair',
            'poor' => 'Poor'
        ];

        return $ratings[$this->overall_rating] ?? 'Not Rated';
    }

    public function getRecommendationText()
    {
        switch ($this->would_recommend) {
            case 'yes':
                return 'Yes, definitely';
            case 'maybe':
                return 'Maybe';
            case 'no':
                return 'No';
            default:
                return 'Not specified';
        }
    }

    public function getExpectationsTextAttribute()
    {
        switch ($this->experience_met_expectations) {
            case 'exceeded':
                return 'Exceeded expectations';
            case 'met':
                return 'Met expectations';
            case 'below':
                return 'Below expectations';
            default:
                return 'Not specified';
        }
    }

    public function getAverageRatingAttribute()
    {
        $ratings = [
            $this->work_environment_rating,
            $this->supervisor_support_rating,
            $this->team_collaboration_rating,
            $this->work_life_balance_rating,
            $this->learning_opportunities_rating,
            $this->skill_development_rating,
            $this->career_guidance_rating,
            $this->training_quality_rating,
            $this->company_culture_rating,
            $this->communication_rating,
            $this->diversity_inclusion_rating,
            $this->innovation_rating,
        ];

        $validRatings = array_filter($ratings, function($rating) {
            return $rating > 0;
        });

        return count($validRatings) > 0 ? round(array_sum($validRatings) / count($validRatings), 2) : 0;
    }

    public function getAverageSkillsRating()
    {
        return $this->getAverageRatingAttribute();
    }


    public function markAsSubmitted()
    {
        $this->update([
            'status' => 'submitted',
            'submitted_at' => now()
        ]);
    }
}
