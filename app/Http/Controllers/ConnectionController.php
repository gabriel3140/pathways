<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Carbon\Carbon;

class ConnectionController extends Controller
{
    /**
     * Test the connection to the backend server
     *
     * @return JsonResponse
     */
    public function testConnection(): JsonResponse
    {
        try {
            return response()->json([
                'success' => true,
                'message' => 'Laravel backend server is running successfully!',
                'timestamp' => Carbon::now()->toISOString(),
                'server' => 'NU Pathways Laravel Backend',
                'status' => 'Connected',
                'version' => app()->version()
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Server error occurred',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}