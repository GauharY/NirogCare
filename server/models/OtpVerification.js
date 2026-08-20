/**
 * DEPRECATED: This model has been removed as part of the Resend email verification system removal.
 * OTP verification storage has been discontinued.
 * 
 * Previous schema:
 * - email (String, required, unique)
 * - otp (String, hashed)
 * - expiresAt (Date, 5-minute TTL)
 * 
 * New flow: Direct registration without email verification
 * 
 * If you need to restore this functionality, see git history.
 */
