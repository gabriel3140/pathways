<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Laravel\Sanctum\PersonalAccessToken;

class AuthenticateWithMultipleGuards
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return mixed
     */
    public function handle(Request $request, Closure $next)
    {
        // Get the bearer token from the request
        $token = $request->bearerToken();
        
        if (!$token) {
            return response()->json([
                'message' => 'Unauthenticated.'
            ], 401);
        }
        
        // Find the token in the personal_access_tokens table
        $accessToken = PersonalAccessToken::findToken($token);
        
        if (!$accessToken) {
            return response()->json([
                'message' => 'Unauthenticated.'
            ], 401);
        }
        
        // Check if token is expired
        if ($accessToken->expires_at && $accessToken->expires_at->isPast()) {
            return response()->json([
                'message' => 'Token expired.'
            ], 401);
        }
        
        // Get the tokenable (user) model
        $user = $accessToken->tokenable;
        
        if (!$user) {
            return response()->json([
                'message' => 'Unauthenticated.'
            ], 401);
        }
        
        // Set the authenticated user
        Auth::setUser($user);
        $request->setUserResolver(function () use ($user) {
            return $user;
        });
        
        // Update last_used_at
        $accessToken->forceFill(['last_used_at' => now()])->save();
        
        return $next($request);
    }
}

