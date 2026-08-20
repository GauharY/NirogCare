import { useState } from "react";
import { Lock, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { sendOtpToUser, verifyOtpToUser } from "../services/sendOTP";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("email");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submitEmail = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      await sendOtpToUser(email.trim().toLowerCase());
      setStep("otp");
      setMessage("A 6-digit code was sent to your email.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to send the reset code.");
    } finally {
      setLoading(false);
    }
  };

  const submitOtp = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await verifyOtpToUser(email.trim().toLowerCase(), otp);
      navigate(`/reset-password?token=${encodeURIComponent(response.resetToken)}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Invalid or expired OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <section className="w-full max-w-md rounded-2xl border border-gray-800 bg-gray-900 p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-600"><Lock className="text-white" /></div>
          <h1 className="text-3xl font-bold text-white">Forgot Password?</h1>
          <p className="mt-2 text-gray-400">{step === "email" ? "We will send a verification code to your email." : "Enter the code we sent you."}</p>
        </div>
        <form onSubmit={step === "email" ? submitEmail : submitOtp} className="space-y-5">
          <label className="block text-sm font-medium text-gray-300">Email Address
            <div className="relative mt-2"><Mail className="absolute left-3 top-3.5 text-gray-400" size={20} /><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} disabled={step !== "email" || loading} className="w-full rounded-xl border border-gray-700 bg-gray-800 py-3 pl-11 pr-4 text-white outline-none focus:border-emerald-500" /></div>
          </label>
          {step === "otp" && <label className="block text-sm font-medium text-gray-300">6-digit OTP<input required minLength={6} maxLength={6} inputMode="numeric" value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))} className="mt-2 w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-center text-xl tracking-[0.5em] text-white outline-none focus:border-emerald-500" /></label>}
          {message && <p className="text-sm text-emerald-400">{message}</p>}
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button disabled={loading} className="w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-500 disabled:opacity-60">{loading ? "Please wait..." : step === "email" ? "Send OTP" : "Verify OTP"}</button>
          <button type="button" onClick={() => navigate("/auth")} className="w-full text-sm text-gray-400 hover:text-white">Back to sign in</button>
        </form>
      </section>
    </main>
  );
}
