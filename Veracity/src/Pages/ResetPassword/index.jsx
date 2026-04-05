import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { FiLock, FiEye, FiEyeOff, FiCheckCircle } from "react-icons/fi";
import { motion } from "framer-motion";
import api from "../../utils/api";

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await api.put(`/auth/reset-password/${token}`, { password });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || "Reset failed. The link may have expired.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-surface-darker)] px-4 relative overflow-hidden">
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-[var(--color-brand-orange)]/10 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[600px] h-[600px] bg-purple-500/10 blur-[120px] rounded-full pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md glass-dark rounded-[2rem] p-8 sm:p-10 border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.5)] relative z-10"
      >
        <Link to="/" className="flex items-center gap-3 relative z-10 transition-transform hover:scale-105 origin-left w-fit">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--color-brand-orange)] to-pink-500 flex items-center justify-center text-white font-black text-2xl shadow-[0_0_20px_rgba(255,107,53,0.3)]">V</div>
          <div className="leading-tight">
            <h1 className="text-xl font-black text-white tracking-tight">Vera<span className="text-[var(--color-brand-orange)]">city</span></h1>
            <p className="text-[10px] tracking-[0.2em] text-gray-500 font-bold uppercase mt-0.5">Where Style Meets Authenticity</p>
          </div>
        </Link>

        {success ? (
          <div className="text-center py-6">
            <div className="w-20 h-20 bg-green-500/20 text-green-400 flex items-center justify-center rounded-full mx-auto mb-6">
              <FiCheckCircle size={40} />
            </div>
            <h2 className="text-2xl font-black text-white mb-3">Password Reset!</h2>
            <p className="text-gray-400 text-sm mb-8">Your password has been changed successfully. You can now log in with your new password.</p>
            <button
              onClick={() => navigate("/login")}
              className="w-full py-4 rounded-2xl text-white font-black text-lg relative overflow-hidden group shadow-[0_0_30px_rgba(255,107,53,0.3)]"
              style={{ background: "linear-gradient(135deg, #ff6b35, #f7455d)" }}
            >
              Go to Login
            </button>
          </div>
        ) : (
          <>
            <h2 className="text-3xl font-black text-white mb-2 tracking-tight">New Password</h2>
            <p className="text-gray-400 text-sm font-medium mb-8">Enter your new password below.</p>

            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-bold flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 blur-[1px]"></span>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 text-lg pointer-events-none">
                  <FiLock />
                </div>
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="New Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-14 pr-14 py-4 bg-white/5 border border-white/10 rounded-2xl text-sm focus:outline-none focus:border-[var(--color-brand-orange)] focus:bg-white/10 transition-all font-medium text-white placeholder-gray-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition"
                >
                  {showPass ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>

              <div className="relative">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 text-lg pointer-events-none">
                  <FiLock />
                </div>
                <input
                  type="password"
                  placeholder="Confirm New Password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  className="w-full pl-14 pr-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-sm focus:outline-none focus:border-[var(--color-brand-orange)] focus:bg-white/10 transition-all font-medium text-white placeholder-gray-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-4.5 rounded-2xl text-white font-black text-lg mt-4 relative overflow-hidden group shadow-[0_0_30px_rgba(255,107,53,0.3)] transition-transform ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:scale-[1.02]'}`}
                style={{ background: "linear-gradient(135deg, #ff6b35, #f7455d)" }}
              >
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </form>
          </>
        )}

        <p className="text-center text-sm text-gray-500 mt-8 font-medium">
          Back to{" "}
          <Link to="/login" className="text-white font-black hover:text-[var(--color-brand-orange)] transition-colors">
            Log in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
