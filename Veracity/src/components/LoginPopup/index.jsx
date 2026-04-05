import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useShop } from '../../context/ShopContext';
import { FiX, FiUserPlus, FiLock } from 'react-icons/fi';

export default function LoginPopup() {
  const [isVisible, setIsVisible] = useState(false);
  const { user } = useShop();
  const navigate = useNavigate();

  useEffect(() => {
    // If the user is logged in, never show this
    if (user) {
      setIsVisible(false);
      return;
    }

    // Check if the user already chose to browse as guest this session
    const isGuest = sessionStorage.getItem('guest_mode_active');
    
    // Also check if this is their very first time (could use localStorage if we want it to show on first ever visit, but sessionStorage is better so it shows on new tabs/sessions if logged out)
    if (!isGuest && !user) {
      // Delay showing the popup to let initial app mount cleanly
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [user]);

  const handleClose = () => {
    sessionStorage.setItem('guest_mode_active', 'true');
    setIsVisible(false);
  };

  const handleLoginClick = () => {
    sessionStorage.setItem('guest_mode_active', 'true'); // Prevents loop if they navigate back
    setIsVisible(false);
    navigate('/login');
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <React.Fragment>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[999] flex items-center justify-center p-4"
          >
            {/* Modal */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-[#131921] border border-white/10 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden relative"
            >
              {/* Top Banner / Color Strip */}
              <div className="h-2 w-full bg-gradient-to-r from-[var(--color-brand-orange)] to-orange-500"></div>

              {/* Close Button */}
              <button 
                onClick={handleClose}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-colors"
                title="Close and browse as guest"
              >
                <FiX size={20} />
              </button>

              <div className="p-8 pb-6 flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[var(--color-brand-orange)]/20 to-orange-500/20 border border-[var(--color-brand-orange)]/30 flex items-center justify-center mb-6 shadow-[0_0_15px_rgba(255,107,53,0.3)]">
                  <FiLock className="text-3xl text-[var(--color-brand-orange)]" />
                </div>
                
                <h2 className="text-2xl font-black text-white tracking-tight mb-2">Welcome to Veracity</h2>
                <p className="text-gray-400 mb-8 px-2 text-sm leading-relaxed">
                  Sign in to access your saved wishlists, track your orders, and get personalized premium recommendations!
                </p>

                <div className="flex flex-col w-full gap-3">
                  <button 
                    onClick={handleLoginClick}
                    className="w-full py-3.5 px-6 bg-[var(--color-brand-orange)] hover:brightness-110 text-[#131921] font-black rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
                  >
                    <FiUserPlus className="text-lg" />
                    Sign In / Register
                  </button>
                  
                  <button 
                    onClick={handleClose}
                    className="w-full py-3 px-6 bg-transparent hover:bg-white/5 text-gray-300 font-medium rounded-xl transition-colors border border-transparent hover:border-white/10"
                  >
                    Browse as Guest
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </React.Fragment>
      )}
    </AnimatePresence>
  );
}
