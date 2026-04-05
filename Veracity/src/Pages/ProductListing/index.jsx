import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import ProductCard from "../../components/ui/ProductCard";
import { useShop } from "../../context/ShopContext";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

export default function ProductListing() {
  const { addToCart, toggleWishlist, isWishlisted, globalProducts: products } = useShop();
  const [currentPage, setCurrentPage] = useState(1);

  const ITEMS_PER_PAGE = 32;
  const totalPages = Math.ceil(products.length / ITEMS_PER_PAGE);
  const paginatedProducts = products.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  return (
    <div className="min-h-screen bg-[var(--color-surface-darker)] text-white">
      <div className="py-20 px-4 relative overflow-hidden bg-black border-b border-white/5">
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-brand-orange)]/20 to-[var(--color-brand-red)]/5 mix-blend-screen" />
        <div className="absolute -top-[10rem] -right-[10rem] w-[30rem] h-[30rem] bg-orange-500/10 rounded-full blur-[100px]" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex items-center gap-2 text-gray-400 text-xs font-bold mb-6 tracking-widest uppercase">
            <Link to="/" className="hover:text-white transition">Home</Link><span>/</span>
            <span className="text-[var(--color-brand-orange)]">All Products</span>
          </div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-center gap-6">
            <span className="text-6xl drop-shadow-2xl">🛍️</span>
            <div>
              <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-2">The Complete Collection</h1>
              <p className="text-gray-400 text-lg">Browse our premium curated selection across all categories.</p>
            </div>
          </motion.div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 lg:gap-6">
          {paginatedProducts.map((p) => (
            <ProductCard 
              key={p.id} 
              product={p} 
              onAddToCart={() => addToCart(p, 1)}
              onToggleWishlist={() => toggleWishlist(p)}
              isWishlisted={isWishlisted(p.id)}
            />
          ))}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap items-center justify-center gap-2 mt-12 mb-8">
            <button 
              onClick={() => { setCurrentPage(p => Math.max(1, p - 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              disabled={currentPage === 1}
              className="p-3 rounded-xl glass hover:bg-white/10 border border-white/10 text-white disabled:opacity-30 disabled:hover:bg-transparent transition object-contain"
            >
              <FiChevronLeft size={20} />
            </button>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => { setCurrentPage(page); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl font-black text-sm transition-all border ${
                  currentPage === page 
                  ? "bg-[var(--color-brand-orange)] text-white border-[var(--color-brand-orange)] shadow-[0_0_20px_rgba(255,107,53,0.3)]" 
                  : "glass text-gray-400 hover:text-white hover:bg-white/10 border-white/5"
                }`}
              >
                {page}
              </button>
            ))}

            <button 
              onClick={() => { setCurrentPage(p => Math.min(totalPages, p + 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              disabled={currentPage === totalPages}
              className="p-3 rounded-xl glass hover:bg-white/10 border border-white/10 text-white disabled:opacity-30 disabled:hover:bg-transparent transition object-contain"
            >
              <FiChevronRight size={20} />
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
