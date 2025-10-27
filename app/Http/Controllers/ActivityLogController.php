<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ActivityLogController extends Controller
{
    /**
     * Get activity logs with optional filtering
     */
    public function index(Request $request): JsonResponse
    {
        $query = ActivityLog::with('user')->orderBy('created_at', 'desc');

        // Filter by module if provided
        if ($request->has('module') && $request->module !== 'all') {
            $query->where('module', $request->module);
        }

        // Filter by status if provided
        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        // Filter by user if provided
        if ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        // Filter by user type if provided
        if ($request->has('user_type')) {
            $query->where('user_type', $request->user_type);
        }

        // Search functionality
        if ($request->has('search') && !empty($request->search)) {
            $searchTerm = $request->search;
            $query->where(function ($q) use ($searchTerm) {
                $q->where('action', 'like', "%{$searchTerm}%")
                  ->orWhere('description', 'like', "%{$searchTerm}%")
                  ->orWhere('details', 'like', "%{$searchTerm}%");
            });
        }

        // Limit results (pagination)
        $limit = $request->get('limit', 50);
        $activities = $query->limit($limit)->get();

        // Format the response
        $formattedActivities = $activities->map(function ($activity) {
            return [
                'id' => $activity->id,
                'module' => $activity->module,
                'action' => $activity->action,
                'description' => $activity->description,
                'details' => $activity->details,
                'status' => $activity->status,
                'timestamp' => $activity->created_at->toISOString(),
                'user' => $activity->user ? [
                    'id' => $activity->user->id,
                    'name' => $activity->user->name ?? $activity->user->email,
                    'type' => $activity->user_type,
                ] : null,
                'metadata' => $activity->metadata,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $formattedActivities,
            'total' => ActivityLog::count(),
        ]);
    }

    /**
     * Get activity statistics
     */
    public function statistics(): JsonResponse
    {
        $total = ActivityLog::count();
        $completed = ActivityLog::where('status', 'completed')->count();
        $pending = ActivityLog::where('status', 'pending')->count();
        $failed = ActivityLog::where('status', 'failed')->count();

        // Get recent activities count (last 7 days)
        $recent = ActivityLog::where('created_at', '>=', now()->subDays(7))->count();

        // Get activities by module
        $byModule = ActivityLog::selectRaw('module, COUNT(*) as count')
            ->groupBy('module')
            ->orderBy('count', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'total' => $total,
                'completed' => $completed,
                'pending' => $pending,
                'failed' => $failed,
                'recent' => $recent,
                'by_module' => $byModule,
            ],
        ]);
    }

    /**
     * Create a new activity log entry
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'module' => 'required|string|max:255',
            'action' => 'required|string|max:255',
            'description' => 'required|string|max:255',
            'details' => 'nullable|string',
            'status' => 'in:completed,pending,failed',
            'metadata' => 'nullable|array',
        ]);

        $activity = ActivityLog::create([
            'user_id' => auth()->id(),
            'user_type' => auth()->user() ? get_class(auth()->user()) : 'guest',
            'module' => $validated['module'],
            'action' => $validated['action'],
            'description' => $validated['description'],
            'details' => $validated['details'] ?? null,
            'status' => $validated['status'] ?? 'completed',
            'metadata' => $validated['metadata'] ?? null,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return response()->json([
            'success' => true,
            'data' => $activity,
        ], 201);
    }
}