import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiMail, FiPhone, FiMapPin, FiInstagram, FiFacebook, FiTwitter, FiYoutube, FiArrowRight, FiShield, FiTruck, FiRefreshCw, FiAward } from "react-icons/fi";
import { footerLinks } from "../../data/footerLinks";
import api from "../../utils/api";

const TRUST = [
  { icon: <FiShield size={24} />, text: "Authenticity Guaranteed" },
  { icon: <FiTruck size={24} />, text: "Premium Delivery" },
  { icon: <FiRefreshCw size={24} />, text: "Easy Returns" },
  { icon: <FiAward size={24} />, text: "Curated Quality" },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [subError, setSubError] = useState("");
  const [subLoading, setSubLoading] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    setSubLoading(true);
    setSubError("");
    try {
      await api.post('/newsletter/subscribe', { email });
      setSubscribed(true);
      setEmail("");
      setTimeout(() => setSubscribed(false), 5000);
    } catch (err) {
      setSubError(err.response?.data?.message || 'Subscription failed.');
      setTimeout(() => setSubError(""), 4000);
    } finally {
      setSubLoading(false);
    }
  };

  return (
    <footer className="bg-[#050505] text-white border-t border-white/5 pt-16 mt-20 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {TRUST.map((b) => (
            <div key={b.text} className="flex flex-col items-center text-center gap-4 p-6 rounded-3xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-gradient-to-br from-[var(--color-brand-orange)] to-[var(--color-brand-red)] text-white shadow-lg shadow-orange-500/20">
                {b.icon}
              </div>
              <p className="text-sm font-bold text-gray-300">{b.text}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 pb-16 border-b border-white/10">
          
          <div className="lg:col-span-5 pr-0 xl:pr-12">
            <Link to="/" className="flex items-center gap-3 shrink-0 mb-6 w-fit">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-white/20 to-white/5 border border-white/10 flex items-center justify-center text-white font-black text-2xl shadow-lg backdrop-blur-md">
                V
              </div>
              <div>
                <h1 className="text-2xl font-black text-white tracking-tight">
                  Vera<span className="text-[var(--color-brand-orange)]">city</span>
                </h1>
                <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-gray-500">
                  Where Style Meets Authenticity
                </p>
              </div>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-8 max-w-md">
              A premium curated marketplace for fashion, electronics, and lifestyle essentials. Discover authentic products handpicked for quality.
            </p>
            
            <div className="mb-8">
              <p className="text-sm font-bold text-white mb-4">Stay updated with our latest collections</p>
              <form onSubmit={handleSubscribe} className="flex gap-2 relative">
                <input 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  placeholder="Enter your email address" 
                  required
                  className="flex-1 px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[var(--color-brand-orange)] focus:ring-1 focus:ring-[var(--color-brand-orange)] transition-all" 
                />
                <button 
                  type="submit" 
                  className="absolute right-1.5 top-1.5 bottom-1.5 px-6 rounded-xl text-white font-bold transition-transform hover:scale-105 active:scale-95 flex items-center justify-center bg-gradient-to-r from-[var(--color-brand-orange)] to-[var(--color-brand-red)]"
                >
                  <FiArrowRight size={20} />
                </button>
              </form>
              {subscribed && (
                <motion.p initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="text-green-400 text-xs mt-3 font-semibold">
                  ✅ Subscribed! Check your inbox for a welcome email.
                </motion.p>
              )}
              {subError && (
                <motion.p initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="text-red-400 text-xs mt-3 font-semibold">
                  {subError}
                </motion.p>
              )}
            </div>

            <div className="flex gap-3 mt-8">
              {[{ icon: <FiInstagram size={18} />, l: "Instagram" }, { icon: <FiFacebook size={18} />, l: "Facebook" }, { icon: <FiTwitter size={18} />, l: "Twitter" }, { icon: <FiYoutube size={18} />, l: "YouTube" }].map((s) => (
                <button key={s.l} title={s.l} className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 hover:border-white/20 hover:bg-white/10 text-gray-400 hover:text-white flex items-center justify-center transition-all">
                  {s.icon}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-sm font-black text-white mb-6 uppercase tracking-wider">Shop</h4>
            <ul className="space-y-4">
              {footerLinks.shop.map((l) => (
                <li key={l.label}><Link to={l.href} className="text-gray-400 hover:text-white text-sm transition-colors">{l.label}</Link></li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-2">
            <h4 className="text-sm font-black text-white mb-6 uppercase tracking-wider">Support</h4>
            <ul className="space-y-4">
              {footerLinks.support.map((l) => (
                <li key={l.label}><Link to={l.href} className="text-gray-400 hover:text-white text-sm transition-colors">{l.label}</Link></li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-3">
            <h4 className="text-sm font-black text-white mb-6 uppercase tracking-wider">Contact</h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3 text-gray-400">
                <FiPhone className="text-[var(--color-brand-orange)] mt-0.5" />
                <span className="text-sm">1-800-VERACITY<br/><span className="text-xs text-gray-500">Mon-Fri, 9am-6pm PST</span></span>
              </div>
              <div className="flex items-start gap-3 text-gray-400">
                <FiMail className="text-[var(--color-brand-orange)] mt-0.5" />
                <span className="text-sm">hello@veracity.com<br/><span className="text-xs text-gray-500">Online support 24/7</span></span>
              </div>
              <div className="flex items-start gap-3 text-gray-400">
                <FiMapPin className="text-[var(--color-brand-orange)] mt-0.5" />
                <span className="text-sm">Veracity HQ<br/><span className="text-xs text-gray-500">Palo Alto, CA 94301</span></span>
              </div>
            </div>
          </div>
        </div>

        <div className="py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">© 2026 Veracity. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex gap-4">
              {["Privacy Policy", "Terms of Use", "Cookie Settings"].map((t) => (
                <Link key={t} to="/help-center" className="text-gray-500 hover:text-white text-xs transition-colors">{t}</Link>
              ))}
            </div>
            <div className="flex items-center gap-2">
              {["Visa", "Mastercard", "Amex", "Apple Pay"].map((p) => (
                <span key={p} className="text-[10px] font-black tracking-wider uppercase px-2 py-1 bg-white/5 border border-white/10 text-gray-400 rounded-md">{p}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
