<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Mail\StudentPasswordResetMail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Carbon\Carbon;

class StudentAuthController extends Controller
{
    /**
     * POST /api/students/login
     * Accepts either { email, password } OR { student_id, password }
     * Returns: { ok: true, user: {...} }
     */
    public function login(Request $request)
    {
        try {
            Log::info('Student login attempt', [
                'email' => $request->input('email'),
                'student_id' => $request->input('student_id'),
                'has_password' => !empty($request->input('password'))
            ]);
            
            $data = $request->validate([
                'email'      => 'nullable|email',
                'student_id' => 'nullable|string',
                'password'   => 'required|string',
            ]);

            if (empty($data['email']) && empty($data['student_id'])) {
                return response()->json([
                    'ok' => false, 
                    'message' => 'Provide email or student_id.'
                ], 422);
            }

            // Find the student by email or student_id
            $student = null;
            if (!empty($data['email'])) {
                $student = Student::where('email', $data['email'])->first();
            } elseif (!empty($data['student_id'])) {
                $student = Student::where('student_id', $data['student_id'])->first();
            }

            if (!$student) {
                return response()->json(['ok' => false, 'message' => 'Student not found.'], 404);
            }

            $inputPass = $data['password'];
            $stored    = $student->password;

            Log::info('Password check', [
                'student_id' => $student->student_id,
                'email' => $student->email,
                'password_type' => strlen($stored) > 0 && str_starts_with($stored, '$2y$') ? 'bcrypt' : 'plaintext',
                'has_stored_password' => !empty($stored)
            ]);

            // Accept hashed (recommended). If stored as plaintext (dev case), accept once and upgrade to bcrypt.
            $valid = false;
            if (strlen($stored) > 0 && str_starts_with($stored, '$2y$')) {
                // looks like bcrypt
                $valid = Hash::check($inputPass, $stored);
                Log::info('Bcrypt password check', ['result' => $valid]);
            } else {
                // plaintext fallback (DEV ONLY) — if it matches, upgrade to bcrypt
                if (hash_equals((string)$stored, (string)$inputPass)) {
                    $valid = true;
                    $student->password = Hash::make($inputPass);
                    $student->save();
                    Log::info('Plaintext password upgraded to bcrypt');
                } else {
                    Log::warning('Plaintext password does not match');
                }
            }

            if (!$valid) {
                Log::warning('Login failed', [
                    'student_id' => $student->student_id,
                    'email' => $student->email
                ]);
                return response()->json(['ok' => false, 'message' => 'Invalid credentials. Please check your email and password.'], 401);
            }

            // Shape matches your frontend expectations
            return response()->json([
                'ok'   => true,
                'user' => [
                    'student_id'           => $student->student_id,
                    'first_name'           => $student->first_name,
                    'last_name'            => $student->last_name,
                    'email'                => $student->email,
                    'academic_program'     => $student->academic_program,
                    'technical_skills'     => $student->technical_skills ?? [],
                    'soft_skills'          => $student->soft_skills ?? [],
                    'preferred_industries' => $student->preferred_industries ?? [],
                    'preferred_locations'  => $student->preferred_locations ?? [],
                ],
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'ok' => false,
                'message' => 'Validation failed: ' . implode(', ', array_map(function($errors) {
                    return implode(', ', $errors);
                }, $e->errors())),
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'ok' => false,
                'message' => 'Server error: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * POST /api/students/forgot-password
     * Send password reset code to student's email
     * Accepts: { identifier: email or student_id }
     */
    public function forgotPassword(Request $request)
    {
        try {
            $data = $request->validate([
                'identifier' => 'required|string', // Can be email or student_id
            ]);

            // Find student by email or student_id
            $student = Student::where('email', $data['identifier'])
                        ->orWhere('student_id', $data['identifier'])
                        ->first();

            if (!$student) {
                return response()->json([
                    'ok' => false,
                    'message' => 'Student not found. Please check your email or student ID.'
                ], 404);
            }

            // Validate email exists
            if (empty($student->email)) {
                return response()->json([
                    'ok' => false,
                    'message' => 'No email address found in your profile. Please contact the administrator.'
                ], 400);
            }

            // Generate 6-digit reset code
            $resetCode = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

            // Store reset code in database (expires in 15 minutes)
            DB::table('student_password_resets')->insert([
                'student_id' => $student->student_id,
                'email' => $student->email,
                'reset_code' => Hash::make($resetCode),
                'expires_at' => Carbon::now()->addMinutes(15),
                'is_used' => false,
                'created_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ]);

            // Send reset code via email
            Mail::to($student->email)->send(
                new StudentPasswordResetMail(
                    $resetCode,
                    $student->first_name . ' ' . $student->last_name,
                    15
                )
            );

            return response()->json([
                'ok' => true,
                'message' => 'Password reset code has been sent to your email: ' . $this->maskEmail($student->email),
                'masked_email' => $this->maskEmail($student->email)
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'ok' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'ok' => false,
                'message' => 'Failed to process password reset request: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * POST /api/students/reset-password
     * Verify reset code and update password
     * Accepts: { identifier: email or student_id, reset_code: '123456', new_password: 'xxx', new_password_confirmation: 'xxx' }
     */
    public function resetPassword(Request $request)
    {
        try {
            $data = $request->validate([
                'identifier' => 'required|string',
                'reset_code' => 'required|string|size:6',
                'new_password' => 'required|string|min:6|confirmed',
            ]);

            // Find student
            $student = Student::where('email', $data['identifier'])
                        ->orWhere('student_id', $data['identifier'])
                        ->first();

            if (!$student) {
                return response()->json([
                    'ok' => false,
                    'message' => 'Student not found.'
                ], 404);
            }

            // Find valid reset request
            $resetRequest = DB::table('student_password_resets')
                ->where('student_id', $student->student_id)
                ->where('is_used', false)
                ->where('expires_at', '>', Carbon::now())
                ->orderBy('created_at', 'desc')
                ->first();

            if (!$resetRequest) {
                return response()->json([
                    'ok' => false,
                    'message' => 'Invalid or expired reset code. Please request a new one.'
                ], 400);
            }

            // Verify reset code
            if (!Hash::check($data['reset_code'], $resetRequest->reset_code)) {
                return response()->json([
                    'ok' => false,
                    'message' => 'Invalid reset code. Please check and try again.'
                ], 400);
            }

            // Update password
            $student->password = Hash::make($data['new_password']);
            $student->save();

            // Mark reset code as used
            DB::table('student_password_resets')
                ->where('id', $resetRequest->id)
                ->update(['is_used' => true, 'updated_at' => Carbon::now()]);

            // Delete all other pending reset requests for this student
            DB::table('student_password_resets')
                ->where('student_id', $student->student_id)
                ->where('id', '!=', $resetRequest->id)
                ->delete();

            return response()->json([
                'ok' => true,
                'message' => 'Password has been reset successfully. You can now login with your new password.'
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'ok' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'ok' => false,
                'message' => 'Failed to reset password: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * POST /api/students/verify-reset-code
     * Verify if a reset code is valid before allowing password reset
     * Accepts: { identifier: email or student_id, reset_code: '123456' }
     */
    public function verifyResetCode(Request $request)
    {
        try {
            $data = $request->validate([
                'identifier' => 'required|string',
                'reset_code' => 'required|string|size:6',
            ]);

            // Find student
            $student = Student::where('email', $data['identifier'])
                        ->orWhere('student_id', $data['identifier'])
                        ->first();

            if (!$student) {
                return response()->json([
                    'ok' => false,
                    'message' => 'Student not found.'
                ], 404);
            }

            // Find valid reset request
            $resetRequest = DB::table('student_password_resets')
                ->where('student_id', $student->student_id)
                ->where('is_used', false)
                ->where('expires_at', '>', Carbon::now())
                ->orderBy('created_at', 'desc')
                ->first();

            if (!$resetRequest) {
                return response()->json([
                    'ok' => false,
                    'message' => 'No valid reset request found. Please request a new code.'
                ], 400);
            }

            // Verify reset code
            if (!Hash::check($data['reset_code'], $resetRequest->reset_code)) {
                return response()->json([
                    'ok' => false,
                    'message' => 'Invalid reset code.'
                ], 400);
            }

            return response()->json([
                'ok' => true,
                'message' => 'Reset code verified successfully. You can now reset your password.'
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'ok' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'ok' => false,
                'message' => 'Verification failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Helper: Mask email for privacy
     */
    private function maskEmail($email)
    {
        if (empty($email)) return '';
        
        $parts = explode('@', $email);
        $name = $parts[0];
        $domain = $parts[1] ?? '';
        
        $nameLength = strlen($name);
        if ($nameLength <= 2) {
            $masked = $name[0] . '*';
        } else {
            $visibleChars = min(3, floor($nameLength / 2));
            $masked = substr($name, 0, $visibleChars) . str_repeat('*', $nameLength - $visibleChars);
        }
        
        return $masked . '@' . $domain;
    }
}
