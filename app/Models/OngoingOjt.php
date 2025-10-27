<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class OngoingOjt extends Model
{
    use HasFactory;

    protected $table = 'ongoing_ojts';

    protected $fillable = [
        'application_id',
        'student_id',
        'partner_id',
        'company_name',
        'position',
        'program',
        'year_level',
        'school_name',
        'start_date',
        'expected_end_date',
        'actual_end_date',
        'status', // 'in_progress', 'completed', 'terminated'
        'hours_completed',
        'required_hours',
        'supervisor_name',
        'supervisor_email',
        'supervisor_phone',
        'notes',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'start_date' => 'date',
        'expected_end_date' => 'date',
        'actual_end_date' => 'date',
        'hours_completed' => 'integer',
        'required_hours' => 'integer',
    ];

    // Relationships
    public function application()
    {
        return $this->belongsTo(Application::class);
    }

    public function student()
    {
        return $this->belongsTo(Student::class, 'student_id', 'student_id');
    }

    public function partner()
    {
        return $this->belongsTo(Partner::class);
    }

    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updatedBy()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    // Scopes
    public function scopeInProgress($query)
    {
        return $query->where('status', 'in_progress');
    }

    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }

    public function scopeByPartner($query, $partnerId)
    {
        return $query->where('partner_id', $partnerId);
    }

    public function scopeByStudent($query, $studentId)
    {
        return $query->where('student_id', $studentId);
    }

    // Helper methods
    public function isInProgress()
    {
        return $this->status === 'in_progress';
    }

    public function isCompleted()
    {
        return $this->status === 'completed';
    }

    public function isTerminated()
    {
        return $this->status === 'terminated';
    }

    public function getProgressPercentage()
    {
        if ($this->required_hours <= 0) return 0;
        return min(100, round(($this->hours_completed / $this->required_hours) * 100, 2));
    }

    public function getDaysRemaining()
    {
        if (!$this->expected_end_date) return null;
        $now = now();
        $endDate = $this->expected_end_date;
        
        if ($now > $endDate) return 0;
        return $now->diffInDays($endDate);
    }

    public function markAsCompleted($completedBy = null)
    {
        $this->update([
            'status' => 'completed',
            'actual_end_date' => now(),
            'updated_by' => $completedBy,
        ]);
    }

    public function updateHours($hours, $updatedBy = null)
    {
        $this->update([
            'hours_completed' => $hours,
            'updated_by' => $updatedBy,
        ]);
    }
}
