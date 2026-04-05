import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiHeart, FiShoppingCart } from 'react-icons/fi';
import RatingStars from '../RatingStars';

export default function ProductCard({
  product,
  onAddToCart,
  onToggleWishlist,
  isWishlisted,
}) {
  const { _id, title, name, price, originalPrice, images, rating, numReviews, stock } = product;
  const rawImg = images?.[0] || "";
  const mainImage = rawImg.startsWith('/uploads') ? `http://localhost:5000${rawImg}` : (rawImg || "https://via.placeholder.com/400x300?text=No+Image");
  
  // Backward compatibility between static/dynamic schema
  const displayTitle = name || title;
  const displayId = _id || product.id;
  const reviewsCount = numReviews || product.reviewsCount;
  const isTopDeal = product.topdeals || (price && originalPrice && price < originalPrice * 0.8);

  const disc = originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="bg-[#121212] rounded-[24px] border border-white/5 overflow-hidden group flex flex-col relative shadow-[0_10px_40px_rgba(0,0,0,0.5)] hover:shadow-[0_20px_60px_rgba(255,107,53,0.1)] hover:border-white/10"
    >
      {/* Badges */}
      <div className="absolute top-4 left-4 flex flex-col gap-2 z-20 pointer-events-none">
        {isTopDeal && (
          <span className="bg-gradient-to-r from-[var(--color-brand-orange)] to-pink-500 text-white text-[9px] tracking-wider font-black uppercase px-2.5 py-1 rounded-md shadow-lg backdrop-blur-xl">
            Trending
          </span>
        )}
        {disc > 0 && (
          <span className="bg-[#1a1a1a]/80 border border-white/10 text-green-400 text-[9px] tracking-wider font-black uppercase px-2.5 py-1 rounded-md shadow-lg backdrop-blur-xl">
            {disc}% OFF
          </span>
        )}
      </div>

      {/* Wishlist Button */}
      <button
        onClick={(e) => {
          e.preventDefault();
          onToggleWishlist?.(product);
        }}
        className={`absolute top-4 right-4 z-20 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-xl transition-all duration-300 ${
          isWishlisted ? 'bg-red-500/20 text-red-500 border border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.3)]' : 'bg-black/40 text-white border border-white/10 hover:bg-black/60 hover:scale-110'
        }`}
      >
        <FiHeart size={16} className={isWishlisted ? 'fill-current' : ''} />
      </button>

      {/* Image Container */}
      <Link to={`/product/${displayId}`} className="relative h-56 sm:h-64 overflow-hidden block bg-[#0a0a0a]">
        <motion.img
          whileHover={{ scale: 1.08 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          src={mainImage}
          alt={displayTitle}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-transparent to-transparent opacity-80 pointer-events-none" />
      </Link>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1 relative z-10 -mt-6">
        <Link to={`/product/${displayId}`} className="mt-1">
          <h3 className="text-base font-bold text-white leading-tight line-clamp-2 hover:text-[var(--color-brand-orange)] transition-colors">
            {displayTitle}
          </h3>
        </Link>
        
        <div className="flex items-center gap-2 mt-2.5">
          {rating ? <RatingStars rating={rating} /> : null}
          <span className="text-xs font-medium text-gray-500">({reviewsCount || 0} reviews)</span>
        </div>

        <div className="mt-auto pt-6 flex items-end justify-between border-t border-white/5 mt-4">
          <div>
            <div className="text-xs font-bold tracking-widest text-[var(--color-brand-orange)] uppercase mb-1">
              {product.brand || product.category?.name || "Premium"}
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-2xl font-black text-white tracking-tight">₹{price?.toLocaleString()}</span>
              {originalPrice && (
                <span className="text-sm font-medium text-gray-600 line-through">₹{originalPrice?.toLocaleString()}</span>
              )}
            </div>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.preventDefault();
              onAddToCart?.({ ...product, id: displayId }, 1);
            }}
            className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 hover:bg-[var(--color-brand-orange)] hover:border-[var(--color-brand-orange)] text-white flex items-center justify-center transition-all shadow-lg hover:shadow-[0_0_20px_rgba(255,107,53,0.4)]"
          >
            <FiShoppingCart size={20} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
