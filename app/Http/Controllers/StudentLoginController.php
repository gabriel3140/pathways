<?php

namespace App\Http\Controllers;

use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class StudentLoginController extends Controller
{
    public function login(Request $request)
    {
        try {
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

            // Accept hashed (recommended). If stored as plaintext (dev case), accept once and upgrade to bcrypt.
            $valid = false;
            if (strlen($stored) > 0 && str_starts_with($stored, '$2y$')) {
                // looks like bcrypt
                $valid = Hash::check($inputPass, $stored);
            } else {
                // plaintext fallback (DEV ONLY) — if it matches, upgrade to bcrypt
                if (hash_equals((string)$stored, (string)$inputPass)) {
                    $valid = true;
                    $student->password = Hash::make($inputPass);
                    $student->save();
                }
            }

            if (!$valid) {
                return response()->json(['ok' => false, 'message' => 'Invalid credentials.'], 401);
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
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'ok' => false,
                'message' => 'Server error: ' . $e->getMessage()
            ], 500);
        }
    }
}
