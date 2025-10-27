<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Mail\StudentTokenMail;
use App\Models\Student;
use App\Models\StudentToken;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class StudentTokenController extends Controller
{
    // POST /api/admin/student-tokens
    public function adminGenerate(Request $request)
    {
        try {
            $data = $request->validate([
                'email' => ['required','email','max:255'],
                'validity_hours' => ['required','integer','min:1','max:168'],
            ]);

            $email = strtolower($data['email']);
            $expiresAt = Carbon::now()->addHours((int)$data['validity_hours']);

            // unique token
            $token = null;
            for ($i = 0; $i < 5; $i++) {
                $candidate = strtoupper(Str::random(4).'-'.Str::random(4).'-'.Str::random(4));
                if (!StudentToken::where('token', $candidate)->exists()) {
                    $token = $candidate;
                    break;
                }
            }
            if (!$token) {
                return response()->json(['ok'=>false,'message'=>'Failed to generate unique token.'], 500);
            }

            $row = StudentToken::create([
                'email'      => $email,
                'token'      => $token,
                'expires_at' => $expiresAt,
            ]);

            // try email; show exact reason in dev
            $mailInfo = 'Email sent.';
            try {
                Mail::to($row->email)->send(
                    new StudentTokenMail($row->token, $expiresAt->diffForHumans())
                );
            } catch (\Throwable $mailErr) {
                Log::error('Token email failed: '.$mailErr->getMessage());
                $debug = config('app.env') === 'local' && (bool)config('app.debug') === true;
                $mailInfo = $debug
                    ? 'Email failed: '.$mailErr->getMessage()
                    : 'Email failed to send. Check mail config.';
            }

            return response()->json([
                'ok'         => true,
                'token'      => $row->token,
                'email'      => $row->email,
                'expires_at' => $row->expires_at,
                'message'    => 'Token generated. '.$mailInfo,
            ], 201);

        } catch (ValidationException $ve) {
            return response()->json(['ok'=>false,'errors'=>$ve->errors()], 422);
        } catch (\Throwable $e) {
            $debug = config('app.env') === 'local' && (bool)config('app.debug') === true;
            return response()->json([
                'ok'=>false,
                'message'=> $debug ? $e->getMessage() : 'Unexpected server error.',
            ], 500);
        }
    }

    // POST /api/student-tokens/validate
    public function validateToken(Request $request)
    {
        $data = $request->validate(['token'=>['required','string','max:255']]);
        $token = StudentToken::where('token', strtoupper(trim($data['token'])))->first();

        if (!$token) throw ValidationException::withMessages(['token'=>'Token not found.']);
        if ($token->is_used) throw ValidationException::withMessages(['token'=>'Token already used.']);
        if ($token->expires_at && now()->greaterThan($token->expires_at))
            throw ValidationException::withMessages(['token'=>'Token expired.']);

        return response()->json([
            'ok'=>true,
            'message'=>'Token is valid.',
            'email'=>$token->email,
            'expires_at'=>$token->expires_at,
        ]);
    }

    // POST /api/student-tokens/redeem
    public function redeem(Request $request)
    {
        $data = $request->validate([
            'token' => ['required','string','max:255'],
            'name'  => ['nullable','string','max:255'],
        ]);

        $token = StudentToken::where('token', strtoupper(trim($data['token'])))->lockForUpdate()->first();

        if (!$token) throw ValidationException::withMessages(['token'=>'Token not found.']);
        if ($token->is_used) throw ValidationException::withMessages(['token'=>'Token already used.']);
        if ($token->expires_at && now()->greaterThan($token->expires_at))
            throw ValidationException::withMessages(['token'=>'Token expired.']);

        $student = Student::firstOrCreate(
            ['email' => strtolower($token->email)],
            ['name'  => $data['name'] ?? null]
        );

        $token->update([
            'is_used' => true,
            'used_by_student_id' => $student->id,
            'used_at' => now(),
        ]);

        return response()->json([
            'ok'=>true,
            'student'=>[
                'id'=>$student->id,
                'email'=>$student->email,
                'name'=>$student->name,
            ],
            'redirect'=>'/profilesetup',
            'message'=>'Token redeemed. Student registered/logged in.',
        ], 201);
    }
}
