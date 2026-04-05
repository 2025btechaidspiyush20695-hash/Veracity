import React from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useShop } from "../../context/ShopContext";
import { FiHeart, FiTrash2, FiShoppingCart, FiShare2, FiX, FiCopy, FiCheck } from "react-icons/fi";
import ProductCard from "../../components/ui/ProductCard";
import QRCode from "react-qr-code";

export default function WishlistPage() {
  const { wishlistItems, toggleWishlist, addToCart, isWishlisted, user } = useShop();
  const [showQR, setShowQR] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const shareUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/shared-wishlist?items=${wishlistItems.map(i => i.id).join(',')}` 
    : '';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[var(--color-surface-darker)] text-white pt-32 px-4 pb-20 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[var(--color-brand-orange)]/10 rounded-full blur-[150px] pointer-events-none" />
        
        <div className="max-w-md mx-auto text-center relative z-10 glass-dark p-12 rounded-[3rem] border border-white/5 shadow-2xl">
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-32 h-32 mx-auto mb-8 rounded-full flex items-center justify-center border border-white/10 bg-gradient-to-br from-[var(--color-brand-orange)]/20 to-pink-500/5 shadow-[0_0_30px_rgba(255,107,53,0.2)]">
            <FiHeart size={48} className="text-[var(--color-brand-orange)]" />
          </motion.div>

          <h2 className="text-3xl font-black text-white mb-4 tracking-tight">Login Required</h2>
          <p className="text-gray-400 mb-8 text-base font-medium">
            Please log in to your account to view securely saved items, access your premium wishlist, and share it with friends.
          </p>

          <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-bold transition-all hover:scale-105 active:scale-95 shadow-[0_10px_30px_rgba(255,107,53,0.3)] group bg-gradient-to-r from-[var(--color-brand-orange)] to-[var(--color-brand-red)]">
             Login / Sign Up
          </Link>
        </div>
      </div>
    );
  }

  if (wishlistItems.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--color-surface-darker)] text-white pt-32 px-4 pb-20 relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-rose-500/10 rounded-full blur-[150px] pointer-events-none" />
        
        <div className="max-w-md mx-auto text-center relative z-10 glass-dark p-12 rounded-[3rem] border border-white/5 shadow-2xl">
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-32 h-32 mx-auto mb-8 rounded-full flex items-center justify-center border border-white/10 bg-gradient-to-br from-rose-500/20 to-pink-500/5 shadow-[0_0_30px_rgba(244,63,94,0.2)]">
            <FiHeart size={48} className="text-rose-400" />
          </motion.div>

          <h2 className="text-3xl font-black text-white mb-4 tracking-tight">Your Wishlist is Empty</h2>
          <p className="text-gray-400 mb-8 text-base font-medium">
            Save your favorite premium items here and keep track of what you love.
          </p>

          <Link to="/categories" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-bold transition-all hover:scale-105 active:scale-95 shadow-[0_10px_30px_rgba(244,63,94,0.3)] group bg-gradient-to-r from-rose-500 to-pink-600">
            <FiHeart className="group-hover:fill-current" /> Explore Collections
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-surface-darker)] text-white pt-32 pb-20 px-4 relative">
      <div className="absolute top-0 left-0 w-full h-[50vh] bg-gradient-to-b from-rose-500/5 to-transparent pointer-events-none" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-2">My Wishlist</h1>
            <p className="text-rose-400 text-sm font-bold uppercase tracking-widest">
              {wishlistItems.length} curated item{wishlistItems.length !== 1 ? "s" : ""}
            </p>
          </div>

          <div className="flex gap-3">
            <button 
              onClick={() => setShowQR(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--color-brand-orange)]/10 text-[var(--color-brand-orange)] hover:bg-[var(--color-brand-orange)]/20 border border-[var(--color-brand-orange)]/20 text-sm font-bold transition-all"
            >
              <FiShare2 /> Share QR
            </button>
            <Link to="/categories" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl glass hover:bg-white/10 border border-white/10 text-white text-sm font-bold transition-colors">
              + Discover More
            </Link>
          </div>
        </div>

        {/* QR Code Modal */}
        <AnimatePresence>
          {showQR && (
            <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowQR(false)} className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
              <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative bg-[#111] border border-white/10 rounded-3xl p-8 max-w-sm w-full shadow-2xl z-10">
                <button onClick={() => setShowQR(false)} className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-colors">
                  <FiX size={20} />
                </button>
                <div className="text-center mb-6">
                  <div className="w-16 h-16 mx-auto bg-gradient-to-br from-[var(--color-brand-orange)] to-rose-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
                    <FiShare2 size={24} className="text-white" />
                  </div>
                  <h3 className="text-2xl font-black text-white">Share Wishlist</h3>
                  <p className="text-gray-400 text-sm mt-2">Scan this QR code to view this premium collection on any device.</p>
                </div>
                
                <div className="bg-white p-4 rounded-2xl mx-auto w-fit mb-6 shadow-[0_0_40px_rgba(255,255,255,0.1)]">
                  <QRCode value={shareUrl} size={200} style={{ height: "auto", maxWidth: "100%", width: "100%" }} />
                </div>

                <button onClick={handleCopyLink} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-sm bg-white/5 border border-white/10 hover:bg-white/10 text-white transition-all">
                  {copied ? <><FiCheck className="text-green-400" /> Copied to Clipboard!</> : <><FiCopy /> Copy Share Link</>}
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <motion.div layout className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
          <AnimatePresence>
            {wishlistItems.map((item) => (
              <motion.div key={item.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
                <ProductCard 
                  product={item} 
                  onAddToCart={() => addToCart(item)} 
                  onToggleWishlist={() => toggleWishlist(item)} 
                  isWishlisted={isWishlisted(item.id)} 
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}