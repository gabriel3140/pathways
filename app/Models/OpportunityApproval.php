<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class OpportunityApproval extends Model
{
    use HasFactory;

    protected $fillable = [
        'immersion_opportunity_id',
        'reviewer_id',
        'reviewer_role',
        'status',
        'review_notes',
        'rejection_reason',
        'reviewed_at',
    ];

    protected $casts = [
        'reviewed_at' => 'datetime',
    ];

    // Relationships
    public function immersionOpportunity()
    {
        return $this->belongsTo(ImmersionOpportunity::class);
    }

    public function reviewer()
    {
        return $this->belongsTo(User::class, 'reviewer_id');
    }

    // Scopes
    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeApproved($query)
    {
        return $query->where('status', 'approved');
    }

    public function scopeRejected($query)
    {
        return $query->where('status', 'rejected');
    }

    public function scopeByRole($query, $role)
    {
        return $query->where('reviewer_role', $role);
    }

    // Helper methods
    public function isPending()
    {
        return $this->status === 'pending';
    }

    public function isApproved()
    {
        return $this->status === 'approved';
    }

    public function isRejected()
    {
        return $this->status === 'rejected';
    }

    public function approve($notes = null)
    {
        $this->update([
            'status' => 'approved',
            'review_notes' => $notes,
            'reviewed_at' => now(),
        ]);
    }

    public function reject($reason, $notes = null)
    {
        $this->update([
            'status' => 'rejected',
            'rejection_reason' => $reason,
            'review_notes' => $notes,
            'reviewed_at' => now(),
        ]);
    }
}