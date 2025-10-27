<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MatchingOverride extends Model
{
    use HasFactory;

    protected $table = 'matching_overrides';

    protected $fillable = [
        'student_id',
        'student_name',
        'original_opportunity_id',
        'original_opportunity_title',
        'original_opportunity_company',
        'override_opportunity_id',
        'override_opportunity_title',
        'override_opportunity_company',
        'override_reason',
        'status',
        'coordinator_id',
        'coordinator_name',
        'coordinator_role',
        'original_match_score',
        'override_match_score',
        'override_date',
        'expires_at',
        'metadata',
    ];

    protected $casts = [
        'override_date' => 'datetime',
        'expires_at' => 'datetime',
        'metadata' => 'array',
        'original_match_score' => 'integer',
        'override_match_score' => 'integer',
    ];

    // Relationships
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class, 'student_id', 'student_id');
    }

    public function originalOpportunity(): BelongsTo
    {
        return $this->belongsTo(ImmersionOpportunity::class, 'original_opportunity_id');
    }

    public function overrideOpportunity(): BelongsTo
    {
        return $this->belongsTo(ImmersionOpportunity::class, 'override_opportunity_id');
    }

    public function coordinator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'coordinator_id');
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeCancelled($query)
    {
        return $query->where('status', 'cancelled');
    }

    public function scopeExpired($query)
    {
        return $query->where('status', 'expired');
    }

    public function scopeByStudent($query, $studentId)
    {
        return $query->where('student_id', $studentId);
    }

    public function scopeByCoordinator($query, $coordinatorId)
    {
        return $query->where('coordinator_id', $coordinatorId);
    }

    public function scopeRecent($query, $days = 30)
    {
        return $query->where('created_at', '>=', now()->subDays($days));
    }

    // Helper methods
    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    public function isCancelled(): bool
    {
        return $this->status === 'cancelled';
    }

    public function isExpired(): bool
    {
        return $this->status === 'expired';
    }

    public function isExpiredByDate(): bool
    {
        return $this->expires_at && $this->expires_at->isPast();
    }

    public function cancel($reason = null): void
    {
        $this->update([
            'status' => 'cancelled',
            'metadata' => array_merge($this->metadata ?? [], [
                'cancelled_at' => now()->toISOString(),
                'cancellation_reason' => $reason
            ])
        ]);
    }

    public function expire($reason = null): void
    {
        $this->update([
            'status' => 'expired',
            'metadata' => array_merge($this->metadata ?? [], [
                'expired_at' => now()->toISOString(),
                'expiration_reason' => $reason
            ])
        ]);
    }

    public function getMatchScoreDifference(): int
    {
        return ($this->override_match_score ?? 0) - ($this->original_match_score ?? 0);
    }

    public function getFormattedOverrideDate(): string
    {
        return $this->override_date->format('M d, Y \a\t g:i A');
    }

    public function getFormattedExpiryDate(): ?string
    {
        return $this->expires_at ? $this->expires_at->format('M d, Y \a\t g:i A') : null;
    }
}