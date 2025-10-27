<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class StudentEvaluation extends Model
{
    use HasFactory;

    protected $table = 'student_evaluations';

    protected $fillable = [
        'student_id',
        'company_name',
        'position',
        'internship_period',
        'supervisor_name',
        'start_date',
        'end_date',
        'hours_completed',
        'required_hours',
        
        // Experience ratings (JSON)
        'experience_ratings',
        
        // Company questions (JSON)
        'company_ratings',
        
        // Recommendation questions (JSON)
        'recommendation_ratings',
        
        // Overall assessment
        'overall_rating',
        'would_recommend',
        
        // Comments and feedback
        'experience_highlights',
        'challenges',
        'learning_outcomes',
        'suggestions',
        'additional_comments',
        
        // Permissions
        'contact_permission',
        'follow_up_interest',
        
        // Metadata
        'evaluated_by',
        'evaluation_date',
        'evaluation_type',
        'submitted_at',
        'status'
    ];

    protected $casts = [
        'experience_ratings' => 'array',
        'company_ratings' => 'array',
        'recommendation_ratings' => 'array',
        'start_date' => 'date',
        'end_date' => 'date',
        'evaluation_date' => 'datetime',
        'submitted_at' => 'datetime',
        'contact_permission' => 'boolean',
        'follow_up_interest' => 'boolean',
        'hours_completed' => 'integer',
        'required_hours' => 'integer',
    ];

    // Relationships
    public function student()
    {
        return $this->belongsTo(Student::class, 'student_id', 'student_id');
    }

    // Scopes
    public function scopeByStudent($query, $studentId)
    {
        return $query->where('student_id', $studentId);
    }

    public function scopeByCompany($query, $companyName)
    {
        return $query->where('company_name', $companyName);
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
        $recommendations = [
            'highly-recommend' => 'Highly Recommend',
            'recommend' => 'Recommend',
            'neutral' => 'Neutral',
            'not-recommend' => 'Would Not Recommend'
        ];

        return $recommendations[$this->would_recommend] ?? 'Not Specified';
    }

    public function getAverageExperienceRating()
    {
        if (!$this->experience_ratings) return 0;
        
        $ratings = array_filter($this->experience_ratings, function($rating) {
            return is_numeric($rating) && $rating > 0;
        });
        
        return count($ratings) > 0 ? round(array_sum($ratings) / count($ratings), 2) : 0;
    }

    public function markAsSubmitted()
    {
        $this->update([
            'status' => 'submitted',
            'submitted_at' => now()
        ]);
    }

}
