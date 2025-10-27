<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class ApplicationStatusMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $status;
    public string $studentName;
    public string $company;
    public string $position;
    public ?string $partnerEmail;
    public ?string $partnerPhone;

    /**
     * @param string $status        accepted|declined|under_review|pending
     * @param string $studentName   e.g. "Juan Dela Cruz"
     * @param string $company       e.g. "ACME Corp"
     * @param string $position      e.g. "Software Intern"
     * @param string|null $partnerEmail
     * @param string|null $partnerPhone
     */
    public function __construct(
        string $status,
        string $studentName,
        string $company,
        string $position,
        ?string $partnerEmail = null,
        ?string $partnerPhone = null
    ) {
        $this->status       = $status;
        $this->studentName  = $studentName;
        $this->company      = $company;
        $this->position     = $position;
        $this->partnerEmail = $partnerEmail;
        $this->partnerPhone = $partnerPhone;
    }

    public function build()
    {
        $subject = match ($this->status) {
            'accepted'     => 'Your OJT Application Was Accepted',
            'declined'     => 'Your OJT Application Was Declined',
            'under_review' => 'Your OJT Application Is Under Review',
            default        => 'Your OJT Application Status Updated',
        };

        return $this->subject($subject)
            ->markdown('emails.applications.status');
    }
}
