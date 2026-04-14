import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronRight, FiBriefcase, FiMapPin, FiCheckCircle } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { FaFacebook, FaLinkedin } from 'react-icons/fa';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { useShop } from '../../context/ShopContext';

const SellerRegistration = () => {
  const navigate = useNavigate();
  const { user, googleLogin, upgradeToVendor } = useShop();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    companyName: '',
    phone: '',
    businessType: '',
    state: ''
  });

  // Auto-skip to Step 2 if user is already authenticated
  useEffect(() => {
    if (user && user.role !== 'vendor' && step === 1) {
      setStep(2);
    } else if (user && user.role === 'vendor') {
      navigate('/seller/dashboard');
    }
  }, [user, step, navigate]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  const handleNext = async (e) => {
    e.preventDefault();
    if (step === 1 && formData.email) {
      // If they type email manually, redirect to login page with return URL
      navigate('/login');
    }
    else if (step === 2) {
      try {
        setLoading(true);
        await upgradeToVendor({
          companyName: formData.companyName,
          businessType: formData.businessType,
          sellerState: formData.state,
        });
        setLoading(false);
        navigate('/seller/dashboard');
      } catch (error) {
        setLoading(false);
        alert(error.response?.data?.message || 'Failed to complete registration. Make sure you are logged in.');
      }
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGoogleSuccess = async (response) => {
    try {
      await googleLogin(response.credential);
      // Automatically skip to step 2 on successful Google login
      setStep(2);
    } catch (err) {
      console.error("Google authentication failed.");
    }
  };

  const businessTypes = [
    { id: 'export', title: "We do export business", icon: "🌐" },
    { id: 'ecommerce', title: "We run e-commerce business", icon: "🛒" },
    { id: 'retail', title: "We operate retail store", icon: "🏪" },
    { id: 'manufacturing', title: "We are manufacturers", icon: "🏭" },
  ];

  return (
    <GoogleOAuthProvider clientId="659295448685-2n0o7141ja9a6jvm730e443kgn2fkdup.apps.googleusercontent.com">
      <div className="min-h-[85vh] flex items-center justify-center p-4">
        {/* Background gradients */}
        <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-[-1]">
          <div className="absolute top-[-10%] right-[-5%] w-[40vw] h-[40vw] bg-[var(--color-brand-orange)]/10 rounded-full blur-[100px]" />
          <div className="absolute bottom-[-10%] left-[-5%] w-[30vw] h-[30vw] bg-blue-500/10 rounded-full blur-[100px]" />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-xl my-10"
        >
          <div className="glass-dark border border-white/10 rounded-[2rem] shadow-2xl p-8 md:p-12 relative overflow-hidden">

            {/* Progress Indicator */}
            <div className="flex items-center gap-2 mb-10 text-sm font-bold">
              <span className={`flex items-center justify-center w-8 h-8 rounded-full ${step >= 1 ? 'bg-[var(--color-brand-orange)] text-white' : 'bg-white/10 text-gray-500'} shadow-lg`}>1</span>
              <div className={`h-1 flex-1 rounded-full ${step >= 2 ? 'bg-[var(--color-brand-orange)]/50' : 'bg-white/10'}`} />
              <span className={`flex items-center justify-center w-8 h-8 rounded-full ${step >= 2 ? 'bg-[var(--color-brand-orange)] text-white' : 'bg-white/10 text-gray-500'} shadow-lg`}>2</span>
            </div>

            <form onSubmit={handleNext}>
              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                    <div className="text-center mb-10">
                      <h2 className="text-3xl font-black text-white mb-3">Sign up as a supplier</h2>
                      <p className="text-gray-400">Join the world's most dynamic campus marketplace</p>
                    </div>

                    <div className="space-y-4 mb-8">
                      <div className="relative w-full h-[54px] rounded-2xl shadow-lg shadow-white/5 border border-white/10 overflow-hidden bg-white hover:bg-gray-100 transition-colors cursor-pointer group">
                        <div className="absolute inset-0 flex items-center justify-center gap-3 text-gray-900 font-bold pointer-events-none">
                          <FcGoogle size={24} /> Continue with Google
                        </div>
                        <div className="absolute inset-0 opacity-0 overflow-hidden w-full h-[70px] scale-150 transform origin-top left-0 cursor-pointer">
                          <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            type="standard"
                            width="400"
                            useOneTap={false}
                            prompt="select_account"
                          />
                        </div>
                      </div>
                      <button type="button" className="w-full flex items-center justify-center gap-3 bg-[#1877F2] hover:bg-[#166fe5] text-white font-bold py-3.5 px-4 rounded-2xl transition-colors shadow-[0_10px_20px_rgba(24,119,242,0.2)]">
                        <FaFacebook size={24} /> Continue with Facebook
                      </button>
                      <button type="button" className="w-full flex items-center justify-center gap-3 bg-[#0A66C2] hover:bg-[#0958a8] text-white font-bold py-3.5 px-4 rounded-2xl transition-colors shadow-[0_10px_20px_rgba(10,102,194,0.2)]">
                        <FaLinkedin size={24} /> Continue with LinkedIn
                      </button>
                    </div>

                    <div className="relative flex items-center my-8">
                      <div className="flex-1 border-t border-white/10"></div>
                      <span className="px-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Or Register With Email</span>
                      <div className="flex-1 border-t border-white/10"></div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="Email Address"
                          className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder-gray-500 focus:border-[var(--color-brand-orange)] focus:ring-1 focus:ring-[var(--color-brand-orange)] transition-all outline-none"
                          required
                        />
                      </div>
                      <button type="submit" className="w-full bg-[var(--color-brand-orange)] hover:bg-orange-500 text-white font-bold py-4 rounded-2xl transition-all shadow-[0_10px_30px_rgba(255,107,53,0.3)] hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2">
                        Continue <FiChevronRight />
                      </button>
                    </div>

                    <p className="text-center text-sm text-gray-500 mt-6">
                      Already have a seller account? <button type="button" onClick={() => navigate('/login')} className="text-[var(--color-brand-orange)] hover:underline font-bold">Sign in</button>
                    </p>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                    <div className="mb-8">
                      <h2 className="text-3xl font-black text-white mb-2">Tell us more about your business</h2>
                      <p className="text-gray-400">We'll use this information to offer you personalized seller tools.</p>
                    </div>

                    <div className="space-y-5">
                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Company / Store Name</label>
                        <div className="relative">
                          <FiBriefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                          <input
                            type="text" name="companyName" value={formData.companyName} onChange={handleChange} required
                            placeholder="E.g. Veracity Tech Store"
                            className="w-full bg-white/5 border border-white/10 rounded-2xl pl-11 pr-5 py-4 text-white placeholder-gray-600 focus:border-[var(--color-brand-orange)] focus:ring-1 focus:ring-[var(--color-brand-orange)] transition-all outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Telephone / Mobile</label>
                        <div className="flex gap-2">
                          <div className="w-20 bg-white/5 border border-white/10 rounded-2xl py-4 flex items-center justify-center text-gray-400 font-bold shrink-0 shadow-inner">
                            +91
                          </div>
                          <input
                            type="tel" name="phone" value={formData.phone} onChange={handleChange} required
                            placeholder="Phone number"
                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder-gray-600 focus:border-[var(--color-brand-orange)] focus:ring-1 focus:ring-[var(--color-brand-orange)] transition-all outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-3">Your business type (Select 1)</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {businessTypes.map((type) => (
                            <div
                              key={type.id}
                              onClick={() => setFormData({ ...formData, businessType: type.id })}
                              className={`cursor-pointer border rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-2 transition-all ${formData.businessType === type.id
                                  ? 'bg-[var(--color-brand-orange)]/10 border-[var(--color-brand-orange)] shadow-[0_0_20px_rgba(255,107,53,0.15)]'
                                  : 'bg-white/5 border-white/10 hover:border-white/30'
                                }`}
                            >
                              <span className="text-2xl">{type.icon}</span>
                              <span className={`text-sm font-bold ${formData.businessType === type.id ? 'text-[var(--color-brand-orange)]' : 'text-gray-300'}`}>{type.title}</span>
                              {formData.businessType === type.id && (
                                <FiCheckCircle className="absolute top-3 right-3 text-[var(--color-brand-orange)]" />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">State / Province</label>
                        <div className="relative">
                          <FiMapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                          <input
                            type="text" name="state" value={formData.state} onChange={handleChange} required
                            placeholder="E.g. Delhi, Maharashtra"
                            className="w-full bg-white/5 border border-white/10 rounded-2xl pl-11 pr-5 py-4 text-white placeholder-gray-600 focus:border-[var(--color-brand-orange)] focus:ring-1 focus:ring-[var(--color-brand-orange)] transition-all outline-none"
                          />
                        </div>
                      </div>

                      <div className="pt-4 flex gap-3">
                        <button type="button" onClick={() => setStep(1)} className="w-1/3 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold py-4 rounded-2xl transition-all">
                          Back
                        </button>
                        <button type="submit" disabled={loading} className="w-2/3 bg-[var(--color-brand-orange)] hover:bg-orange-500 disabled:opacity-50 text-white font-bold py-4 rounded-2xl transition-all shadow-[0_10px_30px_rgba(255,107,53,0.3)] hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2">
                          {loading ? "Creating..." : "Submit & Create"} <FiCheckCircle />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </div>
        </motion.div>
      </div>
    </GoogleOAuthProvider>
  );
};

export default SellerRegistration;
