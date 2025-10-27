<?php

namespace App\Http\Controllers;

use App\Models\OjtCoordinator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class CoordinatorAuthController extends Controller
{
    // POST /api/ojt-coordinators/login
    public function login(Request $req) {
        $creds = $req->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $user = OjtCoordinator::where('email', $creds['email'])->first();
        if (!$user || !Hash::check($creds['password'], $user->password)) {
            return response()->json(['ok'=>false,'message'=>'Invalid credentials'], 401);
        }
        if ($user->status !== 'active') {
            return response()->json(['ok'=>false,'message'=>'Account inactive'], 403);
        }

        return response()->json([
            'ok' => true,
            'user' => [
                'id'         => $user->id,
                'name'       => $user->name,
                'email'      => $user->email,
                'department' => $user->department,
                'role'       => 'coordinator',
            ],
        ]);
    }
}
