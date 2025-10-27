<?php

namespace App\Http\Controllers;

use App\Models\MOADocument;
use App\Models\Notification;
use App\Traits\LogsActivity;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MOAController extends Controller
{
    use LogsActivity;

    /**
     * Get documents for a specific partner or all documents for admin
     */
    public function index(Request $request): JsonResponse
    {
        $query = MOADocument::with(['partner', 'reviewer'])->orderBy('created_at', 'desc');

        // Filter by partner if specified
        if ($request->has('partner_id')) {
            $query->where('partner_id', $request->partner_id);
        }

        // Filter by status if specified
        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        // Filter by document type if specified
        if ($request->has('document_type') && $request->document_type !== 'all') {
            $query->where('document_type', $request->document_type);
        }

        $moaDocuments = $query->get();

        $formattedDocuments = $moaDocuments->map(function ($document) {
            return [
                'id' => $document->id,
                'document_type' => $document->document_type ?? 'MOA/MOU',
                'file_name' => $document->file_name,
                'original_name' => $document->original_name,
                'file_size' => $document->formatted_file_size,
                'file_type' => $document->file_type,
                'status' => $document->status,
                'feedback' => $document->feedback,
                'upload_date' => $document->created_at->toISOString(),
                'reviewed_at' => $document->reviewed_at?->toISOString(),
                'partner' => $document->partner ? [
                    'id' => $document->partner->id,
                    'name' => $document->partner->name ?? $document->partner->email,
                    'email' => $document->partner->email,
                ] : null,
                'reviewer' => $document->reviewer ? [
                    'id' => $document->reviewer->id,
                    'name' => $document->reviewer->name ?? $document->reviewer->email,
                ] : null,
                'file_url' => $document->file_url,
                'metadata' => $document->metadata,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $formattedDocuments,
        ]);
    }

    /**
     * Upload a new document (MOA/MOU, Partner Brief, Endorsement Form, etc.)
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'moa_file' => 'required|file|mimes:pdf,doc,docx|max:10240', // 10MB max
            'document_type' => 'nullable|string|in:MOA/MOU,Partner Brief,Endorsement Form,Confirmation of Activity,Other',
        ]);

        try {
            $file = $validated['moa_file'];
            $originalName = $file->getClientOriginalName();
            $fileName = Str::uuid() . '.' . $file->getClientOriginalExtension();
            $filePath = $file->storeAs('moa-documents', $fileName, 'public');

            $moaDocument = MOADocument::create([
                'partner_id' => auth()->id(), // Assuming partner is authenticated
                'document_type' => $validated['document_type'] ?? 'MOA/MOU',
                'file_name' => $fileName,
                'original_name' => $originalName,
                'file_path' => $filePath,
                'file_size' => $file->getSize(),
                'file_type' => $file->getMimeType(),
                'status' => 'pending',
                'metadata' => [
                    'upload_ip' => $request->ip(),
                    'user_agent' => $request->userAgent(),
                ],
            ]);

            // Notify AILPO about the new MOA upload
            $this->notifyAILPO($moaDocument);

            // Log the activity
            $this->logActivity(
                'MOA Upload',
                'Uploaded MOA document',
                $originalName,
                "MOA document uploaded and awaiting review",
                'completed',
                [
                    'moa_id' => $moaDocument->id,
                    'file_name' => $originalName,
                    'file_size' => $moaDocument->file_size,
                ]
            );

            return response()->json([
                'success' => true,
                'message' => 'MOA document uploaded successfully',
                'data' => [
                    'id' => $moaDocument->id,
                    'file_name' => $originalName,
                    'status' => 'pending',
                    'upload_date' => $moaDocument->created_at->toISOString(),
                ],
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to upload MOA document: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update MOA document status (for admin review)
     */
    public function update(Request $request, $id): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:approved,rejected,needs_revision',
            'feedback' => 'nullable|string|max:1000',
        ]);

        $moaDocument = MOADocument::findOrFail($id);
        $oldStatus = $moaDocument->status;

        $moaDocument->update([
            'status' => $validated['status'],
            'feedback' => $validated['feedback'] ?? null,
            'reviewed_by' => auth()->id(),
            'reviewed_at' => now(),
        ]);

        // Create notification for the partner
        if ($moaDocument->partner_id) {
            switch($validated['status']) {
                case 'approved':
                    $priority = 'success';
                    $notificationType = 'moa_approved';
                    $notificationTitle = 'MOA Approved';
                    $notificationMessage = "Your MOA document '{$moaDocument->original_name}' has been approved and is now active.";
                    break;
                case 'rejected':
                    $priority = 'high';
                    $notificationType = 'moa_rejected';
                    $notificationTitle = 'MOA Rejected';
                    $notificationMessage = "Your MOA document '{$moaDocument->original_name}' has been rejected. Please review the feedback and resubmit if needed.";
                    break;
                case 'needs_revision':
                    $priority = 'medium';
                    $notificationType = 'moa_needs_revision';
                    $notificationTitle = 'MOA Needs Revision';
                    $notificationMessage = "Your MOA document '{$moaDocument->original_name}' needs revision. Please review the feedback and make the necessary changes.";
                    break;
                default:
                    $priority = 'medium';
                    $notificationType = 'moa_status_update';
                    $notificationTitle = 'MOA Status Updated';
                    $notificationMessage = "The status of your MOA document '{$moaDocument->original_name}' has been updated.";
                    break;
            }

            Notification::createForUser(
                $moaDocument->partner_id,
                'partner',
                $notificationType,
                $notificationTitle,
                $notificationMessage,
                [
                    'moa_id' => $moaDocument->id,
                    'moa_name' => $moaDocument->original_name,
                    'status' => $validated['status'],
                    'feedback' => $validated['feedback'],
                ],
                $priority
            );
        }

        // Log the activity
        $this->logActivity(
            'MOA Review',
            'Reviewed MOA document',
            $moaDocument->original_name,
            "MOA status changed from {$oldStatus} to {$validated['status']}",
            'completed',
            [
                'moa_id' => $moaDocument->id,
                'old_status' => $oldStatus,
                'new_status' => $validated['status'],
                'partner_id' => $moaDocument->partner_id,
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'MOA document status updated successfully',
            'data' => $moaDocument->fresh(['partner', 'reviewer']),
        ]);
    }

    /**
     * Download MOA document
     */
    public function download($id): \Symfony\Component\HttpFoundation\BinaryFileResponse
    {
        $moaDocument = MOADocument::findOrFail($id);
        $filePath = storage_path('app/public/' . $moaDocument->file_path);

        if (!file_exists($filePath)) {
            abort(404, 'File not found');
        }

        return response()->download($filePath, $moaDocument->original_name);
    }

    /**
     * Delete MOA document
     */
    public function destroy($id): JsonResponse
    {
        $moaDocument = MOADocument::findOrFail($id);

        // Delete file from storage
        if (Storage::disk('public')->exists($moaDocument->file_path)) {
            Storage::disk('public')->delete($moaDocument->file_path);
        }

        $moaDocument->delete();

        // Log the activity
        $this->logActivity(
            'MOA Upload',
            'Deleted MOA document',
            $moaDocument->original_name,
            "MOA document deleted from system",
            'completed',
            [
                'moa_id' => $moaDocument->id,
                'partner_id' => $moaDocument->partner_id,
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'MOA document deleted successfully',
        ]);
    }

    /**
     * Get MOA statistics
     */
    public function statistics(): JsonResponse
    {
        $total = MOADocument::count();
        $pending = MOADocument::where('status', 'pending')->count();
        $approved = MOADocument::where('status', 'approved')->count();
        $rejected = MOADocument::where('status', 'rejected')->count();
        $needsRevision = MOADocument::where('status', 'needs_revision')->count();

        return response()->json([
            'success' => true,
            'data' => [
                'total' => $total,
                'pending' => $pending,
                'approved' => $approved,
                'rejected' => $rejected,
                'needs_revision' => $needsRevision,
            ],
        ]);
    }

    /**
     * Notify AILPO about new MOA upload
     */
    private function notifyAILPO(MOADocument $moaDocument)
    {
        // Get the partner information
        $partner = \App\Models\User::find($moaDocument->partner_id);
        $partnerName = $partner ? $partner->name : 'Unknown Partner';
        $partnerCompany = $partner ? ($partner->company ?? 'N/A') : 'N/A';

        // Notify all AILPO users
        $ailpoUsers = \App\Models\User::where('role', 'AILPO')->get();
        
        foreach ($ailpoUsers as $ailpo) {
            Notification::createForUser(
                $ailpo->id,
                'AILPO',
                'new_moa_upload',
                'New MOA Document Uploaded',
                "Partner '{$partnerName}' from {$partnerCompany} has uploaded a new MOA document '{$moaDocument->original_name}' for review.",
                [
                    'moa_id' => $moaDocument->id,
                    'partner_id' => $moaDocument->partner_id,
                    'partner_name' => $partnerName,
                    'partner_company' => $partnerCompany,
                    'file_name' => $moaDocument->original_name,
                    'file_size' => $moaDocument->formatted_file_size,
                    'upload_date' => $moaDocument->created_at->toISOString(),
                ],
                'high' // High priority for MOA uploads
            );
        }
    }
}