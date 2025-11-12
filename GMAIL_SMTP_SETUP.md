# Gmail SMTP Configuration Guide

This guide will help you configure Gmail SMTP for sending email notifications when documents are updated.

## Step 1: Enable 2-Step Verification and Generate App Password

1. Go to your Google Account settings: https://myaccount.google.com/
2. Navigate to **Security** → **2-Step Verification** and enable it if not already enabled
3. Go to **Security** → **App passwords** (you may need to search for it)
4. Select **Mail** as the app and **Other (Custom name)** as the device
5. Enter a name like "Laravel DTS" and click **Generate**
6. **Copy the 16-character app password** (you'll need this for the .env file)

## Step 2: Configure .env File

Add the following configuration to your `.env` file:

```env
# Mail Configuration
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-16-character-app-password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=your-email@gmail.com
MAIL_FROM_NAME="${APP_NAME}"
```

### Important Notes:

- **MAIL_USERNAME**: Your full Gmail address (e.g., `yourname@gmail.com`)
- **MAIL_PASSWORD**: The 16-character app password generated in Step 1 (NOT your regular Gmail password)
- **MAIL_ENCRYPTION**: Use `tls` for Gmail (port 587) or `ssl` for port 465
- **MAIL_FROM_ADDRESS**: Should match your Gmail address
- **MAIL_FROM_NAME**: The name that will appear as the sender (defaults to your app name)

## Step 3: Test the Configuration

After updating your `.env` file, clear the configuration cache:

```bash
php artisan config:clear
```

You can test the email functionality by updating a document in your system. The email notification will be sent to:
- The document owner
- The current handler (if the document is being processed)

## Troubleshooting

### Error: "Authentication failed"
- Make sure you're using an **App Password**, not your regular Gmail password
- Verify that 2-Step Verification is enabled on your Google account
- Double-check that the app password is copied correctly (no spaces)

### Error: "Connection timeout"
- Check your firewall settings
- Verify that port 587 (TLS) or 465 (SSL) is not blocked
- Try using `ssl` encryption with port 465 instead

### Emails not sending
- Check Laravel logs: `storage/logs/laravel.log`
- Verify all .env variables are set correctly
- Make sure `MAIL_MAILER=smtp` is set (not `log`)

## Alternative: Using OAuth2 (Advanced)

For production environments, consider using OAuth2 instead of App Passwords for better security. This requires additional setup with Google Cloud Console.



