<?php

namespace App\Traits;

use App\Models\ActivityLog;

trait LogsActivity
{
    /**
     * Log an activity
     */
    protected function logActivity(
        string $module,
        string $action,
        string $description,
        ?string $details = null,
        string $status = 'completed',
        array $metadata = []
    ): ActivityLog {
        return ActivityLog::create([
            'user_id' => auth()->id(),
            'user_type' => $this->getUserType(),
            'module' => $module,
            'action' => $action,
            'description' => $description,
            'details' => $details,
            'status' => $status,
            'metadata' => $metadata,
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
        ]);
    }

    /**
     * Get the user type for logging
     */
    private function getUserType(): string
    {
        $user = auth()->user();
        
        if (!$user) {
            return 'guest';
        }

        // Determine user type based on the user model or additional logic
        if (method_exists($user, 'getUserType')) {
            return $user->getUserType();
        }

        // Default user type
        return 'partner';
    }
}

