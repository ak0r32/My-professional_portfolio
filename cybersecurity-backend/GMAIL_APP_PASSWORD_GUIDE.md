# Gmail App Password Setup Guide

## Why You Need This
Your contact form is currently not sending emails because the SMTP password in `.env` file is set to `"your-app-password-here"`. You need to generate a real Gmail App Password for `alliotalliot205@gmail.com`.

## Step-by-Step Instructions

### Step 1: Enable 2-Step Verification
1. Go to [Google Account Security](https://myaccount.google.com/security)
2. Sign in with `alliotalliot205@gmail.com`
3. Under "Signing in to Google", find **2-Step Verification**
4. Click "Get started" and follow the prompts to enable it
5. You'll need to verify your phone number

### Step 2: Generate App Password
1. After enabling 2-Step Verification, go back to [Google Account Security](https://myaccount.google.com/security)
2. Under "Signing in to Google", find **App passwords**
3. Click on it
4. You may need to sign in again
5. Select **Mail** as the app
6. Select **Other (Custom name)** as the device
7. Enter a name like "Cybersecurity Portfolio"
8. Click **Generate**
9. **COPY THE 16-CHARACTER PASSWORD** (it will look like: `abcd efgh ijkl mnop`)

### Step 3: Update Your .env File
1. Open `cybersecurity-backend/.env` file
2. Find this line:
   ```
   SMTP_PASS="your-app-password-here"
   ```
3. Replace it with your actual app password (remove spaces):
   ```
   SMTP_PASS="abcdefghijklmnop"
   ```
4. Save the file

### Step 4: Restart Backend Server
1. Stop the backend server if it's running (Ctrl+C)
2. Restart it:
   ```
   cd cybersecurity-backend
   npm run dev
   ```

## Testing Email System

### Option 1: Use Mailtrap (No Gmail Required)
Run the test batch file:
```
cd cybersecurity-backend
TEST_EMAIL_NOW.bat
```

This uses Mailtrap's free test SMTP server. You can see emails at [https://mailtrap.io](https://mailtrap.io).

### Option 2: Test with Gmail (After Setup)
1. Start backend server:
   ```
   cd cybersecurity-backend
   npm run dev
   ```

2. Open your portfolio website: http://localhost:3000

3. Go to Contact section and send a test message

4. Check your email `kumaraniket59141@gmail.com` for the message

## Troubleshooting

### If emails still don't arrive:
1. **Check backend console logs** - Look for email service messages
2. **Check spam folder** - Emails might be marked as spam
3. **Verify SMTP settings** in `.env`:
   ```
   SMTP_HOST="smtp.gmail.com"
   SMTP_PORT="587"
   SMTP_SECURE="false"
   SMTP_USER="alliotalliot205@gmail.com"
   SMTP_PASS="your-app-password"  # ← Make sure this is correct
   SMTP_FROM="noreply@cybersecurity.dev"
   CONTACT_EMAIL="kumaraniket59141@gmail.com"
   ```

### Common Issues:
1. **"Invalid credentials"** - App password is wrong or 2-Step Verification not enabled
2. **"Connection refused"** - Check internet connection or firewall
3. **"Message not sent"** - Backend might be using file-based fallback (check `contact-messages` folder)

## File-Based Fallback
If SMTP fails, messages are saved to `cybersecurity-backend/contact-messages/` folder as JSON files. Check there if emails aren't arriving.

## Security Notes
- Never commit `.env` file to GitHub
- App passwords are safer than your main password
- You can revoke app passwords anytime from Google Account Security
- Use different app passwords for different applications