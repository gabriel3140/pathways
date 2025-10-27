<?php

namespace App\Http\Controllers;

use App\Models\UserLogin;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class UserLoginController extends Controller
{
    /**
     * Student login
     */
    public function login(Request $request): JsonResponse
    {
        try {
            // Validate request
            $validator = Validator::make($request->all(), [
                'email' => 'required|email',
                'password' => 'required|string|min:6',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $credentials = $request->only('email', 'password');

            // Find user by email
            $user = UserLogin::findByEmail($credentials['email']);

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'No account found with this email address'
                ], 401);
            }

            // Check if user is active
            if (!$user->isActive()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Your account has been suspended. Please contact the administrator.'
                ], 403);
            }

            // Check password
            if (!Hash::check($credentials['password'], $user->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid email or password'
                ], 401);
            }

            // Create token
            $token = $user->createToken('student_auth_token', ['student'])->plainTextToken;

            // Update last login
            $user->updateLastLogin();

            return response()->json([
                'success' => true,
                'message' => 'Login successful',
                'token' => $token,
                'user' => [
                    'id' => $user->id,
                    'student_id' => $user->student_id,
                    'first_name' => $user->first_name,
                    'last_name' => $user->last_name,
                    'full_name' => $user->full_name,
                    'email' => $user->email,
                    'strand' => $user->strand,
                    'year_level' => $user->year_level,
                    'section' => $user->section,
                    'status' => $user->status,
                    'last_login_at' => $user->last_login_at
                ]
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Login failed. Please try again.',
                'error' => config('app.debug') ? $e->getMessage() : 'Internal server error'
            ], 500);
        }
    }

    /**
     * Get authenticated user info (following partner pattern)
     */
    public function me(Request $request): JsonResponse
    {
        try {
            $user = $request->user();
            
            return response()->json([
                'success' => true,
                'user' => [
                    'id' => $user->id,
                    'student_id' => $user->student_id,
                    'first_name' => $user->first_name,
                    'last_name' => $user->last_name,
                    'full_name' => $user->full_name,
                    'email' => $user->email,
                    'strand' => $user->strand,
                    'year_level' => $user->year_level,
                    'section' => $user->section,
                    'phone' => $user->phone,
                    'address' => $user->address,
                    'status' => $user->status,
                    'last_login_at' => $user->last_login_at,
                    'created_at' => $user->created_at
                ]
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve user information'
            ], 500);
        }
    }

    /**
     * Student logout (following partner pattern)
     */
    public function logout(Request $request): JsonResponse
    {
        try {
            // Revoke current token
            $request->user()->currentAccessToken()->delete();

            return response()->json([
                'success' => true,
                'message' => 'Logged out successfully'
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Logout failed'
            ], 500);
        }
    }

    /**
     * Logout from all devices
     */
    public function logoutAll(Request $request): JsonResponse
    {
        try {
            // Revoke all tokens for the user
            $request->user()->tokens()->delete();

            return response()->json([
                'success' => true,
                'message' => 'Logged out from all devices successfully'
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Logout failed'
            ], 500);
        }
    }

    /**
     * Forgot password
     */
    public function forgotPassword(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|email',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Please provide a valid email address',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Check if email exists
            $user = UserLogin::findByEmail($request->email);
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'No account found with this email address'
                ], 404);
            }

            // For demo purposes, return a success message
            // In production, you would integrate with Laravel's password reset functionality
            return response()->json([
                'success' => true,
                'message' => 'Password reset instructions have been sent to your email address'
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to process password reset request'
            ], 500);
        }
    }

    /**
     * Reset password
     */
    public function resetPassword(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|email',
                'password' => 'required|string|min:6|confirmed',
                'reset_code' => 'required|string', // For demo purposes
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $user = UserLogin::findByEmail($request->email);
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found'
                ], 404);
            }

            // For demo purposes - in production, verify the reset code properly
            if ($request->reset_code !== '123456') {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid reset code'
                ], 400);
            }

            // Update password
            $user->update([
                'password' => Hash::make($request->password),
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Password reset successfully'
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to reset password'
            ], 500);
        }
    }

    /**
     * Change password
     */
    public function changePassword(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'current_password' => 'required|string',
                'new_password' => 'required|string|min:6|confirmed',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $user = $request->user();

            // Check current password
            if (!Hash::check($request->current_password, $user->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Current password is incorrect'
                ], 401);
            }

            // Update password
            $user->update([
                'password' => Hash::make($request->new_password)
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Password changed successfully'
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to change password'
            ], 500);
        }
    }

    /**
     * Update profile
     */
    public function updateProfile(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'first_name' => 'sometimes|required|string|max:255',
                'last_name' => 'sometimes|required|string|max:255',
                'phone' => 'sometimes|nullable|string|max:20',
                'address' => 'sometimes|nullable|string|max:500',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $user = $request->user();
            $user->update($request->only(['first_name', 'last_name', 'phone', 'address']));

            return response()->json([
                'success' => true,
                'message' => 'Profile updated successfully',
                'user' => [
                    'id' => $user->id,
                    'student_id' => $user->student_id,
                    'first_name' => $user->first_name,
                    'last_name' => $user->last_name,
                    'full_name' => $user->full_name,
                    'email' => $user->email,
                    'strand' => $user->strand,
                    'year_level' => $user->year_level,
                    'section' => $user->section,
                    'phone' => $user->phone,
                    'address' => $user->address,
                    'status' => $user->status
                ]
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update profile'
            ], 500);
        }
    }

    /**
     * Get all students (admin function)
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $query = UserLogin::query();

            // Filter by strand if provided
            if ($request->has('strand')) {
                $query->byStrand($request->strand);
            }

            // Filter by status if provided
            if ($request->has('status')) {
                $query->where('status', $request->status);
            }

            // Search by name or email
            if ($request->has('search')) {
                $search = $request->search;
                $query->where(function($q) use ($search) {
                    $q->where('first_name', 'like', "%{$search}%")
                      ->orWhere('last_name', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%")
                      ->orWhere('student_id', 'like', "%{$search}%");
                });
            }

            $students = $query->orderBy('created_at', 'desc')->paginate(15);

            return response()->json([
                'success' => true,
                'data' => $students->items(),
                'meta' => [
                    'current_page' => $students->currentPage(),
                    'total' => $students->total(),
                    'per_page' => $students->perPage(),
                    'last_page' => $students->lastPage(),
                ]
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve students'
            ], 500);
        }
    }

    /**
     * Show specific student
     */
    public function show(Request $request, $id): JsonResponse
    {
        try {
            $student = UserLogin::findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $student->id,
                    'student_id' => $student->student_id,
                    'first_name' => $student->first_name,
                    'last_name' => $student->last_name,
                    'full_name' => $student->full_name,
                    'email' => $student->email,
                    'strand' => $student->strand,
                    'year_level' => $student->year_level,
                    'section' => $student->section,
                    'phone' => $student->phone,
                    'address' => $student->address,
                    'status' => $student->status,
                    'last_login_at' => $student->last_login_at,
                    'created_at' => $student->created_at,
                    'updated_at' => $student->updated_at,
                ]
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Student not found'
            ], 404);
        }
    }

    /**
     * Create new student account
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'student_id' => 'required|string|unique:user_logins,student_id',
                'first_name' => 'required|string|max:255',
                'last_name' => 'required|string|max:255',
                'email' => [
                    'required',
                    'email',
                    'unique:user_logins,email',
                    'regex:/^[a-zA-Z0-9._%+-]+@(students\.nu-lipa\.edu\.ph|gmail\.com)$/'
                ],
                'password' => 'required|string|min:6|confirmed',
                'strand' => 'required|in:STEM,ABM,HUMSS',
                'year_level' => 'required|string',
                'section' => 'required|string',
                'phone' => 'nullable|string|max:20',
                'address' => 'nullable|string|max:500',
            ], [
                'email.regex' => 'Email must be either @students.nu-lipa.edu.ph or @gmail.com'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $userData = $request->all();
            $userData['password'] = Hash::make($request->password);
            $userData['status'] = 'active';

            $user = UserLogin::create($userData);

            return response()->json([
                'success' => true,
                'message' => 'Student account created successfully',
                'data' => [
                    'id' => $user->id,
                    'student_id' => $user->student_id,
                    'first_name' => $user->first_name,
                    'last_name' => $user->last_name,
                    'full_name' => $user->full_name,
                    'email' => $user->email,
                    'strand' => $user->strand,
                    'year_level' => $user->year_level,
                    'section' => $user->section,
                    'status' => $user->status
                ]
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to create student account'
            ], 500);
        }
    }

    /**
     * Update student account
     */
    public function update(Request $request, $id): JsonResponse
    {
        try {
            $student = UserLogin::findOrFail($id);

            $validator = Validator::make($request->all(), [
                'student_id' => 'sometimes|required|string|unique:user_logins,student_id,' . $id,
                'first_name' => 'sometimes|required|string|max:255',
                'last_name' => 'sometimes|required|string|max:255',
                'email' => 'sometimes|required|email|unique:user_logins,email,' . $id,
                'strand' => 'sometimes|required|in:STEM,ABM,HUMSS',
                'year_level' => 'sometimes|required|string',
                'section' => 'sometimes|required|string',
                'phone' => 'sometimes|nullable|string|max:20',
                'address' => 'sometimes|nullable|string|max:500',
                'status' => 'sometimes|required|in:active,inactive,suspended',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $student->update($request->all());

            return response()->json([
                'success' => true,
                'message' => 'Student updated successfully',
                'data' => $student->fresh()
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update student'
            ], 500);
        }
    }

    /**
     * Delete student account
     */
    public function destroy($id): JsonResponse
    {
        try {
            $student = UserLogin::findOrFail($id);
            $student->delete();

            return response()->json([
                'success' => true,
                'message' => 'Student account deleted successfully'
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete student account'
            ], 500);
        }
    }
}