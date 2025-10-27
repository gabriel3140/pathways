@component('mail::message')
# Partnership Expiration Reminder

Dear {{ $partnerName }},

This is a reminder that your partnership agreement with **{{ $corporateName }}** ({{ $initials }}) is scheduled to expire in **{{ $daysUntilExpiry }} days**.

## Partnership Details

- **Corporate Name:** {{ $corporateName }}
- **Initials:** {{ $initials }}
- **Partnership Category:** {{ $partnershipCategory }}
- **Description:** {{ $description }}
- **Expiry Date:** {{ $expiryDate }}

## Next Steps

Please take the necessary actions to renew or extend your partnership agreement before the expiration date to ensure continued collaboration.

If you have any questions or concerns, please contact us as soon as possible.

Thank you for your continued partnership.

Best regards,<br>
{{ config('app.name') }} - AILPO Team

@component('mail::button', ['url' => config('app.url')])
Visit Our Website
@endcomponent

@component('mail::subcopy')
This is an automated notification sent 2 months before partnership expiration. If you have any questions, please contact our AILPO team.
@endcomponent
@endcomponent

