<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class LoginTokenMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $token;
    public string $expiresAtIso;

    /**
     * Create a new message instance.
     */
    public function __construct(string $token, string $expiresAtIso)
    {
        $this->token = $token;
        $this->expiresAtIso = $expiresAtIso;
    }

    /**
     * Build the message.
     */
    public function build()
{
    $frontend = config('app.frontend_url', 'http://localhost:3000'); // updated default
    $link = rtrim($frontend, '/') . '/token-input?token=' . urlencode($this->token);

    return $this->subject('Your NU Pathways One-Time Login Token')
        ->markdown('emails.tokens.login', [
            'token' => $this->token,
            'expiresAtIso' => $this->expiresAtIso,
            'tokenLink' => $link,
        ]);
}
}
