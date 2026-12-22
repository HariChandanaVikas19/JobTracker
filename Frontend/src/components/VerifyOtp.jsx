import { useState, useEffect } from "react";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import BaseURL from "../Axios/AxiosInstance";
import toast from "react-hot-toast";

const VerifyOtp = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const email = state?.email;

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(30);

  // resend countdown
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // no email (e.g. page refreshed or opened directly) -> back to signup
  if (!email) return <Navigate to="/signup" replace />;

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      await BaseURL.post("/api/users/verify-otp", { email, otp });
      toast.success('Verification completed successfully !!')
      navigate("/login", { state: { verified: true } });
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setInfo("");
    try {
      await BaseURL.post("/api/users/resend-otp", { email });
      setInfo("A new OTP has been sent to your email");
      setCooldown(30);
    } catch (err) {
      setError(err.response?.data?.message || "Could not resend OTP");
    }
  };

  return (
    <div className="flex justify-center px-4 py-8">
      <form
        onSubmit={handleVerify}
        className="w-full max-w-md space-y-4 rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6"
      >
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Verify your email</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
            Enter the 6-digit code sent to <span className="font-medium">{email}</span>
          </p>
        </div>

        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          pattern="\d{6}"
          title="Enter the 6-digit code"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          placeholder="123456"
          required
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-center text-lg dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500 tracking-[0.5em] focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />

        {error && (
          <p className="rounded-lg bg-red-50 dark:bg-red-900/30 px-3 py-2 text-sm text-red-600 dark:text-red-300">{error}</p>
        )}
        {info && (
          <p className="rounded-lg bg-green-50 dark:bg-green-900/30 px-3 py-2 text-sm text-green-700 dark:text-green-300">{info}</p>
        )}

        <button
          type="submit"
          disabled={loading || otp.length !== 6}
          className="w-full rounded-lg bg-indigo-600 py-2 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Verifying..." : "Verify"}
        </button>

        <p className="text-center text-sm text-gray-500 dark:text-slate-400">
          Didn't get the code?{" "}
          <button
            type="button"
            onClick={handleResend}
            disabled={cooldown > 0}
            className="font-medium text-indigo-600 dark:text-indigo-300 hover:underline disabled:cursor-not-allowed disabled:text-gray-400 disabled:no-underline dark:disabled:text-slate-500"
          >
            {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
          </button>
        </p>
      </form>
    </div>
  );
};

export default VerifyOtp;