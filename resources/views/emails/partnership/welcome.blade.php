@component('mail::message')
# Welcome to NU Pathways Partnership Program!

Dear {{ $partnerName }},

Congratulations! Your partnership with **{{ $corporateName }}** ({{ $initials }}) has been successfully added to the NU Pathways Partnership Repository.

## Partnership Details

- **Corporate Name:** {{ $corporateName }}
- **Initials:** {{ $initials }}
- **Partnership Category:** {{ $partnershipCategory }}
- **Industry Type:** {{ $industryType }}
- **Description:** {{ $description }}
- **Effectivity Period:** {{ $effectivityPeriod }}
- **Date Signed:** {{ $dateSigned }}
- **Expiry Date:** {{ $expiryDate }}
- **Status:** {{ $status }}

## What Happens Next

Your partnership is now active in our system. You will receive automated notifications regarding:
- Partnership expiration reminders (2 months before expiry)
- Renewal opportunities
- Important updates related to your partnership

## Contact Information

If you have any questions about your partnership or need assistance, please don't hesitate to contact our AILPO team.

Thank you for joining the NU Pathways Partnership Program. We look forward to a successful collaboration!

Best regards,<br>
{{ config('app.name') }} - AILPO Team

@component('mail::button', ['url' => config('app.url')])
Visit Our Website
@endcomponent

@component('mail::subcopy')
This is an automated welcome message sent when a new partnership is added to our repository. If you have any questions, please contact our AILPO team.
@endcomponent
@endcomponent

@component('mail::message')
# Reminder: Contract Expiration Notice

Dear {{ $partnerName }},

We hope this message finds you well. This is a friendly reminder that your partnership contract with **{{ $corporateName }}** ({{ $initials }}) under the NU Pathways Partnership Program is nearing its expiration date.

## Partnership Details

- **Corporate Name:** {{ $corporateName }}
- **Initials:** {{ $initials }}
- **Partnership Category:** {{ $partnershipCategory }}
- **Industry Type:** {{ $industryType }}
- **Description:** {{ $description }}
- **Effectivity Period:** {{ $effectivityPeriod }}
- **Date Signed:** {{ $dateSigned }}
- **Expiry Date:** {{ $expiryDate }}
- **Status:** {{ $status }}

## Renewal Options

We would like to know if you are interested in renewing your partnership with us. Please let us know your decision at your earliest convenience to ensure a seamless continuation of our collaboration.

## Contact Information

If you have any questions about your partnership or need assistance, please don't hesitate to contact our AILPO team.

Thank you for being a valued partner. We look forward to your response.

Best regards,<br>
{{ config('app.name') }} - AILPO Team

@component('mail::button', ['url' => config('app.url')])
Renew Partnership
@endcomponent

@component('mail::subcopy')
This is an automated message sent as a reminder for your partnership contract expiration. If you have any questions, please contact our AILPO team.
@endcomponent
@endcomponent