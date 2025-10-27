<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ImmersionOpportunity extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_name',
        'position',
        'department',
        'description',
        'requirements',
        'duration',
        'start_date',
        'end_date',
        'slots',
        'available_slots',
        'location',
        'contact_person',
        'email',
        'phone',
        'strand',
        'skills',
        'benefits',
        'status',
        'approval_status',
        'photo',
        'partner_id',
        'partner_login_id',
        'preferred_roles',
        'preferred_locations',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'slots' => 'integer',
        'available_slots' => 'integer',
        'preferred_roles' => 'array',
        'preferred_locations' => 'array',
    ];

    // Relationships
    public function partner()
    {
        return $this->belongsTo(Partner::class, 'partner_id');
    }

    public function partnerLogin()
    {
        return $this->belongsTo(PartnerLogin::class, 'partner_login_id');
    }

    public function approvals()
    {
        return $this->hasMany(OpportunityApproval::class);
    }

    public function ojtApproval()
    {
        return $this->hasOne(OpportunityApproval::class)->where('reviewer_role', 'OJT Coordinator');
    }

    public function ailpoApproval()
    {
        return $this->hasOne(OpportunityApproval::class)->where('reviewer_role', 'AILPO');
    }

    // Automatically set available_slots when creating
    protected static function boot()
    {
        parent::boot();
        
        static::creating(function ($opportunity) {
            if (is_null($opportunity->available_slots)) {
                $opportunity->available_slots = $opportunity->slots;
            }
        });
    }

    // Update status based on available slots
    public function updateStatus()
    {
        if ($this->available_slots <= 0) {
            $this->status = 'Full';
        } elseif ($this->available_slots > 0 && $this->status === 'Full') {
            $this->status = 'Active';
        }
        $this->save();
    }

    // Approval status helpers
    public function isPendingApproval()
    {
        return $this->approval_status === 'pending';
    }

    public function isApproved()
    {
        return $this->approval_status === 'approved';
    }

    public function isRejected()
    {
        return $this->approval_status === 'rejected';
    }

    public function isVisibleToStudents()
    {
        return $this->isApproved() && $this->status === 'Active';
    }

    public function checkApprovalStatus()
    {
        $ojtApproval = $this->ojtApproval;
        $ailpoApproval = $this->ailpoApproval;

        // Only AILPO approval is needed
        if ($ailpoApproval) {
            if ($ailpoApproval->isApproved()) {
                $this->approval_status = 'approved';
            } elseif ($ailpoApproval->isRejected()) {
                $this->approval_status = 'rejected';
            }
        } elseif ($ojtApproval && $ojtApproval->isRejected()) {
            // OJT Coordinator can still reject, but approval requires only AILPO
            $this->approval_status = 'rejected';
        }

        $this->save();
    }

    // Scopes
    public function scopeApproved($query)
    {
        return $query->where('approval_status', 'approved');
    }

    public function scopePending($query)
    {
        return $query->where('approval_status', 'pending');
    }

    public function scopeRejected($query)
    {
        return $query->where('approval_status', 'rejected');
    }

    public function scopeVisibleToStudents($query)
    {
        return $query->where('approval_status', 'approved')
                    ->where('status', 'Active');
    }
}