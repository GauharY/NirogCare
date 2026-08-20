import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { resetPassword } from "../services/sendOTP";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    if (password !== confirmation) return setError("Passwords do not match.");
    setLoading(true);
    try {
      await resetPassword(params.get("token"), password);
      navigate("/auth");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return <main className="min-h-screen bg-gray-950 flex items-center justify-center p-4"><section className="w-full max-w-md rounded-2xl border border-gray-800 bg-gray-900 p-8 shadow-2xl"><h1 className="mb-2 text-3xl font-bold text-white">Create a new password</h1><p className="mb-8 text-gray-400">Choose a password with at least 6 characters.</p><form onSubmit={submit} className="space-y-5"><input required type="password" minLength={6} placeholder="New password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none focus:border-emerald-500" /><input required type="password" minLength={6} placeholder="Confirm password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none focus:border-emerald-500" />{error && <p className="text-sm text-red-400">{error}</p>}<button disabled={loading} className="w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white disabled:opacity-60">{loading ? "Saving..." : "Reset password"}</button></form></section></main>;
}
