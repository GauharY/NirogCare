# NirogCare OTP Sending Issues - Debugging & Resolution Guide

## Problems Identified & Fixed

### 1. **Poor Error Handling in Resend API Calls**
**Problem:** The application wasn't providing detailed error messages when Resend API failed, making it impossible to debug the root cause.

**Solution:** 
- Added comprehensive error logging that captures:
  - HTTP status codes
  - Error messages and names
  - Full error objects for detailed analysis
  - Email validation before API calls
  - Environment variable validation at startup

**Files Modified:**
- `server/utils/verifyEmail.js` - Registration OTP sender
- `server/utils/mail.js` - Password reset OTP sender
- `server/index.js` - Startup validation

### 2. **Missing Environment Variable Validation**
**Problem:** If `RESEND_API_KEY` was missing or invalid, the application didn't fail gracefully, resulting in cryptic errors.

**Solution:**
- Added startup validation in `index.js` that checks for required environment variables:
  - `RESEND_API_KEY`
  - `JWT_SECRET_KEY`
  - `MONGO_URI`
- Application exits with clear error message if any are missing

### 3. **Email Format Validation Missing**
**Problem:** Invalid email addresses weren't being caught client-side or early server-side, causing unnecessary API calls.

**Solution:**
- Added email regex validation in both client-side service (`sendOTP.jsx`) and server-side handlers
- Provides immediate feedback to users about invalid email format

### 4. **Poor Client-Side Error Messages**
**Problem:** Users received generic "Failed to send OTP" messages without context about what went wrong.

**Solution:**
- Implemented status-code-specific error messages:
  - 400: Invalid email format
  - 404: User not found (for password reset)
  - 500: Server error
  - 502: Email service unavailable
- Added network error handling

## Verification Steps

### Step 1: Verify Environment Configuration
```bash
# Check that .env file has RESEND_API_KEY configured
cat server/.env | grep RESEND_API_KEY

# Expected output: RESEND_API_KEY=re_xxxxxxxxxxxxx
```

### Step 2: Verify Resend API Key is Valid
1. Go to https://resend.com
2. Log into your account
3. Check if the API key in `.env` matches your active key
4. Verify your domain is added and verified in Resend dashboard

### Step 3: Test OTP Sending
1. **For Registration:**
   - Go to signup page
   - Enter a valid email address
   - Click "Sign Up"
   - Check for OTP in email inbox or spam folder

2. **For Password Reset:**
   - Go to "Forgot Password" page
   - Enter a registered email
   - Check for OTP in email inbox or spam folder

### Step 4: Check Server Logs
```bash
# Terminal 1: Start the server
cd server
npm run dev

# Look for these success messages:
# ✅ All required environment variables are configured
# Registration OTP email sent successfully: { email: '...', resendEmailId: '...', timestamp: '...' }

# Or these error messages:
# ❌ Resend API Error: { message: '...', status: ... }
# ⚠️  WARNING: RESEND_API_KEY not found in environment variables
```

### Step 5: Monitor Browser Console
1. Open browser Developer Tools (F12)
2. Go to Console tab
3. Try signing up
4. Look for detailed error logs showing:
   - HTTP status codes
   - Specific error messages from server
   - Network response details

## Common Issues & Solutions

### Issue 1: "Failed to send OTP email" with 502 status
**Causes:**
- Resend API key is invalid or expired
- Resend domain not verified
- Email quota exceeded
- Invalid sender email format

**Solutions:**
1. Check RESEND_API_KEY in `.env` is correct
2. Log into https://resend.com and verify:
   - API key is active
   - Domain is verified (if using custom domain)
   - Current month's email quota not exceeded
3. Use the test email format: `sender@onboarding.resend.dev`

### Issue 2: "Email service not configured" error
**Cause:** `RESEND_API_KEY` environment variable is missing

**Solution:**
1. Open `server/.env`
2. Ensure `RESEND_API_KEY=re_xxxxxxxxxxxxx` is present
3. Restart the server
4. Check server logs for confirmation message

### Issue 3: "Invalid email format" error
**Cause:** User entered an invalid email address

**Solution:**
- Check email format: should be `name@domain.com`
- Ensure no spaces or special characters
- Verify domain exists and is reachable

### Issue 4: OTP not received in inbox
**Causes:**
- Email is being filtered to spam/junk folder
- Email provider is blocking Resend domain
- Email quota exceeded

**Solutions:**
1. Check spam/junk folder
2. Add `onboarding@resend.dev` to contacts (if using default domain)
3. For production, verify your own domain in Resend dashboard
4. Contact Resend support if quota issues persist

## Production Setup Checklist

- [ ] `RESEND_API_KEY` set in environment variables
- [ ] Resend account has active domain verification
- [ ] Custom domain configured if not using `onboarding.resend.dev`
- [ ] Email sender name matches domain setup (e.g., `support@yourdomain.com`)
- [ ] Tested OTP sending with real email addresses
- [ ] Monitored server logs for any errors
- [ ] Verified emails are not going to spam
- [ ] Set up monitoring for Resend API failures
- [ ] Created backup communication channel if email fails

## Testing OTP Sending Locally

### Using curl to test signup OTP:
```bash
curl -X POST http://localhost:3000/api/auth/sendOtpForRegister \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'

# Expected response:
# {
#   "message": "OTP sent successfully",
#   "status": true,
#   "resendId": "xxxxxxxxxxxxx"
# }
```

### Using curl to test password reset OTP:
```bash
curl -X POST http://localhost:3000/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"registered@example.com"}'

# Expected response:
# {
#   "message": "OTP sent successfully",
#   "status": true,
#   "resendId": "xxxxxxxxxxxxx"
# }
```

## Next Steps

1. **Restart the server** to apply all changes
2. **Test with a real email address** (yours or a test email)
3. **Check server logs** for success/error messages
4. **Check inbox/spam** folder for OTP email
5. **Monitor browser console** for detailed error information if issues occur

## Support Resources

- Resend Documentation: https://resend.com/docs
- MongoDB Connection Issues: Check MONGO_URI in `.env`
- Email Deliverability: Check Resend dashboard for sender reputation
- Server Logs: Run `npm run dev` and watch terminal for detailed logging

## Additional Security Recommendations

1. **Rotate API Keys Regularly:** Change RESEND_API_KEY monthly
2. **Use Environment Variables:** Never hardcode API keys
3. **Rate Limiting:** Implement rate limiting on OTP endpoints
4. **Email Verification:** Confirm email delivery with Resend webhooks
5. **OTP Expiry:** Currently set to 5 minutes (configurable)
