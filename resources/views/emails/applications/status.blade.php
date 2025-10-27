@component('mail::message')
# OJT Application Update

Hi {{ $studentName }},

Your application for **{{ $position }}** at **{{ $company }}** has been **{{ strtoupper($status) }}**.

@component('mail::panel')
**Status:** {{ ucfirst($status) }}  
**Company:** {{ $company }}  
**Position:** {{ $position }}
@endcomponent

@if($status === 'accepted')
Great news! The partner may reach out to you soon. You can also contact them:
- **Email:** {{ $partnerEmail ?? '—' }}
- **Phone:** {{ $partnerPhone ?? '—' }}
@endif

Thanks,  
**{{ config('app.name') }}**
@endcomponent
