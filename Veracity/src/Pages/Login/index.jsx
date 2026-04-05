import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiMail, FiLock, FiUser, FiEye, FiEyeOff, FiPhone, FiCheckCircle, FiMapPin } from "react-icons/fi";
import { FaGoogle, FaFacebookF, FaApple } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { useShop } from "../../context/ShopContext";
import api from "../../utils/api";

export default function LoginPage() {
  const [mode, setMode] = useState("login"); // "login" | "signup" | "forgot"
  const [method, setMethod] = useState("password"); // "password" | "otp" (for login)
  const [showPass, setShowPass] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [apiLoading, setApiLoading] = useState(false);

  // University Google Places validation state
  const [uniSuggestions, setUniSuggestions] = useState([]);
  const [universityVerified, setUniversityVerified] = useState(false);
  const [showUniDropdown, setShowUniDropdown] = useState(false);
  const autocompleteServiceRef = useRef(null);
  const uniDebounceRef = useRef(null);
  
  const [universities, setUniversities] = useState([]);
  const [form, setForm] = useState({ 
    name: "", email: "", phone: "", password: "", confirm: "", otp: "", newPassword: "", university: "" 
  });

  useEffect(() => {
    const fetchUniversities = async () => {
      try {
        const { data } = await api.get('/universities');
        setUniversities(data);
      } catch (err) {
        console.error("Failed to fetch universities", err);
      }
    };
    fetchUniversities();
  }, []);

  // Load Google Maps Places API script
  useEffect(() => {
    if (window.google?.maps?.places) return;
    const key = import.meta.env.VITE_GOOGLE_MAPS_KEY;
    if (!key || key === 'YOUR_GOOGLE_MAPS_API_KEY') {
      console.warn('Google Maps API key not configured. Using database university list for validation.');
      return;
    }
    const existing = document.querySelector('script[src*="maps.googleapis.com"]');
    if (existing) return;
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places`;
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }, []);

  // Close university dropdown on outside click
  useEffect(() => {
    const close = () => setShowUniDropdown(false);
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);
  
  const navigate = useNavigate();
  const { loginUser, registerUser, googleLogin, isLoadingAuth, authError } = useShop();
  const [localError, setLocalError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  // ─── University Autocomplete with Google Places ────────────────
  const showDBSuggestions = (value) => {
    const matches = universities.filter(u =>
      u.name.toLowerCase().includes(value.toLowerCase())
    );
    if (matches.length > 0) {
      setUniSuggestions(matches.slice(0, 8).map(u => ({
        description: u.name,
        fullDescription: u.name,
        place_id: u._id,
        fromDB: true
      })));
      setShowUniDropdown(true);
    } else {
      setUniSuggestions([]);
      setShowUniDropdown(false);
    }
  };

  const handleUniversityInput = (e) => {
    const value = e.target.value;
    setForm(p => ({ ...p, university: value }));
    setUniversityVerified(false);

    if (uniDebounceRef.current) clearTimeout(uniDebounceRef.current);

    if (!value || value.length < 2) {
      setUniSuggestions([]);
      setShowUniDropdown(false);
      return;
    }

    uniDebounceRef.current = setTimeout(() => {
      // Try Google Places API first
      if (window.google?.maps?.places) {
        if (!autocompleteServiceRef.current) {
          autocompleteServiceRef.current = new window.google.maps.places.AutocompleteService();
        }
        autocompleteServiceRef.current.getPlacePredictions(
          { input: value, types: ['university'], componentRestrictions: { country: 'in' } },
          (predictions, status) => {
            if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions?.length) {
              setUniSuggestions(predictions.map(p => ({
                description: p.structured_formatting?.main_text || p.description.split(',')[0],
                fullDescription: p.description,
                place_id: p.place_id
              })));
              setShowUniDropdown(true);
            } else {
              // Fallback: try 'establishment' type
              autocompleteServiceRef.current.getPlacePredictions(
                { input: value, types: ['establishment'], componentRestrictions: { country: 'in' } },
                (preds, st) => {
                  if (st === window.google.maps.places.PlacesServiceStatus.OK && preds?.length) {
                    // Filter for educational institutions
                    const eduKeywords = ['university', 'college', 'institute', 'school', 'academy', 'iit', 'nit', 'iiit', 'bits', 'vit', 'manipal', 'amity'];
                    const filtered = preds.filter(p => {
                      const desc = p.description.toLowerCase();
                      return eduKeywords.some(k => desc.includes(k));
                    });
                    const results = (filtered.length > 0 ? filtered : preds).slice(0, 6);
                    setUniSuggestions(results.map(p => ({
                      description: p.structured_formatting?.main_text || p.description.split(',')[0],
                      fullDescription: p.description,
                      place_id: p.place_id
                    })));
                    setShowUniDropdown(true);
                  } else {
                    showDBSuggestions(value);
                  }
                }
              );
            }
          }
        );
      } else {
        // No Google Maps API - fallback to database list
        showDBSuggestions(value);
      }
    }, 300);
  };

  const selectUniversity = (suggestion) => {
    setForm(p => ({ ...p, university: suggestion.description }));
    setUniversityVerified(true);
    setUniSuggestions([]);
    setShowUniDropdown(false);
  };

  const generateStrongPassword = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
    let newPass = "";
    newPass += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(Math.random() * 26)];
    newPass += "abcdefghijklmnopqrstuvwxyz"[Math.floor(Math.random() * 26)];
    newPass += "0123456789"[Math.floor(Math.random() * 10)];
    newPass += "!@#$%^&*"[Math.floor(Math.random() * 8)];
    for (let i = 0; i < 8; i++) {
        newPass += chars[Math.floor(Math.random() * chars.length)];
    }
    newPass = newPass.split('').sort(() => 0.5 - Math.random()).join('');
    setForm(prev => ({ ...prev, password: newPass, confirm: newPass }));
    setShowPass(true);
  };


  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, label: "", colorClass: "bg-transparent", textClass: "" };
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(pass)) score++;

    if (score <= 2) return { score, label: "Easy", colorClass: "bg-red-500", textClass: "text-red-500" };
    if (score <= 4) return { score, label: "Medium", colorClass: "bg-orange-500", textClass: "text-orange-500" };
    return { score, label: "Strong", colorClass: "bg-green-500", textClass: "text-green-500" };
  };

  const pwStrength = getPasswordStrength(form.password);

  const handleSendOtp = async (type) => {
    if (!form.email) return setLocalError("Email is required.");
    setApiLoading(true);
    setLocalError("");
    try {
      await api.post('/auth/send-otp', { email: form.email, type });
      setOtpStep(true);
      setSuccessMsg("OTP sent to your email!");
    } catch (err) {
      setLocalError(err.response?.data?.message || 'Failed to send OTP.');
    } finally {
      setApiLoading(false);
    }
  };

  const handleForgotSubmit = async () => {
    if (!otpStep) {
      await handleSendOtp('forgot_password');
    } else {
      if (form.newPassword.length < 6) return setLocalError("Password must be 6+ chars.");
      if (form.newPassword !== form.confirm) return setLocalError("Passwords do not match.");
      
      setApiLoading(true);
      setLocalError("");
      try {
        await api.post('/auth/reset-password', { email: form.email, otp: form.otp, password: form.newPassword });
        setSuccessMsg("Password reset successfully! You can now log in.");
        setOtpStep(false);
        setMode("login");
        setMethod("password");
        setForm({ ...form, password: "", confirm: "", otp: "", newPassword: "" });
      } catch (err) {
        setLocalError(err.response?.data?.message || 'Failed to reset password.');
      } finally {
        setApiLoading(false);
      }
    }
  };

  const handleSignupSubmit = async () => {
    if (!otpStep) {
      if (getPasswordStrength(form.password).score < 3) {
        return setLocalError("Password is too weak. Please include at least 8 characters, an uppercase letter, a number, and a special character.");
      }
      if (form.password !== form.confirm) return setLocalError("Passwords do not match.");
      if (!form.university) return setLocalError("Please enter your university or college name.");
      if (!universityVerified) return setLocalError("Please select a verified university or college from the suggestions. Type to search.");
      await handleSendOtp('register');
    } else {
      if (!form.otp) return setLocalError("Please enter OTP.");
      try {
        await registerUser(form);
        navigate("/account");
      } catch (err) {
        setLocalError(err.response?.data?.message || authError || "Registration failed.");
      }
    }
  };

  const handleLoginSubmit = async () => {
    if (method === "password") {
      try {
        await loginUser({ email: form.email, password: form.password });
        navigate("/account");
      } catch (err) {
        setLocalError(err.response?.data?.message || authError || "Login failed.");
      }
    } else {
      // OTP Login
      if (!otpStep) {
        await handleSendOtp('login');
      } else {
        if (!form.otp) return setLocalError("Please enter OTP.");
        try {
          await loginUser({ email: form.email, otp: form.otp });
          navigate("/account");
        } catch (err) {
          setLocalError(err.response?.data?.message || authError || "Login failed.");
        }
      }
    }
  };

  const handleGoogleSuccess = async (response) => {
    try {
      await googleLogin(response.credential);
      navigate("/account");
    } catch (err) {
      setLocalError("Google authentication failed.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");
    setSuccessMsg("");
    if (mode === "forgot") return handleForgotSubmit();
    if (mode === "signup") return handleSignupSubmit();
    if (mode === "login") return handleLoginSubmit();
  };

  // Switch modes safely, clearing OTP step
  const changeMode = (newMode) => {
    setMode(newMode);
    setOtpStep(false);
    setLocalError("");
    setSuccessMsg("");
  };

  return (
    <GoogleOAuthProvider clientId="659295448685-2n0o7141ja9a6jvm730e443kgn2fkdup.apps.googleusercontent.com">
      <div className="min-h-screen flex bg-[var(--color-surface-darker)] relative overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-[var(--color-brand-orange)]/10 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[600px] h-[600px] bg-purple-500/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Left panel – brand story */}
      <div
        className="hidden lg:flex flex-col justify-between w-[45%] p-14 relative overflow-hidden"
        style={{ background: "linear-gradient(160deg, rgba(20,20,20,0.8) 0%, rgba(10,10,10,0.95) 100%)" }}
      >
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-luminosity pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />

        <Link to="/" className="flex items-center gap-3 flex-shrink-0 relative z-10 transition-transform hover:scale-105 origin-left">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--color-brand-orange)] to-pink-500 flex items-center justify-center text-white font-black text-2xl shadow-[0_0_20px_rgba(255,107,53,0.3)]">V</div>
          <div className="leading-tight">
            <h1 className="text-2xl font-black text-white tracking-tight">Vera<span className="text-[var(--color-brand-orange)]">city</span></h1>
            <p className="text-[10px] tracking-widest text-gray-400 font-bold">WHERE STYLE MEETS AUTHENTICITY</p>
          </div>
        </Link>

        <div className="relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-10">
            <span className="inline-block glass text-[var(--color-brand-orange)] text-xs font-black px-4 py-1.5 rounded-full mb-6 tracking-widest border border-white/10 shadow-[0_0_15px_rgba(255,107,53,0.15)] uppercase">
              Your Premium Marketplace
            </span>
            <h1 className="text-5xl font-black text-white leading-tight mb-6 tracking-tight drop-shadow-lg">
              Unlock a world of<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-brand-orange)] to-pink-500 line-clamp-1 pb-2">authentic style.</span>
            </h1>
            <p className="text-gray-400 text-lg leading-relaxed font-medium max-w-md">
              Discover curated collections and premium products, handpicked for those who value authenticity.
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="grid grid-cols-3 gap-5 mb-12">
            {[
              { n: "2M+", l: "Tastemakers" },
              { n: "34+", l: "Curated Edits" },
              { n: "99%", l: "Excellence" },
            ].map((s, i) => (
              <div key={s.l} className="glass-dark border border-white/5 rounded-2xl p-4 sm:p-5 text-center transition-all hover:bg-white/5 group">
                <div className="text-2xl font-black text-white group-hover:text-[var(--color-brand-orange)] transition-colors">{s.n}</div>
                <div className="text-gray-500 text-[10px] sm:text-xs font-bold uppercase tracking-widest mt-2">{s.l}</div>
              </div>
            ))}
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="space-y-4">
            {["Premium guaranteed delivery on all orders", "Exclusive access to members-only drops", "White-glove 30-day return experience"].map((f) => (
              <div key={f} className="flex items-center gap-4 text-gray-300 text-sm font-medium">
                <div className="w-6 h-6 rounded-full bg-[var(--color-brand-orange)]/20 border border-[var(--color-brand-orange)] flex items-center justify-center flex-shrink-0">
                  <FiCheckCircle className="text-[var(--color-brand-orange)]" size={12} />
                </div>
                {f}
              </div>
            ))}
          </motion.div>
        </div>

        <p className="text-gray-600 font-bold text-xs relative z-10 tracking-widest uppercase">© 2026 Veracity. Elevating retail.</p>
      </div>

      {/* Right panel – form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 lg:p-16 relative z-10">
        <motion.div 
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-md glass-dark rounded-[2rem] p-6 sm:p-10 border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.5)] relative overflow-hidden"
        >
          {/* Mobile logo */}
          <div className="lg:hidden mb-8 flex justify-center">
            <Link to="/" className="flex items-center gap-3 transition-transform hover:scale-105">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--color-brand-orange)] to-pink-500 flex items-center justify-center text-white font-black text-xl shadow-[0_0_20px_rgba(255,107,53,0.3)]">V</div>
              <h1 className="text-xl font-black text-white tracking-tight">Vera<span className="text-(--color-brand-orange)">city</span></h1>
            </Link>
          </div>

          {/* Tabs */}
          <div className="flex bg-black/50 border border-white/10 rounded-2xl p-1.5 mb-10 relative">
            {["login", "signup"].map((t) => (
              <button
                key={t}
                onClick={() => changeMode(t)}
                className={`flex-1 py-3 rounded-xl text-sm font-black uppercase tracking-widest transition-all duration-300 relative z-10 ${
                  mode === t ? "text-white drop-shadow-md" : "text-gray-500 hover:text-white"
                }`}
              >
                {t === "login" ? "Sign In" : "Register"}
              </button>
            ))}
            <div 
              className="absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-white/10 rounded-xl transition-transform duration-300 ease-in-out border border-white/10 shadow-lg"
              style={{ transform: mode === 'signup' ? 'translateX(calc(100% + 12px))' : 'translateX(0)' }}
            />
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-black text-white mb-2 tracking-tight">
              {mode === "forgot" ? "Reset Password" : (mode === "login" ? "Welcome back." : "Join the Community.")}
            </h2>
            <p className="text-gray-400 text-sm font-medium">
              {mode === "forgot" 
                ? "Enter your email to receive an OTP code." 
                : (mode === "login"
                  ? "Enter your credentials to access your account."
                  : "Create an account using your student credentials.")}
            </p>
          </div>

          {(localError || authError) && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-bold flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 blur-[1px]"></span>
              {localError || authError}
            </div>
          )}
          {successMsg && (
            <div className="mb-6 p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm font-bold flex items-center gap-2">
              <FiCheckCircle />
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="popLayout">
              {/* Only show these fields if NOT in OTP validation step */}
              {!otpStep && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-4">
                  
                  {mode === "signup" && (
                    <>
                      <InputField icon={<FiUser />} name="name" type="text" placeholder="Full Name" value={form.name} onChange={handleChange} />
                      {/* University field with Google Places validation */}
                      <div className="relative" onClick={e => e.stopPropagation()}>
                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 text-lg pointer-events-none z-10">
                          <FiMapPin />
                        </div>
                        <input
                          type="text"
                          name="university"
                          placeholder="Search your university or college..."
                          value={form.university}
                          onChange={handleUniversityInput}
                          onFocus={() => uniSuggestions.length > 0 && setShowUniDropdown(true)}
                          required
                          autoComplete="off"
                          className={`w-full pl-14 pr-12 py-4 bg-white/5 border rounded-2xl text-sm focus:outline-none focus:bg-white/10 transition-all font-medium text-white placeholder-gray-500 ${
                            universityVerified
                              ? 'border-green-500/50 focus:border-green-500'
                              : 'border-white/10 focus:border-[var(--color-brand-orange)]'
                          }`}
                        />
                        {/* Verified checkmark */}
                        {universityVerified && (
                          <div className="absolute right-5 top-1/2 -translate-y-1/2 text-green-400 z-10">
                            <FiCheckCircle size={18} />
                          </div>
                        )}
                        {/* Unverified warning */}
                        {!universityVerified && form.university.length >= 2 && !showUniDropdown && (
                          <div className="absolute right-5 top-1/2 -translate-y-1/2 text-yellow-500/70 z-10 text-xs font-bold">
                            Select ↓
                          </div>
                        )}

                        {/* Autocomplete Suggestions Dropdown */}
                        <AnimatePresence>
                          {showUniDropdown && uniSuggestions.length > 0 && (
                            <motion.div
                              initial={{ opacity: 0, y: -5 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -5 }}
                              className="absolute z-50 left-0 right-0 top-full mt-2 bg-[#1a1a1a] border border-white/15 rounded-2xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.6)] max-h-64 overflow-y-auto"
                            >
                              <div className="px-4 py-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest border-b border-white/5">Verified Institutions</div>
                              {uniSuggestions.map((s, i) => (
                                <button
                                  key={s.place_id || i}
                                  type="button"
                                  onClick={() => selectUniversity(s)}
                                  className="w-full text-left px-4 py-3 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors flex items-start gap-3 border-b border-white/5 last:border-b-0 group"
                                >
                                  <FiMapPin className="text-[var(--color-brand-orange)] flex-shrink-0 mt-0.5" size={14} />
                                  <div className="min-w-0">
                                    <p className="font-bold text-white group-hover:text-[var(--color-brand-orange)] transition-colors truncate">{s.description}</p>
                                    {s.fullDescription !== s.description && (
                                      <p className="text-[11px] text-gray-500 truncate mt-0.5">{s.fullDescription}</p>
                                    )}
                                  </div>
                                  <FiCheckCircle className="text-green-500/50 flex-shrink-0 mt-0.5 ml-auto" size={14} />
                                </button>
                              ))}
                              {!uniSuggestions[0]?.fromDB && (
                                <div className="px-4 py-2 text-[10px] text-gray-600 bg-black/40 flex items-center gap-1.5">
                                  <span>Powered by</span>
                                  <span className="font-bold text-gray-500">Google Maps</span>
                                </div>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </>
                  )}
                  
                  <InputField icon={<FiMail />} name="email" type="email" placeholder="Email Address" value={form.email} onChange={handleChange} />

                  {mode === "signup" && (
                    <InputField icon={<FiPhone />} name="phone" type="tel" placeholder="Phone Number" value={form.phone} onChange={handleChange} />
                  )}

                  {/* Password fields inside initial step (Signup standard or Login standard) */}
                  {((mode === "signup") || (mode === "login" && method === "password")) && (
                    <div className="relative">
                      <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 text-lg pointer-events-none transition-colors peer-focus:text-[var(--color-brand-orange)]">
                        <FiLock />
                      </div>
                      <input
                        type={showPass ? "text" : "password"}
                        name="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={handleChange}
                        required={mode !== 'forgot'}
                        className="w-full pl-14 pr-14 py-4 bg-white/5 border border-white/10 rounded-2xl text-sm focus:outline-none focus:border-[var(--color-brand-orange)] focus:bg-white/10 transition-all font-medium text-white placeholder-gray-500 peer"
                      />
                      <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition">
                        {showPass ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                      </button>
                    </div>
                  )}

                  {mode === "signup" && (
                    <>
                      <InputField icon={<FiLock />} name="confirm" type="password" placeholder="Confirm Password" value={form.confirm} onChange={handleChange} />
                      <div className="pt-1 px-1">
                        {form.password ? (
                          <>
                            <div className="flex gap-1 h-1.5 rounded-full overflow-hidden bg-white/10 mb-2">
                              {[1, 2, 3, 4, 5].map((level) => (
                                <div
                                  key={level}
                                  className={`flex-1 h-full transition-all duration-300 ${
                                    pwStrength.score >= level ? pwStrength.colorClass : "bg-transparent"
                                  }`}
                                />
                              ))}
                            </div>
                            <div className="flex justify-between items-center">
                              <span className={`text-xs font-bold ${pwStrength.textClass}`}>
                                Password Strength: {pwStrength.label}
                              </span>
                              <button type="button" onClick={generateStrongPassword} className="text-[10px] uppercase tracking-wider font-black text-(--color-brand-orange) hover:text-white transition border border-(--color-brand-orange)/30 px-3 py-1 rounded-full hover:bg-(--color-brand-orange)/20">
                                Auto-Generate
                              </button>
                            </div>
                          </>
                        ) : (
                          <div className="flex justify-end">
                            <button type="button" onClick={generateStrongPassword} className="text-[10px] uppercase tracking-wider font-black text-(--color-brand-orange) hover:text-white transition border border-(--color-brand-orange)/30 px-3 py-1 rounded-full hover:bg-(--color-brand-orange)/20">
                              Auto-Generate Strong Password
                            </button>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </motion.div>
              )}

              {/* OTP Validation Step Fields */}
              {otpStep && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-4">
                  <div className="text-sm text-gray-300 mb-2 font-medium">OTP sent to <strong className="text-white">{form.email}</strong></div>
                  
                  <InputField icon={<FiLock />} name="otp" type="text" placeholder="Enter 6-digit OTP" value={form.otp} onChange={handleChange} />

                  {mode === "forgot" && (
                    <>
                      <InputField icon={<FiLock />} name="newPassword" type="password" placeholder="New Password" value={form.newPassword} onChange={handleChange} />
                      <InputField icon={<FiLock />} name="confirm" type="password" placeholder="Confirm New Password" value={form.confirm} onChange={handleChange} />
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            
            {!otpStep && mode === "login" && (
              <div className="flex justify-between items-center pt-2">
                <button type="button" onClick={() => changeMode("forgot")} className="text-sm text-gray-400 hover:text-white font-bold transition-colors">
                  Forgot password?
                </button>
                <button 
                  type="button" 
                  onClick={() => setMethod(method === "password" ? "otp" : "password")} 
                  className="text-sm text-[var(--color-brand-orange)] hover:text-white font-bold transition-colors"
                >
                  {method === "password" ? "Login with OTP instead" : "Use Password instead"}
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoadingAuth || apiLoading}
              className={`w-full py-4.5 rounded-2xl text-white font-black text-lg mt-6 relative overflow-hidden group shadow-[0_0_30px_rgba(255,107,53,0.3)] transition-transform ${(isLoadingAuth || apiLoading) ? 'opacity-70 scale-100 cursor-not-allowed' : 'hover:scale-[1.02]'}`}
              style={{ background: "linear-gradient(135deg, #ff6b35, #f7455d)" }}
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 pointer-events-none" />
              {(isLoadingAuth || apiLoading) ? "Processing..." : (!otpStep ? (mode === "login" && method === "password" ? "Sign In" : "Send OTP") : (mode === "login" ? "Verify Login" : (mode === "forgot" ? "Reset Password" : "Create Account")))}
            </button>
          </form>

          {/* Divider */}
          {mode !== "forgot" && (
            <>
              <div className="flex items-center gap-4 my-8">
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-gray-500 text-xs font-black tracking-widest uppercase">Or Continue With</span>
                <div className="flex-1 h-px bg-white/10" />
              </div>

              {/* Social logins */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-3 flex justify-center scale-110 mb-2">
                   <GoogleLogin 
                      onSuccess={handleGoogleSuccess} 
                      onError={() => setLocalError("Google Login Failed")}
                      theme="dark"
                      shape="pill"
                      size="large"
                   />
                </div>
                {[
                  { icon: <FaFacebookF size={20} />, label: "Facebook", color: "hover:text-blue-400 hover:border-blue-400/50 hover:bg-blue-400/10" },
                  { icon: <FaApple size={22} />, label: "Apple", color: "hover:text-white hover:border-white/50 hover:bg-white/10" },
                ].map((s) => (
                  <button
                    key={s.label}
                    className={`flex justify-center items-center py-3.5 glass-dark border border-white/10 rounded-2xl transition-all text-gray-400 ${s.color} group`}
                    title={s.label}
                  >
                    <div className="group-hover:scale-110 transition-transform">{s.icon}</div>
                  </button>
                ))}
              </div>
            </>
          )}

          <p className="text-center text-sm text-gray-500 mt-10 font-medium">
            {mode === "forgot" ? "Remembered your password? " : (mode === "login" ? "Don't have an account? " : "Already have an account? ")}
            <button
              onClick={() => {
                if (mode === "forgot") {
                  changeMode("login");
                } else {
                  changeMode(mode === "login" ? "signup" : "login");
                }
              }}
              className="text-white font-black hover:text-[var(--color-brand-orange)] transition-colors"
            >
              {mode === "forgot" ? "Log in" : (mode === "login" ? "Sign up free" : "Sign in")}
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  </GoogleOAuthProvider>
);
}

function InputField({ icon, name, type, placeholder, value, onChange }) {
  return (
    <div className="relative">
      <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 text-lg pointer-events-none transition-colors peer-focus:text-[var(--color-brand-orange)]">
        {icon}
      </div>
      <input
        type={type}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required
        className="w-full pl-14 pr-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-sm focus:outline-none focus:border-[var(--color-brand-orange)] focus:bg-white/10 transition-all font-medium text-white placeholder-gray-500 peer"
      />
    </div>
  );
}
