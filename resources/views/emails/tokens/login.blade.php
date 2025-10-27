@component('mail::message')
# Your One-Time Login Token

Use the token below to start your student registration.  
**This token can be used once** and will expire shortly.

@component('mail::panel')
## {{ $token }}
@endcomponent

Click the button to open the token page with the code prefilled:

@component('mail::button', ['url' => $tokenLink])
Open Token Page
@endcomponent

**Expires at:** {{ \Carbon\Carbon::parse($expiresAtIso)->format('M d, Y h:i A') }}

If the button doesn't work, copy and paste this URL into your browser:
{{ $tokenLink }}

Thanks,  
**NU Pathways**
@endcomponent
