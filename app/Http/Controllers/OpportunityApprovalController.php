<?php

namespace App\Http\Controllers;

use App\Models\ImmersionOpportunity;
use App\Models\OpportunityApproval;
use App\Models\User;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class OpportunityApprovalController extends Controller
{
    /**
     * Get opportunities pending approval for the current reviewer
     */
    public function pending(Request $request)
    {
        // For now, we'll return all pending opportunities since we don't have proper session auth
        // TODO: Implement proper authentication when the session system is ready
        
        // Get all pending opportunities
        $opportunities = ImmersionOpportunity::with(['ojtApproval', 'ailpoApproval', 'partner'])
            ->where('approval_status', 'pending')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $opportunities->values()
        ]);
    }

    /**
     * Get all opportunities with their approval status for the current reviewer
     */
    public function index(Request $request)
    {
        $opportunities = ImmersionOpportunity::with(['ojtApproval', 'ailpoApproval', 'partner'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($opportunity) {
                // For now, show both approvals
                $opportunity->my_approval = null; // Will be determined by frontend based on user role
                return $opportunity;
            });

        return response()->json([
            'success' => true,
            'data' => $opportunities
        ]);
    }

    /**
     * Show a specific opportunity for review
     */
    public function show($id)
    {
        $opportunity = ImmersionOpportunity::with(['ojtApproval', 'ailpoApproval', 'partner'])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $opportunity
        ]);
    }

    /**
     * Approve an opportunity
     */
    public function approve(Request $request, $id)
    {
        // Debug: Log the request data
        \Log::info('Approval request received', [
            'id' => $id,
            'method' => $request->method(),
            'content_type' => $request->header('Content-Type'),
            'content' => $request->getContent(),
            'all_data' => $request->all(),
            'json_data' => $request->json()->all(),
            'reviewer_role_raw' => $request->input('reviewer_role'),
        ]);
        
        // If request data is empty but we have JSON content, parse it manually
        if (empty($request->all()) && $request->getContent()) {
            $jsonData = json_decode($request->getContent(), true);
            if ($jsonData) {
                $request->merge($jsonData);
            }
        }
        
        $request->validate([
            'review_notes' => 'nullable|string|max:1000',
            'reviewer_role' => 'required|string'
        ]);

        $opportunity = ImmersionOpportunity::findOrFail($id);
        
        // Normalize the reviewer role
        $normalizedRole = $request->reviewer_role;
        \Log::info('Role normalization', [
            'original_role' => $normalizedRole,
            'normalized_role' => $this->normalizeRole($normalizedRole)
        ]);
        $normalizedRole = $this->normalizeRole($normalizedRole);
        
        if (!$normalizedRole) {
            \Log::error('Invalid reviewer role', [
                'provided_role' => $request->reviewer_role,
                'all_request_data' => $request->all()
            ]);
            return response()->json([
                'success' => false,
                'message' => 'Invalid reviewer role. Must be OJT Coordinator, AILPO, or Super Admin.'
            ], 422);
        }

        // Handle Super Admin approval - approve as AILPO only (since only AILPO approval is needed)
        if ($normalizedRole === 'Super Admin') {
            $ailpo = User::where('role', 'AILPO')->first();
            
            if (!$ailpo) {
                return response()->json([
                    'success' => false,
                    'message' => 'AILPO not found in system.'
                ], 404);
            }

            // Create approval record for AILPO only
            $ailpoApproval = OpportunityApproval::updateOrCreate(
                [
                    'immersion_opportunity_id' => $opportunity->id,
                    'reviewer_role' => 'AILPO'
                ],
                [
                    'reviewer_id' => $ailpo->id,
                    'status' => 'approved',
                    'review_notes' => $request->review_notes . ' (Approved by Super Admin)',
                    'reviewed_at' => now(),
                ]
            );
        } else {
            // Regular approval for OJT Coordinator or AILPO
            $reviewer = User::where('role', $normalizedRole)->first();
            if (!$reviewer) {
                return response()->json([
                    'success' => false,
                    'message' => "No {$normalizedRole} found"
                ], 404);
            }

            // Create or update approval record
            $approval = OpportunityApproval::updateOrCreate(
                [
                    'immersion_opportunity_id' => $opportunity->id,
                    'reviewer_role' => $normalizedRole
                ],
                [
                    'reviewer_id' => $reviewer->id,
                    'status' => 'approved',
                    'review_notes' => $request->review_notes,
                    'reviewed_at' => now(),
                ]
            );
        }

        // Check if both reviewers have approved
        $opportunity->checkApprovalStatus();

        // If approved, notify partner (you can implement email notification here)
        if ($opportunity->isApproved()) {
            $this->notifyPartner($opportunity, 'approved');
        }

        return response()->json([
            'success' => true,
            'message' => 'Opportunity approved successfully',
            'data' => $opportunity->fresh(['ojtApproval', 'ailpoApproval', 'partner'])
        ]);
    }

    /**
     * Reject an opportunity
     */
    public function reject(Request $request, $id)
    {
        // If request data is empty but we have JSON content, parse it manually
        if (empty($request->all()) && $request->getContent()) {
            $jsonData = json_decode($request->getContent(), true);
            if ($jsonData) {
                $request->merge($jsonData);
            }
        }
        
        $request->validate([
            'rejection_reason' => 'required|string|max:1000',
            'review_notes' => 'nullable|string|max:1000',
            'reviewer_role' => 'required|string'
        ]);

        $opportunity = ImmersionOpportunity::findOrFail($id);
        
        // Normalize the reviewer role
        $normalizedRole = $this->normalizeRole($request->reviewer_role);
        
        if (!$normalizedRole) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid reviewer role. Must be OJT Coordinator, AILPO, or Super Admin.'
            ], 422);
        }

        // Handle Super Admin rejection - reject as AILPO only (since only AILPO approval is needed)
        if ($normalizedRole === 'Super Admin') {
            $ailpo = User::where('role', 'AILPO')->first();
            
            if (!$ailpo) {
                return response()->json([
                    'success' => false,
                    'message' => 'AILPO not found in system.'
                ], 404);
            }

            // Create rejection record for AILPO only
            $ailpoApproval = OpportunityApproval::updateOrCreate(
                [
                    'immersion_opportunity_id' => $opportunity->id,
                    'reviewer_role' => 'AILPO'
                ],
                [
                    'reviewer_id' => $ailpo->id,
                    'status' => 'rejected',
                    'rejection_reason' => $request->rejection_reason . ' (Rejected by Super Admin)',
                    'review_notes' => $request->review_notes . ' (Rejected by Super Admin)',
                    'reviewed_at' => now(),
                ]
            );
        } else {
            // Regular rejection for OJT Coordinator or AILPO
            $reviewer = User::where('role', $normalizedRole)->first();
            if (!$reviewer) {
                return response()->json([
                    'success' => false,
                    'message' => "No {$normalizedRole} found"
                ], 404);
            }

            // Create or update approval record
            $approval = OpportunityApproval::updateOrCreate(
                [
                    'immersion_opportunity_id' => $opportunity->id,
                    'reviewer_role' => $normalizedRole
                ],
                [
                    'reviewer_id' => $reviewer->id,
                    'status' => 'rejected',
                    'rejection_reason' => $request->rejection_reason,
                    'review_notes' => $request->review_notes,
                    'reviewed_at' => now(),
                ]
            );
        }

        // Update opportunity status to rejected
        $opportunity->checkApprovalStatus();

        // Notify partner
        $this->notifyPartner($opportunity, 'rejected');

        return response()->json([
            'success' => true,
            'message' => 'Opportunity rejected',
            'data' => $opportunity->fresh(['ojtApproval', 'ailpoApproval', 'partner'])
        ]);
    }

    /**
     * Get approval statistics for dashboard
     */
    public function statistics(Request $request)
    {
        $totalPending = ImmersionOpportunity::where('approval_status', 'pending')->count();
        
        // Get the current user's role from the request
        $reviewerRole = $request->input('reviewer_role');
        
        // If no role provided, try to get from user data
        if (!$reviewerRole) {
            $userData = $request->input('user_data');
            if ($userData && isset($userData['role'])) {
                $reviewerRole = $userData['role'];
            }
        }
        
        // Normalize the role
        $normalizedRole = $this->normalizeRole($reviewerRole);
        
        // If it's Super Admin, count opportunities that are approved (since Super Admin approves as both roles)
        if ($normalizedRole === 'Super Admin') {
            $myPending = ImmersionOpportunity::where('approval_status', 'pending')->count();
            $myApproved = ImmersionOpportunity::where('approval_status', 'approved')->count();
            $myRejected = ImmersionOpportunity::where('approval_status', 'rejected')->count();
        } else {
            // For specific roles, count their individual approval records
            $myPending = OpportunityApproval::where('reviewer_role', $normalizedRole)
                ->where('status', 'pending')->count();
            $myApproved = OpportunityApproval::where('reviewer_role', $normalizedRole)
                ->where('status', 'approved')->count();
            $myRejected = OpportunityApproval::where('reviewer_role', $normalizedRole)
                ->where('status', 'rejected')->count();
        }

        return response()->json([
            'success' => true,
            'data' => [
                'total_pending' => $totalPending,
                'my_pending' => $myPending,
                'my_approved' => $myApproved,
                'my_rejected' => $myRejected,
            ]
        ]);
    }

    /**
     * Create approval records when a new opportunity is submitted
     */
    public static function createApprovalRecords(ImmersionOpportunity $opportunity)
    {
        // Create approval records for both OJT Coordinator and AILPO
        $ojtCoordinator = User::where('role', 'OJT Coordinator')->first();
        $ailpo = User::where('role', 'AILPO')->first();

        if ($ojtCoordinator) {
            OpportunityApproval::create([
                'immersion_opportunity_id' => $opportunity->id,
                'reviewer_id' => $ojtCoordinator->id,
                'reviewer_role' => 'OJT Coordinator',
                'status' => 'pending',
            ]);
        }

        if ($ailpo) {
            OpportunityApproval::create([
                'immersion_opportunity_id' => $opportunity->id,
                'reviewer_id' => $ailpo->id,
                'reviewer_role' => 'AILPO',
                'status' => 'pending',
            ]);
        }
    }

    /**
     * Notify partner about approval status
     */
    private function notifyPartner(ImmersionOpportunity $opportunity, $status)
    {
        if ($opportunity->partner_id) {
            $partner = User::find($opportunity->partner_id);
            if ($partner) {
                $title = $status === 'approved' 
                    ? 'Opportunity Approved' 
                    : 'Opportunity Rejected';
                    
                $message = $status === 'approved'
                    ? "Your immersion opportunity '{$opportunity->position}' at {$opportunity->company_name} has been approved and is now visible to students."
                    : "Your immersion opportunity '{$opportunity->position}' at {$opportunity->company_name} has been rejected. Please check the rejection reason and resubmit if needed.";
                
                $priority = $status === 'approved' ? 'medium' : 'high';
                
                Notification::createForUser(
                    $partner->id,
                    'Partner',
                    'opportunity_' . $status,
                    $title,
                    $message,
                    [
                        'opportunity_id' => $opportunity->id,
                        'company_name' => $opportunity->company_name,
                        'position' => $opportunity->position,
                        'status' => $status
                    ],
                    $priority
                );
            }
        }
        
        // Also log it for debugging
        \Log::info("Partner notification: Opportunity {$opportunity->id} has been {$status}");
    }

    /**
     * Normalize role string to match database values
     */
    private function normalizeRole($role)
    {
        if (!$role) {
            return null;
        }

        $role = trim($role);
        
        // Handle different variations of OJT Coordinator
        if (preg_match('/ojt\s*coordinator/i', $role) || 
            preg_match('/ojt[-_]coordinator/i', $role) ||
            strtolower($role) === 'ojt coordinator' ||
            $role === 'OJT Coordinator') {
            return 'OJT Coordinator';
        }
        
        // Handle AILPO variations
        if (strtolower($role) === 'ailpo' || $role === 'AILPO') {
            return 'AILPO';
        }
        
        // Handle Super Admin - allow them to approve as both roles
        if (strtolower($role) === 'super admin' || $role === 'Super Admin') {
            return 'Super Admin'; // Special handling for Super Admin
        }
        
        return null;
    }
}