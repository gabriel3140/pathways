<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsurePartnerRole
{
    /**
     * Handle an incoming request.
     * Ensures only Partner accounts can access certain routes.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        
        // Check if user is authenticated
        if (!$user) {
            return response()->json([
                'status' => 'error',
                'message' => 'Authentication required'
            ], 401);
        }
        
        // Check if user is a PartnerLogin (from partner_logins table)
        if (!($user instanceof \App\Models\PartnerLogin)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Only Partner accounts can perform this action'
            ], 403);
        }
        
        return $next($request);
    }
}
