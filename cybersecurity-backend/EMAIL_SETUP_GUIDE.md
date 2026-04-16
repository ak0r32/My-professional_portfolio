# Email Setup Guide for Contact Form

## Current Status
The contact form system is fully implemented with security features:
- ✅ Rate limiting (5 requests/hour per IP)
- ✅ Spam detection
- ✅ Email validation
- ✅ Message validation
- ✅ Frontend integration

## Step 1: Choose Email Service

### Option A: Use Gmail (Recommended for Real Emails)
1. **Enable 2-Step Verification** on your Google account:
   - Go to https://myaccount.google.com/security
   - Click "2-Step Verification" and follow the steps

2. **Generate App Password**:
   - Go to https://myaccount.google.com/apppasswords
   - Select "Mail" as the app
   - Select "Windows Computer" as the device
   - Click "Generate"
   - Copy the 16-character password

3. **Update `.env` file** in `cybersecurity-backend/`:
   ```env
   SMTP_HOST="smtp.gmail.com"
   SMTP_PORT="587"
   SMTP_SECURE="false"
   SMTP_USER="kumaraniket59141@gmail.com"
   SMTP_PASS="your-16-character-app-password"  # ← PASTE HERE
   SMTP_FROM="noreply@cybersecurity.dev"
   CONTACT_EMAIL="kumaraniket59159141@gmail.com"
   ```

### Option B: Use Ethereal.Email (For Testing Only)
- Already configured in `.env`
- Emails go to https://ethereal.email (not your real Gmail)
- Check the website for test emails

## Step 2: Start the System

### 1. Start Backend Server
Open **Command Prompt** (NOT PowerShell):
```cmd
cd cybersecurity-backend
start-5007.bat
```

You should see:
```
🚀 Server running on port 5007
📁 Environment: development
🔗 CORS Origin: http://localhost:3000
📊 Database: Connected
```

### 2. Start Frontend Server
Open another **Command Prompt**:
```cmd
cd portfolio-website
npm run dev
```

## Step 3: Test the System

### Test 1: Check Server Health
Open browser and go to: http://localhost:5007/health

Should show: `{"status":"healthy","timestamp":"...","service":"cybersecurity-backend","version":"1.0.0"}`

### Test 2: Test Contact API Directly
Open browser and go to: http://localhost:5007/

Should show API documentation with contact endpoints.

### Test 3: Use the Contact Form
1. Go to: http://localhost:3000
2. Scroll to Contact section
3. Fill out the form:
   - Name: Test User
   - Email: test@example.com
   - Message: Testing the contact form system
4. Click "Send Message"

## Step 4: Check Email Delivery

### If using Gmail:
1. Check your Gmail inbox: kumaraniket59141@gmail.com
2. Look for email with subject: "New Contact Form Submission from Test User"
3. Check spam folder if not in inbox

### If using Ethereal.Email:
1. Go to: https://ethereal.email
2. Login with:
   - Email: test@ethereal.email
   - Password: testpassword
3. Check "Messages" tab

## Step 5: Check Console Logs

### Backend Console Should Show:
```
📧 Attempting to send email...
From: noreply@cybersecurity.dev
To: kumaraniket59141@gmail.com
Subject: New Contact Form Submission from Test User
✅ Email sent successfully!
Message ID: <unique-id>
Preview URL: https://ethereal.email/message/<id>  (if using ethereal)
```

### Frontend Console Should Show:
No errors. Form should show "Message Sent!" success message.

## Troubleshooting

### Issue 1: "Failed to send email"
**Check:**
1. Backend server running? (port 5007)
2. SMTP credentials correct?
3. Gmail App Password generated correctly?

### Issue 2: "Rate limit exceeded"
**Solution:** Wait 1 hour or change IP address

### Issue 3: "Message contains suspicious content"
**Solution:** Avoid spam keywords in test message

### Issue 4: Backend won't start
**Check:**
1. Port 5007 not in use by another program
2. Node.js installed (node -v)
3. Dependencies installed (npm install in cybersecurity-backend)

## Security Features Working
- ✅ Rate limiting: 5 requests/hour per IP
- ✅ Spam detection: Blocks viagra, casino, etc.
- ✅ Email validation: Blocks disposable emails
- ✅ Message validation: Minimum 5 words
- ✅ Input sanitization: Zod schema validation

## Next Steps
1. Test with real Gmail SMTP for actual email delivery
2. Monitor backend logs for email sending status
3. Test spam detection with suspicious content
4. Test rate limiting by sending 6 messages quickly

## Support
If issues persist, check:
1. Backend console logs for errors
2. Frontend browser console (F12 → Console)
3. Email service provider status