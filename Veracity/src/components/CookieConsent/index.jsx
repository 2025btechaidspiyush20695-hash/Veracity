import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiCheck, FiSettings, FiInfo } from 'react-icons/fi';

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState({
    essential: true, // Always true
    analytics: true,
    marketing: true
  });

  useEffect(() => {
    // Check if the user has already consented
    const consent = localStorage.getItem('veracity_cookie_consent');
    if (!consent) {
      // Delay showing it slightly for better UX
      const timer = setTimeout(() => setIsVisible(true), 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAcceptAll = () => {
    localStorage.setItem('veracity_cookie_consent', JSON.stringify({
      essential: true, analytics: true, marketing: true, timestamp: new Date().toISOString()
    }));
    setIsVisible(false);
  };

  const handleRejectAll = () => {
    localStorage.setItem('veracity_cookie_consent', JSON.stringify({
      essential: true, analytics: false, marketing: false, timestamp: new Date().toISOString()
    }));
    setIsVisible(false);
  };

  const handleSavePreferences = () => {
    localStorage.setItem('veracity_cookie_consent', JSON.stringify({
      ...preferences, timestamp: new Date().toISOString()
    }));
    setIsVisible(false);
  };

  const handleToggle = (key) => {
    if (key === 'essential') return; // Cannot toggle essential
    setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 200, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 200, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="fixed bottom-0 left-0 right-0 z-[100] p-4 md:p-6 pointer-events-none"
        >
          <div className="max-w-[1200px] mx-auto pointer-events-auto">
            <div className="bg-[#1a1c23] border border-white/10 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-2xl relative">
              
              {/* Main Banner Content */}
              {!showSettings ? (
                <>
                  <div className="p-6 md:p-8 flex-1 flex flex-col justify-center">
                    <div className="flex items-center gap-3 mb-3">
                      <FiInfo className="text-[var(--color-brand-orange)] text-2xl" />
                      <h3 className="text-xl font-bold text-white tracking-tight">We value your privacy</h3>
                    </div>
                    <p className="text-gray-400 text-sm md:text-base leading-relaxed max-w-3xl">
                      We use cookies to enhance your browsing experience, serve personalized ads or content, and analyze our traffic. By clicking <strong className="text-white">"Accept All"</strong>, you consent to our use of cookies.
                    </p>
                  </div>
                  
                  <div className="p-6 md:p-8 bg-black/20 flex flex-col sm:flex-row md:flex-col justify-center gap-3 border-t md:border-t-0 md:border-l border-white/5 min-w-[250px]">
                    <button 
                      onClick={handleAcceptAll}
                      className="w-full py-3 px-6 bg-[var(--color-brand-orange)] hover:bg-orange-600 text-white font-bold rounded-xl transition-colors shadow-lg shadow-orange-500/20"
                    >
                      Accept All
                    </button>
                    <div className="flex gap-3">
                      <button 
                        onClick={handleRejectAll}
                        className="flex-1 py-3 px-4 bg-white/5 hover:bg-white/10 text-white font-medium rounded-xl transition-colors border border-white/10"
                      >
                        Reject All
                      </button>
                      <button 
                        onClick={() => setShowSettings(true)}
                        className="flex-1 py-3 px-4 bg-white/5 hover:bg-white/10 text-gray-300 font-medium rounded-xl transition-colors border border-white/10 flex items-center justify-center gap-2"
                      >
                        <FiSettings /> Settings
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                /* Settings Panel */
                <div className="w-full p-6 md:p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-bold text-white">Cookie Preferences</h3>
                    <button onClick={() => setShowSettings(false)} className="p-2 text-gray-400 hover:text-white bg-white/5 rounded-xl transition-colors">
                      <FiX size={24} />
                    </button>
                  </div>

                  <div className="space-y-4 mb-8">
                    {/* Essential */}
                    <div className="p-4 rounded-xl border border-white/10 bg-white/5 flex items-start justify-between gap-4">
                      <div>
                        <h4 className="text-white font-bold mb-1">Strictly Necessary Cookies</h4>
                        <p className="text-sm text-gray-400">These cookies are essential for the website to function properly and cannot be disabled in our systems.</p>
                      </div>
                      <div className="shrink-0 flex items-center justify-center w-12 h-6 bg-[var(--color-brand-orange)] rounded-full relative cursor-not-allowed opacity-80">
                        <div className="absolute right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center">
                           <FiCheck className="text-[var(--color-brand-orange)] text-[10px] font-black" />
                        </div>
                      </div>
                    </div>

                    {/* Analytics */}
                    <div className="p-4 rounded-xl border border-white/10 flex items-start justify-between gap-4">
                      <div>
                        <h4 className="text-white font-bold mb-1">Analytics Cookies</h4>
                        <p className="text-sm text-gray-400">Help us understand how visitors interact with our website by collecting and reporting information anonymously.</p>
                      </div>
                      <button 
                        onClick={() => handleToggle('analytics')}
                        className={`shrink-0 flex items-center w-12 h-6 rounded-full relative transition-colors ${preferences.analytics ? 'bg-[var(--color-brand-orange)]' : 'bg-gray-600'}`}
                      >
                        <motion.div 
                          layout
                          initial={false}
                          className="w-4 h-4 bg-white rounded-full mx-1 shadow-sm"
                          animate={{ x: preferences.analytics ? 24 : 0 }}
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        />
                      </button>
                    </div>

                    {/* Marketing */}
                    <div className="p-4 rounded-xl border border-white/10 flex items-start justify-between gap-4">
                      <div>
                        <h4 className="text-white font-bold mb-1">Marketing & Ad Cookies</h4>
                        <p className="text-sm text-gray-400">Used to track visitors across websites to display relevant and engaging advertisements.</p>
                      </div>
                      <button 
                        onClick={() => handleToggle('marketing')}
                        className={`shrink-0 flex items-center w-12 h-6 rounded-full relative transition-colors ${preferences.marketing ? 'bg-[var(--color-brand-orange)]' : 'bg-gray-600'}`}
                      >
                        <motion.div 
                          layout
                          initial={false}
                          className="w-4 h-4 bg-white rounded-full mx-1 shadow-sm"
                          animate={{ x: preferences.marketing ? 24 : 0 }}
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        />
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                    <button 
                      onClick={() => setShowSettings(false)}
                      className="py-2.5 px-6 bg-transparent hover:bg-white/5 text-white font-medium rounded-xl transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleSavePreferences}
                      className="py-2.5 px-6 bg-[var(--color-brand-orange)] hover:bg-orange-600 text-white font-bold rounded-xl transition-colors shadow-lg shadow-orange-500/20"
                    >
                      Save Preferences
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
