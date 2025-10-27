<?php

namespace App\Http\Controllers;

use App\Models\LoginToken;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Mail;
use App\Mail\LoginTokenMail;

class AuthTokenController extends Controller
{
    // POST /api/tokens
    public function generate(Request $req) {
        $req->validate([
            'email' => [
                'required',
                'email',
                'regex:/^[a-zA-Z0-9._%+-]+@(students\.nu-lipa\.edu\.ph|gmail\.com)$/'
            ],
            'valid_hours' => 'nullable|integer|min:1|max:72'
        ], [
            'email.regex' => 'Email must be either @students.nu-lipa.edu.ph or @gmail.com'
        ]);

        $hours = $req->input('valid_hours', 24);
        $token = strtoupper(Str::random(4)).'-'.strtoupper(Str::random(4)).'-'.strtoupper(Str::random(4));

        $row = LoginToken::create([
            'email' => $req->email,
            'token' => $token,
            'expires_at' => Carbon::now()->addHours($hours),
        ]);

        // Try to send email; if it fails, include the error in the JSON
        try {
            Mail::to($row->email)->send(
                new LoginTokenMail($row->token, $row->expires_at->toIso8601String())
            );

            return response()->json([
                'token'       => $row->token,
                'expires_at'  => $row->expires_at->toIso8601String(),
                'email_sent'  => true,
                'message'     => 'Token generated and emailed to the student.',
            ], 201);

        } catch (\Throwable $e) {
            // Log the error for debugging
            \Log::error('Token email failed', [
                'email' => $req->email,
                'token' => $row->token,
                'error' => $e->getMessage(),
                'previous' => $e->getPrevious() ? $e->getPrevious()->getMessage() : null,
            ]);

            return response()->json([
                'token'         => $row->token,
                'expires_at'    => $row->expires_at->toIso8601String(),
                'email_sent'    => false,
                'message'       => 'Token generated successfully. Please check the log file for the token or contact administrator.',
                'smtp_error'    => $e->getMessage(),
                'smtp_previous' => $e->getPrevious() ? $e->getPrevious()->getMessage() : null,
                'help_text'     => 'You can find the token in storage/logs/laravel.log or ask your administrator to check the logs.',
            ], 201);
        }
    }

    // POST /api/tokens/bulk-generate
    public function bulkGenerate(Request $req) {
        $req->validate([
            'count' => 'required|integer|min:1|max:1000',
            'valid_hours' => 'nullable|integer|min:1|max:72',
            'prefix' => 'nullable|string|max:10'
        ]);

        $count = $req->input('count');
        $hours = $req->input('valid_hours', 24);
        $prefix = $req->input('prefix', 'BULK');
        
        $tokens = [];
        $emailFailures = [];

        for ($i = 0; $i < $count; $i++) {
            $token = strtoupper(Str::random(4)).'-'.strtoupper(Str::random(4)).'-'.strtoupper(Str::random(4));
            
            $row = LoginToken::create([
                'email' => $prefix . ($i + 1) . '@bulk.nu-lipa.edu.ph', // Placeholder email
                'token' => $token,
                'expires_at' => Carbon::now()->addHours($hours),
            ]);

            $tokens[] = [
                'id' => $row->id,
                'token' => $row->token,
                'expires_at' => $row->expires_at->toIso8601String(),
                'placeholder_email' => $row->email,
                'status' => 'generated'
            ];
        }

        return response()->json([
            'success' => true,
            'message' => "Successfully generated {$count} tokens",
            'tokens' => $tokens,
            'expiration_hours' => $hours,
            'total_count' => $count,
            'generated_at' => Carbon::now()->toIso8601String(),
        ], 201);
    }

    // GET /api/tokens/export/{format}
    public function exportTokens(Request $req, $format = 'excel') {
        // Handle token_ids parameter - it might come as JSON string from frontend
        $tokenIds = $req->input('token_ids');
        if (is_string($tokenIds)) {
            $tokenIds = json_decode($tokenIds, true);
        }

        $req->validate([
            'token_ids' => 'nullable',
            'date_from' => 'nullable|date',
            'date_to' => 'nullable|date|after_or_equal:date_from',
        ]);

        $query = LoginToken::query();

        // Filter by token IDs if provided
        if (!empty($tokenIds) && is_array($tokenIds)) {
            $query->whereIn('id', $tokenIds);
        }

        // Filter by date range if provided
        if ($req->has('date_from')) {
            $query->where('created_at', '>=', $req->date_from);
        }
        if ($req->has('date_to')) {
            $query->where('created_at', '<=', $req->date_to);
        }

        $tokens = $query->orderBy('created_at', 'desc')->get();

        if ($format === 'excel') {
            return $this->exportToExcel($tokens);
        }

        return response()->json([
            'success' => true,
            'data' => $tokens,
            'count' => $tokens->count(),
        ]);
    }

    private function exportToExcel($tokens) {
        $filename = 'nu-pathways-tokens-' . date('Y-m-d-H-i-s') . '.xlsx';
        
        // Create Excel content
        $excelData = [
            ['Token ID', 'Token Code', 'Email', 'Created At', 'Expires At', 'Used', 'Used At']
        ];

        foreach ($tokens as $token) {
            $excelData[] = [
                $token->id,
                $token->token,
                $token->email,
                $token->created_at->format('Y-m-d H:i:s'),
                $token->expires_at->format('Y-m-d H:i:s'),
                $token->used ? 'Yes' : 'No',
                $token->used_at ? $token->used_at->format('Y-m-d H:i:s') : 'N/A'
            ];
        }

        // Generate CSV content (Excel can open CSV files)
        $csvContent = '';
        foreach ($excelData as $row) {
            $csvContent .= implode(',', array_map(function($cell) {
                return '"' . str_replace('"', '""', $cell) . '"';
            }, $row)) . "\n";
        }

        return response($csvContent)
            ->header('Content-Type', 'text/csv')
            ->header('Content-Disposition', 'attachment; filename="' . $filename . '"');
    }

    // POST /api/tokens/validate
    public function validateToken(Request $req) {
        $req->validate(['token' => 'required|string']);
        $row = LoginToken::where('token', strtoupper($req->token))->first();

        if (!$row) return response()->json(['ok'=>false,'message'=>'Invalid token'], 422);
        if ($row->used) return response()->json(['ok'=>false,'message'=>'Token already used'], 422);
        if (now()->greaterThan($row->expires_at)) return response()->json(['ok'=>false,'message'=>'Token expired'], 422);

        $row->used = true;
        $row->save();

        return response()->json(['ok'=>true,'email'=>$row->email]);
    }
}
