<?php

namespace App\Http\Controllers;

use App\Mail\ApplicationStatusMail;
use App\Models\Application;
use App\Models\ImmersionOpportunity;
use App\Models\Notification;
use App\Models\OngoingOjt;
use App\Traits\LogsActivity;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;

class ApplicationController extends Controller
{
    use LogsActivity;
    public function index(Request $request)
    {
        $status  = $request->query('status');  // pending|accepted|rejected|completed
        $program = $request->query('program');
        $q       = $request->query('q');

        $apps = Application::query()
            ->with(['student']) // Load student relationship
            ->when($status, fn($qr) => $qr->where('status', $status))
            ->when($program, fn($qr) => $qr->where('program', $program))
            ->when($q, function ($qr) use ($q) {
                $qr->where(function ($inner) use ($q) {
                    $inner->where('full_name', 'like', "%$q%")
                          ->orWhere('student_id', 'like', "%$q%")
                          ->orWhere('email', 'like', "%$q%")
                          ->orWhereHas('student', function($studentQuery) use ($q) {
                              $studentQuery->where('first_name', 'like', "%$q%")
                                         ->orWhere('last_name', 'like', "%$q%")
                                         ->orWhere('student_id', 'like', "%$q%");
                          });
                });
            });

        // Check if user is authenticated and filter by partner if applicable
        $user = Auth::user();
        
        // Debug logging
        \Log::info('ApplicationController::index - Auth check', [
            'user' => $user ? [
                'id' => $user->id,
                'email' => $user->email,
                'class' => get_class($user)
            ] : null,
            'token' => $request->bearerToken() ? 'present' : 'missing',
            'headers' => $request->headers->all()
        ]);
        
        if ($user) {
            // If user is a partner, only show applications for their opportunities
            if ($user instanceof \App\Models\PartnerLogin) {
                // Get the partner information from partners table
                $partner = \App\Models\Partner::where('name', $user->name)
                    ->orWhere('corporate_name', $user->company)
                    ->first();
                
                if ($partner) {
                    // Get opportunity IDs for this partner
                    $partnerOpportunityIds = \App\Models\ImmersionOpportunity::where('partner_id', $partner->id)
                        ->pluck('id')
                        ->toArray();
                    
                    if (!empty($partnerOpportunityIds)) {
                        $apps->whereIn('internship_id', $partnerOpportunityIds);
                    } else {
                        // If partner has no opportunities, return empty result
                        $apps->where('id', 0); // This will return no results
                    }
                }
            }
            // For other roles (admin, coordinator, etc.), show all applications
        }
        // For unauthenticated users, show all applications (if needed)

        $apps = $apps->orderByDesc('created_at')->get();

        return response()->json(['ok' => true, 'data' => $apps]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'student_id'          => ['required','string'],
            'immersion_opportunity_id' => ['required','integer','exists:immersion_opportunities,id'],
            'full_name'           => ['required','string'],
            'email'               => ['required','email'],
            'phone'               => ['nullable','string'],
            'cover_message'       => ['nullable','string'],

            // optional profile mirrors
            'program'             => ['nullable','string'],
            'year_level'          => ['nullable','string'],
            'school_name'         => ['nullable','string'],
            'gwa'                 => ['nullable','string'],
            'required_hours'      => ['nullable','integer'],

            // { resume:{id,url,filename}, transcript:{...}, endorsement:{...}, letter_of_intent:{...}, portfolio:{...} }
            'documents'           => ['nullable','array'],

            // snapshot from FE; fallback to DB if empty
            'internship_snapshot' => ['nullable','array'],
        ]);

        // Map immersion_opportunity_id to internship_id for database compatibility
        $data['internship_id'] = $data['immersion_opportunity_id'];
        unset($data['immersion_opportunity_id']);

