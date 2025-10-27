<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use App\Models\PartnerLogin;

class PartnerAuthController extends Controller
{
    public function login(Request $request)
    {
        try {
            \Log::info('Partner login attempt', [
                'email' => $request->input('email'),
                'has_password' => !empty($request->input('password')),
                'all_data' => $request->all()
            ]);

            $request->validate([
                'email' => 'required|email',
                'password' => 'required',
            ]);

            // First, check the partner_logins table (primary authentication)
            $partner = PartnerLogin::where('email', $request->email)->first();
            
            \Log::info('Partner lookup', [
                'found' => $partner !== null,
                'status' => $partner ? $partner->status : 'N/A'
            ]);

            if ($partner) {
                $passwordMatch = Hash::check($request->password, $partner->password);
                \Log::info('Password check', [
                    'match' => $passwordMatch,
                    'input' => $request->password,
                    'expected' => substr($partner->password, 0, 20) . '...'
                ]);
            }

            if ($partner && Hash::check($request->password, $partner->password)) {
                // Found in partner_logins table
                if ($partner->status !== 'active') {
                    return response()->json([
                        'success' => false,
                        'message' => 'Your account is currently inactive. Please contact the administrator.',
                        'errors' => [
                            'email' => ['Account is inactive.']
                        ]
                    ], 403);
                }

                // Get partner information from partners table
                $partnerInfo = \App\Models\Partner::where('name', $partner->name)
                    ->orWhere('corporate_name', $partner->company)
                    ->first();

                $token = $partner->createToken('partner-token')->plainTextToken;

                return response()->json([
                    'success' => true,
                    'message' => 'Login successful',
                    'partner' => [
                        'id' => $partner->id,
                        'name' => $partner->name,
                        'email' => $partner->email,
                        'company' => $partner->company,
                        'phone' => $partner->phone,
                        'status' => $partner->status,
                        'partner_info' => $partnerInfo ? [
                            'partner_id' => $partnerInfo->id,
                            'corporate_name' => $partnerInfo->corporate_name,
                            'industry_type' => $partnerInfo->industry_type,
                            'location' => $partnerInfo->location,
                            'description' => $partnerInfo->description
                        ] : null
                    ],
                    'token' => $token
                ], 200);
            }

            // Fallback: Check the users table (for partners created through User Management)
            $userPartner = \App\Models\User::where('email', $request->email)
                ->where('role', 'Partner')
                ->first();

            if ($userPartner && Hash::check($request->password, $userPartner->password)) {
                // Found in users table
                if ($userPartner->status !== 'Active') {
                    return response()->json([
                        'success' => false,
                        'message' => 'Your account is currently inactive. Please contact the administrator.',
                        'errors' => [
                            'email' => ['Account is inactive.']
                        ]
                    ], 403);
                }

                // Get partner information from partners table
                $partnerInfo = \App\Models\Partner::where('name', $userPartner->company)
                    ->orWhere('corporate_name', $userPartner->company)
                    ->first();

                $token = $userPartner->createToken('partner-token')->plainTextToken;

                return response()->json([
                    'success' => true,
                    'message' => 'Login successful',
                    'partner' => [
                        'id' => $userPartner->id,
                        'name' => $userPartner->name,
                        'email' => $userPartner->email,
                        'company' => $userPartner->company,
                        'phone' => $userPartner->phone,
                        'status' => $userPartner->status,
                        'partner_info' => $partnerInfo ? [
                            'partner_id' => $partnerInfo->id,
                            'corporate_name' => $partnerInfo->corporate_name,
                            'industry_type' => $partnerInfo->industry_type,
                            'location' => $partnerInfo->location,
                            'description' => $partnerInfo->description
                        ] : null
                    ],
                    'token' => $token
                ], 200);
            }

            // If we get here, credentials are incorrect
            return response()->json([
                'success' => false,
                'message' => 'The provided credentials are incorrect.',
                'errors' => [
                    'email' => ['The provided credentials are incorrect.']
                ]
            ], 422);

        } catch (\Exception $e) {
            // Log the error for debugging
            \Log::error('Partner login error: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'An error occurred during login',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function logout(Request $request)
    {
        try {
            $request->user()->currentAccessToken()->delete();

            return response()->json([
                'success' => true,
                'message' => 'Logged out successfully'
            ], 200);
        } catch (\Exception $e) {
            \Log::error('Partner logout error: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Logout failed'
            ], 500);
        }
    }

    public function user(Request $request)
    {
        try {
            return response()->json([
                'success' => true,
                'partner' => $request->user()
            ], 200);
        } catch (\Exception $e) {
            \Log::error('Get partner user error: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to get user data'
            ], 500);
        }
    }
}