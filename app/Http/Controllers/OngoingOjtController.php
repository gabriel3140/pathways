<?php

namespace App\Http\Controllers;

use App\Models\OngoingOjt;
use App\Models\Application;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\JsonResponse;

class OngoingOjtController extends Controller
{
    /**
     * Get all ongoing OJT records for coordinators/admins
     */
    public function getAllOngoingOjts(Request $request): JsonResponse
    {
        try {
            $ongoingOjts = OngoingOjt::with(['student', 'partner', 'application'])
                ->orderBy('created_at', 'desc')
                ->get();
            
            return response()->json([
                'success' => true,
                'data' => $ongoingOjts
            ]);
            
        } catch (\Exception $e) {
            \Log::error('Error fetching all ongoing OJTs', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch ongoing OJT records'
            ], 500);
        }
    }

    /**
     * Get ongoing OJT records for partners
     */
    public function getPartnerOngoingOjts(Request $request): JsonResponse
    {
        try {
            $user = Auth::user();
            $partnerId = null;
            
            // Get partner ID based on user type
            if ($user instanceof \App\Models\PartnerLogin) {
                $partner = \App\Models\Partner::where('name', $user->name)
                    ->orWhere('corporate_name', $user->company)
                    ->first();
                $partnerId = $partner ? $partner->id : null;
            }
            
            if (!$partnerId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Partner not found'
                ], 404);
            }
            
            $ongoingOjts = OngoingOjt::with(['student', 'application'])
                ->where('partner_id', $partnerId)
                ->orderBy('created_at', 'desc')
                ->get();
            
            return response()->json([
                'success' => true,
                'data' => $ongoingOjts
            ]);
            
        } catch (\Exception $e) {
            \Log::error('Error fetching partner ongoing OJTs', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch ongoing OJT records'
            ], 500);
        }
    }
    
    /**
     * Get ongoing OJT records for students
     */
    public function getStudentOngoingOjts(Request $request, $studentId): JsonResponse
    {
        try {
            $ongoingOjts = OngoingOjt::with(['partner', 'application'])
                ->where('student_id', $studentId)
                ->orderBy('created_at', 'desc')
                ->get();
            
            return response()->json([
                'success' => true,
                'data' => $ongoingOjts
            ]);
            
        } catch (\Exception $e) {
            \Log::error('Error fetching student ongoing OJTs', [
                'student_id' => $studentId,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch ongoing OJT records'
            ], 500);
        }
    }
    
    /**
     * Update ongoing OJT status (mark as completed)
     */
    public function updateStatus(Request $request, $id): JsonResponse
    {
        try {
            $ongoingOjt = OngoingOjt::findOrFail($id);
            $oldStatus = $ongoingOjt->status;
            
            $validated = $request->validate([
                'status' => 'required|in:in_progress,completed,terminated',
                'notes' => 'nullable|string',
                'actual_end_date' => 'nullable|date',
                'hours_completed' => 'nullable|integer|min:0'
            ]);
            
            $ongoingOjt->update([
                'status' => $validated['status'],
                'notes' => $validated['notes'] ?? $ongoingOjt->notes,
                'actual_end_date' => $validated['actual_end_date'] ?? ($validated['status'] === 'completed' ? now()->toDateString() : null),
                'hours_completed' => $validated['hours_completed'] ?? $ongoingOjt->hours_completed,
                'updated_by' => Auth::id()
            ]);
            
            // Create notification for student when OJT is completed
            if ($validated['status'] === 'completed' && $oldStatus !== 'completed') {
                $this->createCompletionNotification($ongoingOjt);
                $this->createEvaluationNotifications($ongoingOjt);
            }
            
            return response()->json([
                'success' => true,
                'data' => $ongoingOjt->fresh()
            ]);
            
        } catch (\Exception $e) {
            \Log::error('Error updating ongoing OJT status', [
                'id' => $id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to update OJT status'
            ], 500);
        }
    }
    
    /**
     * Create notification for student when OJT is completed
     */
    private function createCompletionNotification($ongoingOjt)
    {
        try {
            Notification::createForUser(
                $ongoingOjt->student_id,
                'student',
                'ojt_completed',
                'OJT Program Completed! 🎓',
                "Congratulations! Your OJT program at {$ongoingOjt->company_name} has been completed. You have successfully finished your {$ongoingOjt->position} position.",
                [
                    'ojt_id' => $ongoingOjt->id,
                    'company' => $ongoingOjt->company_name,
                    'position' => $ongoingOjt->position,
                    'completed_date' => $ongoingOjt->actual_end_date,
                    'hours_completed' => $ongoingOjt->hours_completed,
                    'redirect_to' => '/student-ongoing-ojt'
                ],
                'high'
            );
        } catch (\Throwable $e) {
            \Log::error('Failed to create OJT completion notification', [
                'ojt_id' => $ongoingOjt->id,
                'student_id' => $ongoingOjt->student_id,
                'error' => $e->getMessage()
            ]);
        }
    }
    
    /**
     * Create notifications for admin and coordinator when OJT is completed
     */
    private function createEvaluationNotifications($ongoingOjt)
    {
        try {
            $studentName = $ongoingOjt->student ? ($ongoingOjt->student->full_name ?: $ongoingOjt->student_id) : $ongoingOjt->student_id;
            
            // Create notification for SuperAdmin (AILPO)
            Notification::createForUser(
                1, // Assuming SuperAdmin user ID is 1
                'superadmin',
                'ojt_completed_for_evaluation',
                'OJT Completed - Evaluation Required 📊',
                "Student {$studentName} has completed their OJT at {$ongoingOjt->company_name}. Partner evaluation is now available for review.",
                [
                    'ojt_id' => $ongoingOjt->id,
                    'student_id' => $ongoingOjt->student_id,
                    'company' => $ongoingOjt->company_name,
                    'position' => $ongoingOjt->position,
                    'completed_date' => $ongoingOjt->actual_end_date,
                    'hours_completed' => $ongoingOjt->hours_completed,
                    'redirect_to' => '/evaluation-feedback'
                ],
                'medium'
            );
            
            // Create notification for OJT Coordinator (Admin)
            Notification::createForUser(
                2, // Assuming OJT Coordinator user ID is 2
                'admin',
                'ojt_completed_for_evaluation',
                'OJT Completed - Evaluation Required 📊',
                "Student {$studentName} has completed their OJT at {$ongoingOjt->company_name}. Partner evaluation is now available for review.",
                [
                    'ojt_id' => $ongoingOjt->id,
                    'student_id' => $ongoingOjt->student_id,
                    'company' => $ongoingOjt->company_name,
                    'position' => $ongoingOjt->position,
                    'completed_date' => $ongoingOjt->actual_end_date,
                    'hours_completed' => $ongoingOjt->hours_completed,
                    'redirect_to' => '/A_evaluation_feedback'
                ],
                'medium'
            );
            
        } catch (\Throwable $e) {
            \Log::error('Failed to create evaluation notifications', [
                'ojt_id' => $ongoingOjt->id,
                'student_id' => $ongoingOjt->student_id,
                'error' => $e->getMessage()
            ]);
        }
    }
    
    /**
     * Get ongoing OJT statistics
     */
    public function getStatistics(Request $request): JsonResponse
    {
        try {
            $user = Auth::user();
            $partnerId = null;
            
            // Get partner ID if user is a partner
            if ($user instanceof \App\Models\PartnerLogin) {
                $partner = \App\Models\Partner::where('name', $user->name)
                    ->orWhere('corporate_name', $user->company)
                    ->first();
                $partnerId = $partner ? $partner->id : null;
            }
            
            $query = OngoingOjt::query();
            if ($partnerId) {
                $query->where('partner_id', $partnerId);
            }
            
            $total = $query->count();
            $inProgress = $query->where('status', 'in_progress')->count();
            $completed = $query->where('status', 'completed')->count();
            $terminated = $query->where('status', 'terminated')->count();
            
            return response()->json([
                'success' => true,
                'data' => [
                    'total' => $total,
                    'in_progress' => $inProgress,
                    'completed' => $completed,
                    'terminated' => $terminated
                ]
            ]);
            
        } catch (\Exception $e) {
            \Log::error('Error fetching OJT statistics', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch statistics'
            ], 500);
        }
    }
}
