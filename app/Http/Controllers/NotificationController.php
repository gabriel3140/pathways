<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class NotificationController extends Controller
{
    /**
     * Get notifications for the current user
     */
    public function index(Request $request): JsonResponse
    {
        $userType = $request->input('user_type', 'partner'); // Default to partner
        $userId = $request->input('user_id'); // Optional user ID filter
        
        $query = Notification::forUserType($userType)
            ->orderBy('created_at', 'desc');

        // If user_id is provided, filter by it
        if ($userId) {
            $query->where('user_id', $userId);
        }

        // If no specific user_id, get all notifications for the user type
        // This allows admins to see all notifications

        $notifications = $query->limit(50)->get();

        $formattedNotifications = $notifications->map(function ($notification) {
            return [
                'id' => $notification->id,
                'type' => $notification->type,
                'title' => $notification->title,
                'message' => $notification->message,
                'priority' => $notification->priority,
                'is_read' => $notification->is_read,
                'read_at' => $notification->read_at?->toISOString(),
                'created_at' => $notification->created_at->toISOString(),
                'data' => $notification->data,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $formattedNotifications,
            'unread_count' => $notifications->where('is_read', false)->count(),
        ]);
    }

    /**
     * Mark notification as read
     */
    public function markAsRead($id): JsonResponse
    {
        $notification = Notification::findOrFail($id);
        $notification->markAsRead();

        return response()->json([
            'success' => true,
            'message' => 'Notification marked as read',
        ]);
    }

    /**
     * Mark all notifications as read for a user type
     */
    public function markAllAsRead(Request $request): JsonResponse
    {
        $userType = $request->input('user_type', 'partner');
        $userId = $request->input('user_id');

        $query = Notification::forUserType($userType)->unread();
        
        if ($userId) {
            $query->where('user_id', $userId);
        }

        $updatedCount = $query->update([
            'is_read' => true,
            'read_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => "Marked {$updatedCount} notifications as read",
            'updated_count' => $updatedCount,
        ]);
    }

    /**
     * Get notification statistics
     */
    public function statistics(Request $request): JsonResponse
    {
        $userType = $request->input('user_type', 'partner');
        $userId = $request->input('user_id');

        $query = Notification::forUserType($userType);
        
        if ($userId) {
            $query->where('user_id', $userId);
        }

        $total = $query->count();
        $unread = $query->clone()->unread()->count();
        $byPriority = $query->clone()->unread()
            ->selectRaw('priority, count(*) as count')
            ->groupBy('priority')
            ->get()
            ->pluck('count', 'priority');

        return response()->json([
            'success' => true,
            'data' => [
                'total' => $total,
                'unread' => $unread,
                'by_priority' => $byPriority,
            ],
        ]);
    }

    /**
     * Create a new notification
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'user_id' => 'nullable|integer',
            'user_type' => 'required|string|max:255',
            'type' => 'required|string|max:255',
            'title' => 'required|string|max:255',
            'message' => 'required|string',
            'data' => 'nullable|json',
            'priority' => 'nullable|string|in:low,medium,high,urgent',
        ]);

        $notification = Notification::create([
            'user_id' => $validated['user_id'],
            'user_type' => $validated['user_type'],
            'type' => $validated['type'],
            'title' => $validated['title'],
            'message' => $validated['message'],
            'data' => $validated['data'] ? json_decode($validated['data'], true) : null,
            'priority' => $validated['priority'] ?? 'medium',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Notification created successfully',
            'data' => $notification,
        ], 201);
    }
}