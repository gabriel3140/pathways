<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }
        .container {
            background-color: #f9f9f9;
            border-radius: 8px;
            padding: 30px;
            border: 1px solid #ddd;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
        }
        .header h1 {
            color: #2c3e50;
            margin: 0;
            font-size: 24px;
        }
        .reset-code {
            background-color: #3498db;
            color: white;
            font-size: 32px;
            font-weight: bold;
            text-align: center;
            padding: 20px;
            border-radius: 8px;
            margin: 30px 0;
            letter-spacing: 8px;
        }
        .content {
            background-color: white;
            padding: 20px;
            border-radius: 6px;
            margin: 20px 0;
        }
        .warning {
            background-color: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 15px;
            margin: 20px 0;
            border-radius: 4px;
        }
        .footer {
            text-align: center;
            color: #7f8c8d;
            font-size: 12px;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
        }
        .info-box {
            background-color: #e8f4f8;
            padding: 15px;
            border-radius: 6px;
            margin: 15px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔐 Password Reset Request</h1>
        </div>

        <div class="content">
            <p>Hello <strong>{{ $studentName }}</strong>,</p>
            
            <p>We received a request to reset your password for your NU Pathways student account.</p>
            
            <p>Your password reset code is:</p>
            
            <div class="reset-code">
                {{ $resetCode }}
            </div>

            <div class="info-box">
                <p style="margin: 0;"><strong>⏱️ Important:</strong> This code will expire in <strong>{{ $expiresInMinutes }} minutes</strong>.</p>
            </div>

            <p>To reset your password:</p>
            <ol>
                <li>Return to the password reset page</li>
                <li>Enter this code when prompted</li>
                <li>Create your new password</li>
            </ol>
        </div>

        <div class="warning">
            <strong>⚠️ Security Notice:</strong>
            <ul style="margin: 10px 0;">
                <li>Do not share this code with anyone</li>
                <li>If you didn't request this reset, please ignore this email</li>
                <li>Your password will remain unchanged if you don't use this code</li>
            </ul>
        </div>

        <div class="footer">
            <p>This is an automated message from NU Pathways System</p>
            <p>National University - Lipa</p>
            <p>&copy; {{ date('Y') }} NU Pathways. All rights reserved.</p>
        </div>
    </div>
</body>
</html>

