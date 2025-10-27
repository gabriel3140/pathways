<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class PartnershipExpirationMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $partnerName;
    public string $expiryDate;
    public int $daysUntilExpiry;
    public string $corporateName;
    public string $initials;
    public string $partnershipCategory;
    public string $description;

    /**
     * Create a new message instance.
     */
    public function __construct(
        string $partnerName,
        string $expiryDate,
        int $daysUntilExpiry,
        string $corporateName,
        string $initials,
        string $partnershipCategory,
        string $description
    ) {
        $this->partnerName = $partnerName;
        $this->expiryDate = $expiryDate;
        $this->daysUntilExpiry = $daysUntilExpiry;
        $this->corporateName = $corporateName;
        $this->initials = $initials;
        $this->partnershipCategory = $partnershipCategory;
        $this->description = $description;
    }

    /**
     * Build the message.
     */
    public function build()
    {
        return $this->subject("Partnership Expiration Reminder - {$this->corporateName}")
            ->markdown('emails.partnership.expiration')
            ->with([
                'partnerName' => $this->partnerName,
                'expiryDate' => $this->expiryDate,
                'daysUntilExpiry' => $this->daysUntilExpiry,
                'corporateName' => $this->corporateName,
                'initials' => $this->initials,
                'partnershipCategory' => $this->partnershipCategory,
                'description' => $this->description,
            ]);
    }
}

