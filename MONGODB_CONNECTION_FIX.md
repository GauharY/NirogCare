# Login Internal Server Error - MongoDB Connection Issue & Solution

## Root Cause
**Your MongoDB Atlas IP whitelist is blocking your connection.**

When you attempt to log in, the server tries to query the database but cannot connect because your current IP address is not whitelisted in your MongoDB Atlas cluster.

```
MongooseServerSelectionError: Could not connect to any servers in your MongoDB Atlas cluster. 
One common reason is that you're trying to access the database from an IP that isn't whitelisted.
```

## Solution

### Option 1: Add Your Current IP to MongoDB Atlas (Recommended for Development)

1. **Go to MongoDB Atlas**
   - Open: https://cloud.mongodb.com/
   - Log in with your account

2. **Navigate to Network Access**
   - Select your project
   - Click **Security** in the left sidebar
   - Click **Network Access**

3. **Add Your Current IP**
   - Click the green **+ ADD IP ADDRESS** button
   - You'll see a popup with your current IP
   - Click **ADD CURRENT IP ADDRESS** (it will automatically detect your IP)
   - Enter a description like "Development Machine"
   - Click **Confirm**

4. **Wait for Whitelist Update** (Usually takes 1-2 minutes)
   - You'll see a status indicator showing the change is being applied
   - Once it shows a green checkmark, you're good to go

5. **Restart Your Server**
   ```bash
   # Terminal 1: Stop the current server (Ctrl+C)
   # Then restart:
   cd server
   npm run dev
   ```

### Option 2: Allow Access from Anywhere (Quick Fix - Not Recommended for Production)

⚠️ **WARNING**: This is less secure. Only use this for local development.

1. Go to MongoDB Atlas > Security > Network Access
2. Click **+ ADD IP ADDRESS**
3. In the IP Address field, enter: `0.0.0.0/0`
4. Add description: "Allow all (Development only)"
5. Click **Confirm**
6. Restart your server

### Option 3: Check Your MongoDB URI

1. Open your `.env` file
2. Verify the `MONGO_URI` is correct:
   - Go to MongoDB Atlas > Cluster > Connect
   - Click "Connect your application"
   - Select "Node.js" as the driver
   - Copy the connection string
   - Replace the password with your actual MongoDB password
   - Ensure the URI includes the correct database name

## Verification After Whitelist Update

### Test 1: Check Server Logs
After restarting the server, you should see:
```
✅ MongoDB connected successfully!!
✅ All required environment variables are configured
Server running on port 3000
```

### Test 2: Check Health Endpoint
```bash
curl http://localhost:3000/api/health
```

Expected response:
```json
{
  "status": "ok",
  "database": "connected",
  "timestamp": "2026-08-13T10:30:00.000Z"
}
```

### Test 3: Try Logging In
1. Open your application
2. Go to the login page
3. Enter your email and password
4. Click **Sign In**

Expected result:
- ✅ Successful login and redirect to dashboard, OR
- ✅ Proper error message if credentials are wrong (not "Internal server error")

## Common Issues & Solutions

### Issue 1: Still Getting "Internal Server Error" After Whitelisting
**Solution:**
1. Make sure you've **restarted** the server after whitelisting
2. Clear your browser cache (Ctrl+Shift+Delete)
3. Close and reopen the browser
4. Try logging in again

### Issue 2: Server Still Shows "MongoDB connection failed"
**Solution:**
1. Check that the whitelist change has been applied (green checkmark in MongoDB Atlas)
2. Verify your IP address hasn't changed (some ISPs assign dynamic IPs)
3. Try re-adding your current IP address
4. Restart the server again

### Issue 3: "User not found" Error After Whitelist Fix
**Solution:**
This means the database is connected now, but your user account doesn't exist.
1. Go to the signup page
2. Register with an email and password
3. Then try logging in with the same credentials

### Issue 4: "Invalid credentials" Error
**Solution:**
1. Make sure you're using the correct email and password
2. Check if the Caps Lock is on
3. Verify your password doesn't have extra spaces

## IP Whitelist Management

### Where to Add Multiple IPs
If you work from different locations or use a VPN:

1. Go to Network Access in MongoDB Atlas
2. Add each IP address separately
3. You can add descriptions to remember where each IP is from:
   - "Office WiFi - 192.168.1.100"
   - "Home WiFi - 203.0.113.45"
   - "Mobile Hotspot - 198.51.100.20"

### Auto-Refresh IP Whitelist
For development with dynamic IPs, you can:
1. Use MongoDB Atlas API to automatically update whitelist
2. Or use a VPN with a static IP
3. Or add `0.0.0.0/0` for development (not production)

## Production Considerations

For production deployment on platforms like AWS, Heroku, or Vercel:
1. Get the IP address of your server/container
2. Add it to MongoDB Atlas whitelist
3. Use environment-specific IPs

Examples:
- **AWS EC2**: Add the Elastic IP of your instance
- **Heroku**: Add Heroku dyno IPs (or use MongoDB connection from a VPC)
- **Vercel**: Use MongoDB Atlas connection string with IP whitelist for Vercel deployment servers

## Server Error Handling Improvements

The following improvements have been implemented:

1. ✅ **Better Database Connection Logging**
   - Clear error messages if MongoDB connection fails
   - Specific guidance for common issues

2. ✅ **Login Error Distinction**
   - 503: Database service unavailable
   - 404: User not found
   - 401: Invalid credentials
   - 400: Missing email/password
   - 500: Other server errors

3. ✅ **Health Check Endpoint**
   - Use `/api/health` to check database status
   - Returns JSON with connection status

4. ✅ **Improved Client Error Messages**
   - Status-code specific error messages
   - Better guidance for users

## Testing Commands

### Test Database Connection
```bash
curl http://localhost:3000/api/health
```

### Test Login (Replace with real credentials)
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"your@email.com","password":"yourpassword"}'
```

### Check Server Logs in Real Time
```bash
cd server
npm run dev
# Watch the console for connection status
```

## Summary

| Status | Meaning | Solution |
|--------|---------|----------|
| ✅ Logs show "MongoDB connected successfully" | Database is connected | You're ready to use the app |
| ❌ Logs show "MongoServerSelectionError" | IP not whitelisted | Add IP to MongoDB Atlas whitelist |
| ✅ `curl /api/health` returns `"database": "connected"` | Connection working | Ready to log in |
| ❌ `curl /api/health` returns `"database": "disconnected"` | Connection failed | Check whitelist or connection string |
| ✅ Login shows proper error (404, 401, 400) | Database working | Your DB is connected; fix the specific error |
| ❌ Login shows "Internal server error" | Database not responding | Check MongoDB connection |

## Next Steps

1. ✅ Add your IP to MongoDB Atlas Network Access
2. ✅ Restart the server
3. ✅ Verify logs show "✅ MongoDB connected successfully"
4. ✅ Try logging in again
5. ✅ If you see specific error messages (not "Internal server error"), refer to the Common Issues section

## Support

If the issue persists after following all steps:

1. Check your MongoDB URI in `.env` is correct
2. Verify MongoDB Atlas cluster is active (not paused)
3. Check if your MongoDB account has the right permissions
4. Try accessing MongoDB Atlas directly to verify account access
5. Consider creating a new test user to verify database is working
