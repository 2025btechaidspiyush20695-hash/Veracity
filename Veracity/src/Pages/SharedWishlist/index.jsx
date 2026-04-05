import React, { useMemo } from "react";
import { useLocation, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useShop } from "../../context/ShopContext";
import { FiHeart, FiShare2, FiArrowLeft, FiShoppingCart } from "react-icons/fi";
import ProductCard from "../../components/ui/ProductCard";
export default function SharedWishlistPage() {
  const location = useLocation();
  const { addToCart, toggleWishlist, isWishlisted, wishlistItems, globalProducts: productsData } = useShop();

  const sharedItems = useMemo(() => {
    const params = new URLSearchParams(location.search);
    const itemsParam = params.get("items");
    if (!itemsParam) return [];
    
    const idList = itemsParam.split(",");
    // Find products matching the IDs
    return idList
      .map(id => productsData.find(p => p.id === id))
      .filter(Boolean); // Filter out any undefined if ID not found
  }, [location.search]);

  // Check how many items from the shared list are already in the user's wishlist
  const allAlreadySaved = sharedItems.length > 0 && sharedItems.every(item => isWishlisted(item.id));

  const handleSaveAll = () => {
    sharedItems.forEach(item => {
      if (!isWishlisted(item.id)) {
        toggleWishlist(item);
      }
    });
  };

  if (sharedItems.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--color-surface-darker)] text-white pt-32 px-4 pb-20 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[var(--color-brand-orange)]/10 rounded-full blur-[150px] pointer-events-none" />
        
        <div className="max-w-md mx-auto text-center relative z-10 glass-dark p-12 rounded-[3rem] border border-white/5 shadow-2xl">
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-32 h-32 mx-auto mb-8 rounded-full flex items-center justify-center border border-white/10 bg-gradient-to-br from-[var(--color-brand-orange)]/20 to-[var(--color-brand-red)]/5 shadow-[0_0_30px_rgba(255,107,53,0.2)]">
            <FiShare2 size={48} className="text-[var(--color-brand-orange)]" />
          </motion.div>

          <h2 className="text-3xl font-black text-white mb-4 tracking-tight">Link Expired or Invalid</h2>
          <p className="text-gray-400 mb-8 text-base font-medium">
            We couldn't find the shared wishlist you're looking for. It may have been empty or the link is incorrect.
          </p>

          <Link to="/" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-bold transition-all hover:scale-105 active:scale-95 shadow-[0_10px_30px_rgba(255,107,53,0.3)] group bg-gradient-to-r from-[var(--color-brand-orange)] to-[var(--color-brand-red)]">
             Return Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-surface-darker)] text-white pt-32 pb-20 px-4 relative">
      <div className="absolute top-0 left-0 w-full h-[50vh] bg-gradient-to-b from-[var(--color-brand-orange)]/5 to-transparent pointer-events-none" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8 font-bold text-sm tracking-widest uppercase">
          <FiArrowLeft /> Back to Home
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-[var(--color-brand-orange)]/20 to-[var(--color-brand-red)]/20 text-[var(--color-brand-orange)] mb-4">
              <FiShare2 size={24} />
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-2">Shared Collection</h1>
            <p className="text-[var(--color-brand-orange)] text-sm font-bold uppercase tracking-widest">
              {sharedItems.length} carefully curated item{sharedItems.length !== 1 ? "s" : ""}
            </p>
          </div>

          <div className="flex gap-3">
            <button 
              onClick={handleSaveAll}
              disabled={allAlreadySaved}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--color-brand-orange)] text-white hover:bg-[var(--color-brand-orange)]/90 border border-[var(--color-brand-orange)] text-sm font-bold transition-all disabled:opacity-50 disabled:hover:bg-[var(--color-brand-orange)] shadow-[0_0_20px_rgba(255,107,53,0.3)]"
            >
              <FiHeart className={allAlreadySaved ? "fill-current" : ""} /> {allAlreadySaved ? "Saved to Your List" : "Save Entire List"}
            </button>
          </div>
        </div>

        <motion.div layout className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
          <AnimatePresence>
            {sharedItems.map((item) => (
              <motion.div key={item.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
                <ProductCard 
                  product={item} 
                  onAddToCart={() => addToCart(item, 1)} 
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
