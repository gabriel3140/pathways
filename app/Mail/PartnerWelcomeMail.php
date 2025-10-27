<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class PartnerWelcomeMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $partnerName;
    public string $corporateName;
    public string $initials;
    public string $partnershipCategory;
    public string $industryType;
    public string $description;
    public string $effectivityPeriod;
    public string $dateSigned;
    public string $expiryDate;
    public string $status;

    /**
     * Create a new message instance.
     */
    public function __construct(
        string $partnerName,
        string $corporateName,
        string $initials,
        string $partnershipCategory,
        string $industryType,
        string $description,
        string $effectivityPeriod,
        string $dateSigned,
        string $expiryDate,
        string $status
    ) {
        $this->partnerName = $partnerName;
        $this->corporateName = $corporateName;
        $this->initials = $initials;
        $this->partnershipCategory = $partnershipCategory;
        $this->industryType = $industryType;
        $this->description = $description;
        $this->effectivityPeriod = $effectivityPeriod;
        $this->dateSigned = $dateSigned;
        $this->expiryDate = $expiryDate;
        $this->status = $status;
    }

    /**
     * Build the message.
     */
    public function build()
    {
        return $this->subject("Welcome to NU Pathways Partnership Program - {$this->corporateName}")
            ->markdown('emails.partnership.welcome')
            ->with([
                'partnerName' => $this->partnerName,
                'corporateName' => $this->corporateName,
                'initials' => $this->initials,
                'partnershipCategory' => $this->partnershipCategory,
                'industryType' => $this->industryType,
                'description' => $this->description,
                'effectivityPeriod' => $this->effectivityPeriod,
                'dateSigned' => $this->dateSigned,
                'expiryDate' => $this->expiryDate,
                'status' => $this->status,
            ]);
    }
}