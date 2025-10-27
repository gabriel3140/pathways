<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;

class UserAuthController extends Controller
{
    // POST /api/users/login
    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
            'role' => 'nullable|string', // optional role filter
        ]);

        $q = User::where('email', $data['email']);
        if (!empty($data['role'])) {
            $q->where('role', $data['role']);
        }
        $user = $q->first();

        if (!$user) {
            return response()->json(['ok' => false, 'message' => 'Account not found.'], 404);
        }
        if ($user->status !== 'Active') {
            return response()->json(['ok' => false, 'message' => 'Account inactive. Contact admin.'], 403);
        }
        if (!Hash::check($data['password'], $user->password)) {
            return response()->json(['ok' => false, 'message' => 'Invalid credentials.'], 401);
        }

        // Generate Sanctum token for API authentication
        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'ok' => true,
            'token' => $token, // Return the Sanctum token
            'user' => [
                'id'        => $user->id,
                'name'      => $user->name,
                'email'     => $user->email,
                'role'      => $user->role,
                'department'=> $user->department,
                'company'   => $user->company,
                'status'    => $user->status,
            ],
        ]);
    }

    // GET /api/users/me - Get authenticated user
    public function me(Request $request)
    {
        $user = $request->user();
        
        return response()->json([
            'ok' => true,
            'user' => [
                    'id'           => $user->id,
                'name'         => $user->name,
                'email'        => $user->email,
                'role'         => $user->role,
                'department'   => $user->department,
                'company'      => $user->company,
                'status'       => $user->status,
                'phone'        => $user->phone,
                'address'      => $user->address,
                'profile_image'=> $user->profile_image,
            ],
        ]);
    }

    // POST /api/users/logout
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        
        return response()->json([
            'ok' => true,
            'message' => 'Logged out successfully'
        ]);
    }

    // PUT /api/users/profile - Update profile
    public function updateProfile(Request $request)
    {
        try {
            $user = $request->user();
            
            $validator = Validator::make($request->all(), [
                'name' => 'sometimes|required|string|max:255',
                'phone' => 'sometimes|nullable|string|max:20',
                'address' => 'sometimes|nullable|string|max:500',
                'department' => 'sometimes|nullable|string|max:255',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'ok' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $user->update($request->only(['name', 'phone', 'address', 'department']));

            return response()->json([
                'ok' => true,
                'message' => 'Profile updated successfully',
                'user' => [
                    'id'        => $user->id,
                    'name'      => $user->name,
                    'email'     => $user->email,
                    'role'      => $user->role,
                    'department'=> $user->department,
                    'company'   => $user->company,
                    'phone'     => $user->phone ?? null,
                    'address'   => $user->address ?? null,
                    'status'    => $user->status,
                ]
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'ok' => false,
                'message' => 'Failed to update profile'
            ], 500);
        }
    }

    // POST /api/users/change-password
    public function changePassword(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'current_password' => 'required|string',
                'new_password' => 'required|string|min:6',
                'new_password_confirmation' => 'required|string|same:new_password',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'ok' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $user = $request->user();

            // Check current password
            if (!Hash::check($request->current_password, $user->password)) {
                return response()->json([
                    'ok' => false,
                    'message' => 'Current password is incorrect'
                ], 401);
            }

            // Check if new password is different from current
            if (Hash::check($request->new_password, $user->password)) {
                return response()->json([
                    'ok' => false,
                    'message' => 'New password must be different from current password'
                ], 422);
            }

            // Update password
            $user->update([
                'password' => Hash::make($request->new_password)
            ]);

            return response()->json([
                'ok' => true,
                'message' => 'Password changed successfully'
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'ok' => false,
                'message' => 'Failed to change password'
            ], 500);
        }
    }

    // POST /api/users/upload-profile-image
    public function uploadProfileImage(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'profile_image' => 'required|image|mimes:jpeg,png,jpg,gif|max:5120', // 5MB max
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'ok' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $user = $request->user();

            if ($request->hasFile('profile_image')) {
                $file = $request->file('profile_image');
                $filename = 'profile_' . $user->id . '_' . time() . '.' . $file->getClientOriginalExtension();
                $path = $file->storeAs('profile_images', $filename, 'public');

                // Delete old profile image if exists
                if ($user->profile_image) {
                    \Storage::disk('public')->delete($user->profile_image);
                }

                $user->update(['profile_image' => $path]);

                return response()->json([
                    'ok' => true,
                    'message' => 'Profile image uploaded successfully',
                    'profile_image_url' => asset('storage/' . $path)
                ], 200);
            }

            return response()->json([
                'ok' => false,
                'message' => 'No image file provided'
            ], 400);

        } catch (\Exception $e) {
            return response()->json([
                'ok' => false,
                'message' => 'Failed to upload profile image'
            ], 500);
        }
    }
}