        if (empty($data['internship_snapshot'])) {
            $opportunity = \App\Models\ImmersionOpportunity::findOrFail($data['internship_id']);
            $data['internship_snapshot'] = [
                'company'      => $opportunity->company_name,
                'position'     => $opportunity->position,
                'location'     => $opportunity->location,
                'duration'     => $opportunity->duration,
                'tags'         => explode(',', $opportunity->skills ?? ''),
                'success_rate' => 0,
            ];
        }

        $app = Application::create($data);

        return response()->json(['ok' => true, 'data' => $app], 201);
    }

    public function update(Request $request, $id)
    {
        \Log::info("ApplicationController::update called", [
            'id' => $id,
            'request_data' => $request->all(),
            'user' => auth()->user() ? auth()->user()->toArray() : 'not authenticated'
        ]);
        
        $app = Application::findOrFail($id);
        $oldStatus = $app->status;

        $validated = $request->validate([
            'status' => ['required', Rule::in(['pending','under_review','accepted','declined','completed'])],
        ]);

        \Log::info("ApplicationController::update validation passed", [
            'id' => $id,
            'old_status' => $oldStatus,
            'new_status' => $validated['status']
        ]);

        $app->update(['status' => $validated['status']]);

        \Log::info("ApplicationController::update completed", [
            'id' => $id,
            'updated_status' => $app->fresh()->status
        ]);

        // Handle slot management for accepted/declined applications
        $this->handleSlotManagement($app, $oldStatus, $validated['status']);

        // Collect partner contact info for the email
        $partnerEmail = null;
        $partnerPhone = null;
        $company      = $app->internship_snapshot['company']  ?? null;
        $position     = $app->internship_snapshot['position'] ?? null;

        try {
            if (!$company || !$position || !$partnerEmail) {
                $opportunity = \App\Models\ImmersionOpportunity::find($app->internship_id);
                if ($opportunity) {
                    $company      = $company      ?: $opportunity->company_name;
                    $position     = $position     ?: $opportunity->position;
                    $partnerEmail = $partnerEmail ?: $opportunity->email;
                    $partnerPhone = $partnerPhone ?: $opportunity->phone;
                }
            }

            $studentName = $app->student ? 
                ($app->student->full_name ?: $app->student->student_id) : 
                ($app->full_name ?: 'Student');

            Mail::to($app->email)->send(new ApplicationStatusMail(
                $app->status,
                $studentName,
                $company ?: 'Partner Company',
                $position ?: 'OJT Position',
                $partnerEmail,
                $partnerPhone
            ));

            $emailSent = true;
        } catch (\Throwable $e) {
            // optional: \Log::error('Application status mail failed', ['e' => $e->getMessage()]);
            $emailSent = false;
        }

        // Create notification for student when application is accepted
        if ($validated['status'] === 'accepted') {
            $this->createStudentAcceptanceNotification($app);
            $this->createOngoingOjtRecord($app);
        }

        // Log the activity
        switch($validated['status']) {
            case 'accepted':
                $actionText = 'Accepted application';
                break;
            case 'rejected':
                $actionText = 'Rejected application';
                break;
            case 'completed':
                $actionText = 'Marked application as completed';
                break;
            case 'pending':
                $actionText = 'Reset application to pending';
                break;
            default:
                $actionText = 'Updated application status';
                break;
        }

            $studentName = $app->student ? ($app->student->full_name ?: $app->student->student_id) : ($app->full_name ?: 'Student');
            $this->logActivity(
                'Review Student Applications',
                $actionText,
                "{$studentName} - " . (isset($app->internship_snapshot['position']) ? $app->internship_snapshot['position'] : 'Internship'),
            "Application status changed from {$oldStatus} to {$validated['status']}",
            'completed',
            [
                'application_id' => $app->id,
                'student_name' => $studentName,
                'old_status' => $oldStatus,
                'new_status' => $validated['status'],
                'internship_id' => $app->internship_id,
                'email_sent' => $emailSent,
            ]
        );

        return response()->json([
            'ok'         => true,
            'data'       => $app->fresh(),
            'email_sent' => $emailSent,
        ]);
    }

    /**
     * Create ongoing OJT record when application is accepted
     */
    private function createOngoingOjtRecord($application)
    {
        try {
            // Get opportunity details
            $opportunity = \App\Models\ImmersionOpportunity::find($application->internship_id);
            $partner = null;
            
            if ($opportunity) {
                $partner = $opportunity->partner;
            }
            
            // Get partner ID from opportunity or application
            $partnerId = null;
            if ($partner) {
                $partnerId = $partner->id;
            } elseif ($opportunity && $opportunity->partner_id) {
                $partnerId = $opportunity->partner_id;
            }
            
            // Create ongoing OJT record
            \App\Models\OngoingOjt::create([
                'application_id' => $application->id,
                'student_id' => $application->student_id,
                'partner_id' => $partnerId,
                'company_name' => $application->internship_snapshot['company'] ?? ($opportunity ? $opportunity->company_name : 'Unknown Company'),
                'position' => $application->internship_snapshot['position'] ?? ($opportunity ? $opportunity->position : 'Unknown Position'),
                'program' => $application->program ?? 'Unknown Program',
                'year_level' => $application->year_level ?? 'Unknown',
                'school_name' => $application->school_name ?? 'NU Lipa',
                'start_date' => now()->toDateString(),
                'expected_end_date' => $opportunity ? $opportunity->end_date : now()->addMonths(3)->toDateString(),
                'status' => 'in_progress',
                'hours_completed' => 0,
                'required_hours' => $application->required_hours ?? 200,
                'supervisor_name' => $opportunity ? $opportunity->contact_person : null,
                'supervisor_email' => $opportunity ? $opportunity->email : null,
                'supervisor_phone' => $opportunity ? $opportunity->phone : null,
                'notes' => 'OJT program started after application acceptance',
                'created_by' => Auth::id(),
            ]);
            
            \Log::info('Ongoing OJT record created', [
                'application_id' => $application->id,
                'student_id' => $application->student_id,
                'partner_id' => $partnerId
            ]);
            
        } catch (\Throwable $e) {
            \Log::error('Failed to create ongoing OJT record', [
                'application_id' => $application->id,
                'student_id' => $application->student_id,
                'error' => $e->getMessage()
            ]);
        }
    }
    private function createStudentAcceptanceNotification($application)
    {
        try {
            $company = $application->internship_snapshot['company'] ?? 'Partner Company';
            $position = $application->internship_snapshot['position'] ?? 'OJT Position';
            
            // Create notification for the student
            Notification::createForUser(
                $application->student_id,
                'student',
                'application_accepted',
                'Application Accepted! 🎉',
                "Congratulations! Your application for {$position} at {$company} has been accepted. You can now start your OJT program. Please check your ongoing OJT status in your dashboard.",
                [
                    'application_id' => $application->id,
                    'company' => $company,
                    'position' => $position,
                    'accepted_date' => now()->toISOString(),
                    'redirect_to' => '/ongoing-ojt'
                ],
                'high'
            );
        } catch (\Throwable $e) {
            // Log error but don't fail the application update
            \Log::error('Failed to create student acceptance notification', [
                'application_id' => $application->id,
                'student_id' => $application->student_id,
                'error' => $e->getMessage()
            ]);
        }
    }

    /**
     * Handle slot management when application status changes
     */
    private function handleSlotManagement($application, $oldStatus, $newStatus)
    {
        $opportunity = \App\Models\ImmersionOpportunity::find($application->internship_id);
        if (!$opportunity) {
            return;
        }

        // If application was just accepted
        if ($newStatus === 'accepted' && $oldStatus !== 'accepted') {
            // Decrease available slots
            if ($opportunity->available_slots > 0) {
                $opportunity->decrement('available_slots');
            }
        }
        
        // If application was previously accepted but now declined/other status
        elseif ($oldStatus === 'accepted' && $newStatus !== 'accepted') {
            // Increase available slots back
            if ($opportunity->available_slots < $opportunity->slots) {
                $opportunity->increment('available_slots');
            }
        }
    }
}
