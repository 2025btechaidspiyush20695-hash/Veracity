import React, { useState, useEffect } from 'react';
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from 'framer-motion';
import { FaShoppingCart, FaRegHeart } from "react-icons/fa";
import { IoMdGitCompare } from "react-icons/io";
import { FiUser, FiMenu, FiX, FiSearch, FiCommand } from "react-icons/fi";
import { useShop } from "../../context/ShopContext";
import Navigation from './Navigation';

const Header = () => {
  const { cartCount, wishlistItems, compareItems, user, setSearchModalOpen } = useShop();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  const IconBtn = ({ to, icon, count, label, text1, text2 }) => (
    <Link to={to} className="relative flex items-center justify-center gap-2.5 px-3 py-2 rounded-2xl hover:bg-white/10 transition-colors group" title={label}>
      <div className="relative">
        <motion.span whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="text-gray-300 text-2xl group-hover:text-white transition-colors">
          {icon}
        </motion.span>
        {count > 0 && (
          <motion.span 
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] rounded-full text-white text-[10px] font-black flex items-center justify-center px-1 bg-gradient-to-r from-[var(--color-brand-orange)] to-orange-500 shadow-lg line-height-none"
          >
            {count > 99 ? "99+" : count}
          </motion.span>
        )}
      </div>
      {(text1 || text2) && (
        <div className="hidden xl:flex flex-col items-start leading-tight">
          {text1 && <span className="text-[11px] text-gray-400 font-medium whitespace-nowrap group-hover:text-gray-300 transition-colors">{text1}</span>}
          {text2 && <span className="text-[13px] text-white font-bold tracking-tight whitespace-nowrap">{text2}</span>}
        </div>
      )}
    </Link>
  );

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass shadow-2xl">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 py-3 sm:py-4">
          
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <motion.div 
              whileHover={{ rotate: 5, scale: 1.05 }}
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--color-brand-orange)] to-[var(--color-brand-red)] border border-white/10 flex items-center justify-center text-white font-black text-xl shadow-lg backdrop-blur-md"
            >
              V
            </motion.div>
            <div className="hidden sm:block">
              <h1 className="text-2xl font-black text-white tracking-tight">
                Vera<span className="text-[var(--color-brand-orange)]">city</span>
              </h1>
            </div>
          </Link>

          <div className="hidden md:block flex-1 max-w-4xl mx-8">
            <button 
              onClick={() => setSearchModalOpen(true)}
              className="w-full h-[48px] flex items-center justify-between px-5 bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 rounded-2xl transition-all group"
            >
              <div className="flex items-center gap-3 text-gray-500 group-hover:text-gray-300 transition-colors">
                <FiSearch size={18} />
                <span className="text-[15px] font-medium">Search for premium products...</span>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-black/40 border border-white/10 text-[10px] font-black text-gray-400 tracking-widest uppercase">
                <FiCommand size={12} /> K
              </div>
            </button>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <Link to="/sell" className="hidden lg:flex items-center justify-center bg-gradient-to-r from-[var(--color-brand-orange)] to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 transition-all hover:-translate-y-0.5 active:translate-y-0 shrink-0 mr-2">
              Become a Seller
            </Link>
            
            {user ? (
              <IconBtn to="/account" icon={<FiUser />} count={0} label={user?.name || "Account"} text1={`Hello, ${user?.name?.split(' ')[0] || 'User'}`} text2="Account & Lists" />
            ) : (
              <IconBtn to="/login" icon={<FiUser />} count={0} label="Sign In" text1="Hello, sign in" text2="Account & Lists" />
            )}
            
            <IconBtn to="/compare" icon={<IoMdGitCompare />} count={compareItems.length} label="Compare" text1="Compare" text2="Products" />
            <IconBtn to="/wishlist" icon={<FaRegHeart />} count={wishlistItems.length} label="Wishlist" text1="Your" text2="Wishlist" />
            <IconBtn to="/cart" icon={<FaShoppingCart />} count={cartCount} label="Cart" text1="Shopping" text2="Cart" />

            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
              className="md:hidden p-2.5 ml-1 text-gray-300 hover:text-white hover:bg-white/10 rounded-xl transition-all"
            >
              {mobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Search Trigger */}
      <div className="md:hidden px-4 pb-3 border-t border-white/5">
        <button 
          onClick={() => setSearchModalOpen(true)}
          className="w-full h-[48px] flex items-center gap-3 px-5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-2xl transition-all"
        >
          <FiSearch size={18} className="text-gray-500" />
          <span className="text-[15px] font-medium text-gray-500">Search products...</span>
        </button>
      </div>

      <div className="hidden md:block border-t border-white/5 py-1">
        <Navigation />
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden absolute top-full left-0 w-full glass-dark border-b border-white/10 shadow-2xl"
          >
            <div className="p-4 space-y-4">
              <div className="flex flex-col gap-2">
                {user ? (
                  <Link to="/account" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[var(--color-brand-orange)] text-white font-bold shadow-lg shadow-orange-500/30">
                    <FiUser size={18} /> {user?.name || "My Profile"}
                  </Link>
                ) : (
                  <Link to="/login" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[var(--color-brand-orange)] text-white font-bold shadow-lg shadow-orange-500/30">
                    <FiUser size={18} /> Sign In / Register
                  </Link>
                )}
                {[
                  { to: "/sell", label: "Become a Seller / Dashboard" },
                  { to: "/account", label: "My Profile" },
                  { to: "/categories", label: "Shop All Categories" },
                  { to: "/order-tracking", label: "Track Order" },
                  { to: "/help-center", label: "Help Center" },
                ].map((l) => (
                  <Link key={l.to} to={l.to} className="px-4 py-3 text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors">
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
