/**
 * DEPRECATED: This component has been removed as part of the Resend email verification system removal.
 * OTP verification during registration has been discontinued.
 * 
 * Previous flow:
 * - Users entered 6-digit OTP code
 * - Resend button with 60-second cooldown
 * - Error handling for invalid/expired OTPs
 * 
 * New flow: Direct registration without email verification
 * Register directly via POST /api/auth/register
 * 
 * If you need to restore this functionality, see git history.
 */
export default function VerifyUser() {
  return <div>This component has been deprecated. Please use direct registration instead.</div>;
}
