<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\StudentAuthController;
use App\Http\Controllers\StudentApplicationController;
use App\Http\Controllers\AssessmentController;
use App\Http\Controllers\OngoingOjtController;
use App\Http\Controllers\StudentEvaluationController;
use App\Http\Controllers\EvaluationReviewController;
use App\Http\Controllers\PartnerEvaluationController;
use App\Http\Controllers\StudentTokenController;
/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Test route to verify API is working
Route::get('/test', function () {
    return response()->json(['message' => 'API is working']);
});

// Test uploads route
Route::post('/uploads-test', function (Request $request) {
    return response()->json(['message' => 'Uploads route is working', 'data' => $request->all()]);
});

// ====================================================
// Student Authentication Routes (Public)
// ====================================================
use App\Http\Controllers\UserLoginController;

Route::prefix('user')->group(function () {
    // Public routes
    Route::post('/login', [UserLoginController::class, 'login']);
    Route::post('/forgot-password', [UserLoginController::class, 'forgotPassword']);
    Route::post('/reset-password', [UserLoginController::class, 'resetPassword']);
    
    // Protected routes
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/user', [UserLoginController::class, 'me']);
        Route::post('/logout', [UserLoginController::class, 'logout']);
        Route::post('/logout-all', [UserLoginController::class, 'logoutAll']);
        Route::put('/profile', [UserLoginController::class, 'updateProfile']);
        Route::post('/change-password', [UserLoginController::class, 'changePassword']);
    });
});

// ====================================================
// Test Connection (Public)
// ====================================================
use App\Http\Controllers\ConnectionController;
Route::get('/test-connection', [ConnectionController::class, 'testConnection']);

// ====================================================
// Partnership Routes (Your existing routes)
// ====================================================
use App\Http\Controllers\PartnerController;
Route::prefix('partners')->group(function () {
    Route::get('/', [PartnerController::class, 'index']);
    Route::post('/', [PartnerController::class, 'store']);
    Route::get('/{id}', [PartnerController::class, 'show']);
    Route::put('/{id}', [PartnerController::class, 'update']);
    Route::delete('/{id}', [PartnerController::class, 'destroy']);
});

// ====================================================
// Protected Auth Routes for Admin Users (MUST BE FIRST!)
// ====================================================
use App\Http\Controllers\UserAuthController;

// Login route (public)
Route::post('/users/login', [UserAuthController::class, 'login']);

// Protected routes for authenticated admin users
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/users/me', [UserAuthController::class, 'me']);
    Route::post('/users/logout', [UserAuthController::class, 'logout']);
    Route::put('/users/profile', [UserAuthController::class, 'updateProfile']);
    Route::post('/users/change-password', [UserAuthController::class, 'changePassword']);
    Route::post('/users/upload-profile-image', [UserAuthController::class, 'uploadProfileImage']);
});

// ====================================================
// User Management Routes (Your existing routes)
// ====================================================
use App\Http\Controllers\UserController;
Route::prefix('users')->group(function () {
    Route::get('/{id}', [UserController::class, 'show']);
    Route::post('/', [UserController::class, 'store']);
    Route::put('/{id}', [UserController::class, 'update']);
});
Route::get('/users', [UserController::class, 'index']);
Route::delete('/users/{id}', [UserController::class, 'destroy']);

// ====================================================
// Partner Authentication Routes (Public)
// ====================================================

use App\Http\Controllers\PartnerAuthController;

Route::prefix('partner')->group(function () {
    Route::post('/login', [PartnerAuthController::class, 'login']);
    Route::middleware('auth.multi')->group(function () {
        Route::post('/logout', [PartnerAuthController::class, 'logout']);
        Route::get('/user', [PartnerAuthController::class, 'user']);
    });
});

// ====================================================
// Immersion Opportunities Routes
// ====================================================
use App\Http\Controllers\ImmersionOpportunityController;

// Custom routes MUST come BEFORE resource routes to avoid conflicts
Route::get('immersion-opportunities/department/{department}', [ImmersionOpportunityController::class, 'getByDepartment']);
Route::get('immersion-opportunities-available', [ImmersionOpportunityController::class, 'getAvailable']);

// Public routes for unauthenticated access (Industry page)
Route::get('immersion-opportunities', [ImmersionOpportunityController::class, 'index']);

// Public student matching route - students don't need authentication
Route::get('immersion-opportunities/student-matches', [ImmersionOpportunityController::class, 'studentMatches']);

