<?php

namespace App\Http\Controllers;

use App\Mail\PartnershipExpirationMail;
use App\Mail\PartnerWelcomeMail;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;

class PartnershipExpirationController extends Controller
{
    /**
     * Send expiration notification email to partner
     */
    public function sendExpirationNotification(Request $request): JsonResponse
    {
        try {
            // Validate the request
            $validated = $request->validate([
                'to' => 'required|email',
                'partnerName' => 'required|string',
                'expiryDate' => 'required|string',
                'daysUntilExpiry' => 'required|integer',
                'corporateName' => 'required|string',
                'initials' => 'required|string',
                'partnershipCategory' => 'required|string',
                'description' => 'required|string',
            ]);

            // Log the notification attempt
            Log::info('Sending partnership expiration notification', [
                'to' => $validated['to'],
                'partner' => $validated['corporateName'],
                'days_until_expiry' => $validated['daysUntilExpiry']
            ]);

            // Send the email
            Mail::to($validated['to'])->send(new PartnershipExpirationMail(
                $validated['partnerName'],
                $validated['expiryDate'],
                $validated['daysUntilExpiry'],
                $validated['corporateName'],
                $validated['initials'],
                $validated['partnershipCategory'],
                $validated['description']
            ));

            return response()->json([
                'success' => true,
                'message' => 'Expiration notification sent successfully',
            ], 200);

        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation error sending expiration notification', [
                'errors' => $e->errors()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);

        } catch (\Exception $e) {
            Log::error('Error sending expiration notification', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to send expiration notification',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Send bulk expiration notifications for all expiring partners
     */
    public function sendBulkExpirationNotifications(Request $request): JsonResponse
    {
        try {
            // Validate the request
            $validated = $request->validate([
                'partners' => 'required|array',
                'partners.*.email' => 'required|email',
                'partners.*.partnerName' => 'required|string',
                'partners.*.expiryDate' => 'required|string',
                'partners.*.daysUntilExpiry' => 'required|integer',
                'partners.*.corporateName' => 'required|string',
                'partners.*.initials' => 'required|string',
                'partners.*.partnershipCategory' => 'required|string',
                'partners.*.description' => 'required|string',
            ]);

            $sentCount = 0;
            $failedCount = 0;

            foreach ($validated['partners'] as $partner) {
                try {
                    Mail::to($partner['email'])->send(new PartnershipExpirationMail(
                        $partner['partnerName'],
                        $partner['expiryDate'],
                        $partner['daysUntilExpiry'],
                        $partner['corporateName'],
                        $partner['initials'],
                        $partner['partnershipCategory'],
                        $partner['description']
                    ));
                    $sentCount++;
                } catch (\Exception $e) {
                    Log::error('Failed to send notification to partner', [
                        'email' => $partner['email'],
                        'error' => $e->getMessage()
                    ]);
                    $failedCount++;
                }
            }

            return response()->json([
                'success' => true,
                'message' => "Bulk notifications sent: {$sentCount} successful, {$failedCount} failed",
                'sent' => $sentCount,
                'failed' => $failedCount
            ], 200);

        } catch (\Exception $e) {
            Log::error('Error sending bulk expiration notifications', [
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to send bulk expiration notifications',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Send welcome email to newly added partner
     */
    public function sendPartnerWelcome(Request $request): JsonResponse
    {
        try {
            // Validate the request
            $validated = $request->validate([
                'to' => 'required|email',
                'partnerName' => 'required|string',
                'corporateName' => 'required|string',
                'initials' => 'required|string',
                'partnershipCategory' => 'required|string',
                'industryType' => 'required|string',
                'description' => 'required|string',
                'effectivityPeriod' => 'required|string',
                'dateSigned' => 'required|string',
                'expiryDate' => 'required|string',
                'status' => 'required|string',
            ]);

            // Log the welcome email attempt
            Log::info('Sending partner welcome email', [
                'to' => $validated['to'],
                'partner' => $validated['corporateName']
            ]);

            // Send the email
            Mail::to($validated['to'])->send(new PartnerWelcomeMail(
                $validated['partnerName'],
                $validated['corporateName'],
                $validated['initials'],
                $validated['partnershipCategory'],
                $validated['industryType'],
                $validated['description'],
                $validated['effectivityPeriod'],
                $validated['dateSigned'],
                $validated['expiryDate'],
                $validated['status']
            ));

            return response()->json([
                'success' => true,
                'message' => 'Welcome email sent successfully',
            ], 200);

        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation error sending welcome email', [
                'errors' => $e->errors()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);

        } catch (\Exception $e) {
            Log::error('Error sending welcome email', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to send welcome email',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}

