<!DOCTYPE html>
<html>
  <body style="font-family:Arial, Helvetica, sans-serif; color:#0f172a;">
    <h2>Welcome to NU Pathways</h2>
    <p>Use the one-time token below to register your student account.</p>

    <p style="font-size:18px;font-weight:bold;border:1px solid #e5e7eb;padding:12px;display:inline-block;border-radius:6px;">
      {{ $token }}
    </p>

    @if($expiresHuman)
      <p>This token will expire {{ $expiresHuman }}.</p>
    @endif

    <p>Go to the registration page and paste the token when asked.</p>
    <p>If you didn’t request this, you can ignore this email.</p>

    <p style="margin-top:24px;">— NU Pathways Team</p>
  </body>
</html>