// Authenticated routes for partners and other users
Route::middleware('auth.multi')->group(function () {
    Route::get('immersion-opportunities/authenticated', [ImmersionOpportunityController::class, 'index']);
    
    // Partner matching route - requires authentication
    Route::get('immersion-opportunities/partner-matches', [ImmersionOpportunityController::class, 'partnerMatches']);
    
        // Matching override routes (for coordinators/admins)
        Route::prefix('matching')->group(function () {
            Route::post('override', [App\Http\Controllers\MatchingController::class, 'storeOverride']);
            Route::post('validate', [App\Http\Controllers\MatchingController::class, 'validateMatch']);
            Route::get('overrides', [App\Http\Controllers\MatchingController::class, 'getAllOverrides']);
            Route::get('overrides/student/{student_id}', [App\Http\Controllers\MatchingController::class, 'getStudentOverrides']);
            Route::patch('overrides/{id}/cancel', [App\Http\Controllers\MatchingController::class, 'cancelOverride']);
            Route::get('overrides/statistics', [App\Http\Controllers\MatchingController::class, 'getStatistics']);
        });
    
    // Only partners can create, update, and delete opportunities
    Route::middleware('partner')->group(function () {
        Route::post('immersion-opportunities', [ImmersionOpportunityController::class, 'store']);
        Route::put('immersion-opportunities/{immersion_opportunity}', [ImmersionOpportunityController::class, 'update']);
        Route::delete('immersion-opportunities/{immersion_opportunity}', [ImmersionOpportunityController::class, 'destroy']);
    });
    
    // Admin delete endpoint for Super Admin/AILPO
    Route::delete('immersion-opportunities/admin/{id}', [ImmersionOpportunityController::class, 'adminDestroy']);
    
    // All authenticated users can view opportunities
    Route::get('immersion-opportunities/{immersion_opportunity}', [ImmersionOpportunityController::class, 'show']);
});


use App\Http\Controllers\AuthTokenController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\InternshipController;

Route::post('/tokens', [AuthTokenController::class, 'generate']);        // admin in real app
Route::post('/tokens/bulk-generate', [AuthTokenController::class, 'bulkGenerate']);
Route::get('/tokens/export/{format}', [AuthTokenController::class, 'exportTokens']);
Route::post('/tokens/validate', [AuthTokenController::class, 'validateToken']);

Route::post('/students', [ProfileController::class, 'store']);

use App\Http\Controllers\StudentController;
    Route::get('/students', [StudentController::class, 'index'])->middleware('auth.multi');
    Route::get('/students/profile', [StudentController::class, 'getProfile']);
    Route::delete('/students/{student_id}', [StudentController::class, 'destroy'])->middleware('auth.multi');
Route::post('/students', [StudentController::class, 'store']);
// Use StudentController for better matching algorithm
Route::get('/internships/matches', [StudentController::class, 'matches']);


use App\Http\Controllers\OjtCoordinatorController;
use App\Http\Controllers\CoordinatorAuthController;

Route::get('/ojt-coordinators', [OjtCoordinatorController::class, 'index']);
Route::post('/ojt-coordinators', [OjtCoordinatorController::class, 'store']);
Route::patch('/ojt-coordinators/{ojt_coordinator}', [OjtCoordinatorController::class, 'update']);
Route::delete('/ojt-coordinators/{ojt_coordinator}', [OjtCoordinatorController::class, 'destroy']);

Route::post('/ojt-coordinators/login', [CoordinatorAuthController::class, 'login']);

Route::post('/students/login', [StudentAuthController::class, 'login']);
Route::post('/students/forgot-password', [StudentAuthController::class, 'forgotPassword']);
Route::post('/students/verify-reset-code', [StudentAuthController::class, 'verifyResetCode']);
Route::post('/students/reset-password', [StudentAuthController::class, 'resetPassword']);
Route::post('/students/change-password', [StudentController::class, 'changePassword']);

// Opportunity Approval Routes
use App\Http\Controllers\OpportunityApprovalController;

// For now, we'll use session-based authentication instead of Sanctum
Route::get('/opportunity-approvals/pending', [OpportunityApprovalController::class, 'pending']);
Route::get('/opportunity-approvals/statistics', [OpportunityApprovalController::class, 'statistics']);
Route::get('/opportunity-approvals', [OpportunityApprovalController::class, 'index']);
Route::get('/opportunity-approvals/{id}', [OpportunityApprovalController::class, 'show']);
Route::post('/opportunity-approvals/{id}/approve', [OpportunityApprovalController::class, 'approve']);
Route::post('/opportunity-approvals/{id}/reject', [OpportunityApprovalController::class, 'reject']);






Route::get('/internships',        [InternshipController::class, 'index']);
Route::post('/internships',       [InternshipController::class, 'store']);
Route::get('/internships/{id}',   [InternshipController::class, 'show']);
Route::patch('/internships/{id}', [InternshipController::class, 'update']);
Route::delete('/internships/{id}',[InternshipController::class, 'destroy']);

