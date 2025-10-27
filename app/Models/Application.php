<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Application extends Model
{
    protected $fillable = [
        'student_id',
        'internship_id',
        'full_name',
        'email',
        'phone',
        'cover_message',
        'program',
        'year_level',
        'school_name',
        'gwa',
        'required_hours',
        'documents',
        'internship_snapshot',
        'status',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'documents' => 'array',
        'internship_snapshot' => 'array',
    ];

    /**
     * Get the valid status values
     */
    public static function getValidStatuses()
    {
        return ['pending', 'accepted', 'rejected', 'completed'];
    }

    /**
     * Check if the status is valid
     */
    public function isValidStatus($status)
    {
        return in_array($status, self::getValidStatuses());
    }

    /**
     * Scope to filter by status
     */
    public function scopeByStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    /**
     * Scope to get pending applications
     */
    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    /**
     * Scope to get accepted applications
     */
    public function scopeAccepted($query)
    {
        return $query->where('status', 'accepted');
    }

    /**
     * Scope to get rejected applications
     */
    public function scopeRejected($query)
    {
        return $query->where('status', 'rejected');
    }

    /**
     * Scope to get completed applications
     */
    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }


    /**
     * Get the internship that this application belongs to
     */
    public function internship()
    {
        return $this->belongsTo(Internship::class);
    }

    /**
     * Get the student that this application belongs to
     */
    public function student()
    {
        return $this->belongsTo(Student::class, 'student_id', 'student_id');
    }

    /**
     * Get the uploads for this application
     */
    public function uploads()
    {
        return $this->hasMany(Upload::class);
    }
}
