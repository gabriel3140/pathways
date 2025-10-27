<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class StudentTokenMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $token,
        public ?string $expiresHuman = null
    ) {}

    public function build()
    {
        return $this->from(config('mail.from.address'), config('mail.from.name'))
            ->subject('Your NU Pathways Registration Token')
            ->view('emails.student_token')
            ->with([
                'token' => $this->token,
                'expiresHuman' => $this->expiresHuman,
            ]);
    }
}