// Note: /internships/matches route is defined above using StudentController for better matching



// Additional user management routes using UsersController (keeping for compatibility)
use App\Http\Controllers\UsersController;

Route::get('/users', [UsersController::class, 'index']);
Route::get('/users/{id}', [UsersController::class, 'show']);
Route::post('/users', [UsersController::class, 'store']);
Route::put('/users/{id}', [UsersController::class, 'update']);
Route::delete('/users/{id}', [UsersController::class, 'destroy']);



use App\Http\Controllers\ApplicationController;
use App\Http\Controllers\UploadController;

// ... other routes ...

// Uploads
Route::post('/uploads', [UploadController::class, 'store']);
Route::delete('/uploads/{id}', [UploadController::class, 'destroy']);

// Applications
Route::get('/applications', [ApplicationController::class, 'index'])->middleware('auth.multi');
Route::post('/applications', [ApplicationController::class, 'store']);
Route::patch('/applications/{id}', [ApplicationController::class, 'update'])->middleware('auth.multi');

// ====================================================
// Activity Logs Routes
// ====================================================
use App\Http\Controllers\ActivityLogController;
Route::get('/activity-logs', [ActivityLogController::class, 'index']);
Route::get('/activity-logs/statistics', [ActivityLogController::class, 'statistics']);
Route::post('/activity-logs', [ActivityLogController::class, 'store']);

// ====================================================
// Analytics Routes
// ====================================================
use App\Http\Controllers\AnalyticsController;
Route::get('/analytics', [AnalyticsController::class, 'getAnalytics']);

// ====================================================
// MOA Documents Routes
// ====================================================
use App\Http\Controllers\MOAController;
Route::get('/moa-documents', [MOAController::class, 'index']);
Route::post('/moa-documents', [MOAController::class, 'store']);
Route::patch('/moa-documents/{id}', [MOAController::class, 'update']);
Route::get('/moa-documents/{id}/download', [MOAController::class, 'download']);
Route::delete('/moa-documents/{id}', [MOAController::class, 'destroy']);
Route::get('/moa-documents/statistics', [MOAController::class, 'statistics']);

