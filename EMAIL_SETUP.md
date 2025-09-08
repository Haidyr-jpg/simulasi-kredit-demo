# Email Configuration for User Management

This document explains how to configure email services for sending activation emails to users.

## Environment Variables

Add the following variables to your `.env.local` file:

```env
# Email Configuration (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@simulasi-kredit.com
```

## Supported Email Providers

### Gmail
1. Enable 2FA on your Google account
2. Generate an App Password: https://support.google.com/accounts/answer/185833
3. Use the App Password as `SMTP_PASS`

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-character-app-password
```

### Outlook/Hotmail
```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@outlook.com
SMTP_PASS=your-password
```

### Yahoo
```env
SMTP_HOST=smtp.mail.yahoo.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@yahoo.com
SMTP_PASS=your-app-password
```

### Custom SMTP
```env
SMTP_HOST=your-smtp-server.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-username
SMTP_PASS=your-password
```

## Email Features

### User Creation
- When a super admin creates a new user, an activation email is automatically sent
- The email contains a secure activation link that expires in 24 hours
- Users must click the link to activate their account and set their password

### Manual Activation Email
- Super admins can resend activation emails for users who haven't activated their accounts
- This is useful if the original email was lost or expired

### Email Templates
- Professional HTML email templates with responsive design
- Includes both HTML and plain text versions for compatibility
- Branded with your application styling

## Testing Email Configuration

You can test your email configuration by:

1. Creating a test user account
2. Checking the server logs for email sending status
3. Verifying that emails are received in the specified inbox

## Troubleshooting

### Common Issues

1. **Authentication Failed**
   - Check username and password
   - For Gmail, ensure you're using an App Password, not your regular password
   - Verify 2FA is enabled for Gmail

2. **Connection Timeout**
   - Check SMTP host and port settings
   - Verify firewall settings allow outbound SMTP connections
   - Try different ports (25, 465, 587)

3. **Emails Going to Spam**
   - Set up SPF records for your domain
   - Configure DKIM if using a custom domain
   - Use a reputable email service provider

4. **SSL/TLS Issues**
   - For port 465, set `SMTP_SECURE=true`
   - For port 587, set `SMTP_SECURE=false`
   - Check if your provider requires specific security settings

### Development Mode

For development, you can use services like:
- **Mailtrap**: https://mailtrap.io
- **Ethereal Email**: https://ethereal.email
- **Gmail** with proper App Password setup

Example Mailtrap configuration:
```env
SMTP_HOST=smtp.mailtrap.io
SMTP_PORT=2525
SMTP_SECURE=false
SMTP_USER=your-mailtrap-user
SMTP_PASS=your-mailtrap-pass
```

## Production Considerations

### Email Service Providers
For production, consider using dedicated email services:
- **SendGrid**: Reliable delivery, good analytics
- **Amazon SES**: Cost-effective for high volumes
- **Mailgun**: Developer-friendly API
- **Postmark**: Focus on transactional emails

### Security
- Use environment variables for all credentials
- Never commit email credentials to version control
- Regularly rotate email service passwords
- Monitor email sending logs for suspicious activity

### Deliverability
- Set up proper DNS records (SPF, DKIM, DMARC)
- Use a dedicated IP if sending high volumes
- Monitor bounce rates and spam complaints
- Maintain a clean email list

## Backup Options

If email sending fails:
- The system will log the error but won't fail user creation
- Super admins can manually resend activation emails
- Activation links can be copied and shared manually if needed
- Users can contact support for manual account activation