// ====================================================
// Notifications Routes
// ====================================================
use App\Http\Controllers\NotificationController;
Route::get('/notifications', [NotificationController::class, 'index']);
Route::post('/notifications', [NotificationController::class, 'store']);
Route::patch('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
Route::patch('/notifications/mark-all-read', [NotificationController::class, 'markAllAsRead']);
Route::get('/notifications/statistics', [NotificationController::class, 'statistics']);

// ====================================================
// Partnership Recommendations Routes
// ====================================================
use App\Http\Controllers\PartnershipRecommendationController;
Route::get('/partnership-recommendations', [PartnershipRecommendationController::class, 'index']);
Route::get('/partnership-recommendations/filter-options', [PartnershipRecommendationController::class, 'getFilterOptions']);
Route::get('/partnership-recommendations/school-needs', [PartnershipRecommendationController::class, 'getSchoolNeedsCategories']);
Route::get('/partnership-recommendations/statistics', [PartnershipRecommendationController::class, 'getStatistics']);
Route::get('/partnership-recommendations/{id}', [PartnershipRecommendationController::class, 'show']);
Route::post('/partnership-recommendations', [PartnershipRecommendationController::class, 'store']);

// ====================================================
// Online Partnership Recommendations Routes
// ====================================================
use App\Http\Controllers\OnlinePartnershipController;
Route::get('/online-partnerships/recommendations', [OnlinePartnershipController::class, 'getOnlineRecommendations']);
Route::get('/online-partnerships/cached', [OnlinePartnershipController::class, 'getCachedRecommendations']);
Route::get('/online-partnerships/search', [OnlinePartnershipController::class, 'searchCompanies']);

// ====================================================
// Monitoring Routes
// ====================================================
use App\Http\Controllers\MonitoringController;
Route::get('/monitoring/applications', [MonitoringController::class, 'getStudentApplications']);
Route::get('/monitoring/statistics', [MonitoringController::class, 'getApplicationStatistics']);
Route::get('/monitoring/applications/{id}', [MonitoringController::class, 'getApplicationDetails']);
Route::put('/monitoring/applications/{id}/status', [MonitoringController::class, 'updateApplicationStatus']);
Route::get('/monitoring/applications/export', [MonitoringController::class, 'exportApplications']);

// ====================================================
// Student Applications Routes (Public)
// ====================================================
Route::prefix('applications')->group(function () {
    Route::get('/student/{studentId}', [StudentApplicationController::class, 'getStudentApplications']);
    Route::get('/student/{studentId}/stats', [StudentApplicationController::class, 'getApplicationStats']);
    Route::get('/{applicationId}', [StudentApplicationController::class, 'getApplication']);
});

// ====================================================
// Post-Internship Assessment Routes (Public)
// ====================================================
Route::prefix('assessments')->group(function () {
    Route::get('/completed/{studentId}', [AssessmentController::class, 'getCompletedInternships']);
    Route::post('/', [AssessmentController::class, 'store']);
    Route::get('/validation', [AssessmentController::class, 'getAssessmentsForValidation']);
    Route::get('/{assessmentId}', [AssessmentController::class, 'getAssessmentDetails']);
    Route::put('/{assessmentId}/validate', [AssessmentController::class, 'validateAssessment']);
});

// ====================================================
// Ongoing OJT Routes (Authenticated)
// ====================================================
Route::middleware('auth.multi')->group(function () {
    Route::prefix('ongoing-ojts')->group(function () {
        Route::get('/', [OngoingOjtController::class, 'getAllOngoingOjts']);
        Route::get('/partner', [OngoingOjtController::class, 'getPartnerOngoingOjts']);
        Route::get('/statistics', [OngoingOjtController::class, 'getStatistics']);
        Route::put('/{id}/status', [OngoingOjtController::class, 'updateStatus']);
    });
});

// ====================================================
// Ongoing OJT Routes (Public for Students)
// ====================================================
Route::prefix('ongoing-ojts')->group(function () {
    Route::get('/student/{studentId}', [OngoingOjtController::class, 'getStudentOngoingOjts']);
});

// Student Evaluation Routes
Route::prefix('student-evaluations')->group(function () {
    Route::get('/check/{studentId}', [StudentEvaluationController::class, 'checkEvaluationAvailability']);
    Route::get('/student/{studentId}', [StudentEvaluationController::class, 'getStudentEvaluations']);
    Route::post('/', [StudentEvaluationController::class, 'store']);
    Route::get('/statistics', [StudentEvaluationController::class, 'getStatistics']);
});

// Evaluation Review Routes (for Admin/SuperAdmin)
Route::prefix('evaluation-review')->group(function () {
    Route::get('/', [EvaluationReviewController::class, 'getAllEvaluations']);
    Route::get('/statistics', [EvaluationReviewController::class, 'getEvaluationStatistics']);
    Route::get('/export', [EvaluationReviewController::class, 'exportEvaluations']);
    Route::get('/{id}', [EvaluationReviewController::class, 'getEvaluationDetails']);
});

// Partner Evaluation Routes
Route::prefix('partner-evaluations')->group(function () {
    Route::post('/', [PartnerEvaluationController::class, 'store']);
    Route::get('/ojt/{ojtId}', [PartnerEvaluationController::class, 'getByOjt']);
    Route::get('/', [PartnerEvaluationController::class, 'getAllEvaluations']);
    Route::get('/statistics', [PartnerEvaluationController::class, 'getStatistics']);
});

// ====================================================
// Partnership Expiration Notification Routes
// ====================================================
use App\Http\Controllers\PartnershipExpirationController;
Route::post('/send-expiration-notification', [PartnershipExpirationController::class, 'sendExpirationNotification']);
Route::post('/send-bulk-expiration-notifications', [PartnershipExpirationController::class, 'sendBulkExpirationNotifications']);
Route::post('/send-partner-welcome', [PartnershipExpirationController::class, 'sendPartnerWelcome']);

// ====================================================
// Fallback for undefined routes (MUST BE LAST)
// ====================================================
Route::fallback(function () {
    return response()->json([
        'success' => false,
        'message' => 'API endpoint not found'
    ], 404);
});

// ====================================================
// Student Token Routes (Admin & Student)
// ====================================================
// ADMIN
Route::post('/admin/student-tokens', [StudentTokenController::class, 'adminGenerate']);

// STUDENT
Route::post('/student-tokens/validate', [StudentTokenController::class, 'validateToken']);
Route::post('/student-tokens/redeem',   [StudentTokenController::class, 'redeem']);

// Optional: debug SMTP quickly
Route::post('/debug/mail', function (Request $r) {
    try {
        \Mail::raw("Mail debug ping ".now(), function($m) use ($r){
            $m->from(config('mail.from.address'), config('mail.from.name'));
            $m->to($r->input('to', config('mail.from.address')))
              ->subject('Mail Debug');
        });
        return response()->json(['ok'=>true,'msg'=>'Sent (check Inbox/Spam).']);
    } catch (\Throwable $e) {
        return response()->json(['ok'=>false,'error'=>$e->getMessage()], 500);
    }
});
