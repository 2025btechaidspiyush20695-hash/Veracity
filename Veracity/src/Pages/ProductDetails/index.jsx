import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useShop } from "../../context/ShopContext";
import ImageGallery from "../../components/ImageGallery";
import RatingStars from "../../components/RatingStars";
import ProductAccordion from "../../components/ProductAccordion";
import ReviewSection from "../../components/ReviewSection";
import ProductCard from "../../components/ui/ProductCard";
import {
  FiShoppingCart, FiHeart, FiShare2, FiTruck, FiShield, FiRefreshCw,
  FiCreditCard, FiMinus, FiPlus, FiZap, FiStar
} from "react-icons/fi";
import { IoMdGitCompare } from "react-icons/io";

const FALLBACK_IMAGE = "https://via.placeholder.com/400x300?text=No+Image";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isWishlisted, toggleCompare, isInCompare, globalProducts: productsData } = useShop();

  let product = Array.isArray(productsData)
    ? productsData.find((p) => String(p.id) === String(id))
    : productsData[id];

  // Fallback for dynamically generated products from CategoryListing (e.g. "womens-clothing-1")
  if (!product && id && id.includes("-")) {
    const parts = id.split("-");
    const idx = parseInt(parts.pop()) || 1;
    const catId = parts.join("-");

    const brands = ["NexGen", "LuxeWear", "EcoFirst", "UrbanEdge", "ProStyle", "ClassicCo", "TrendZone", "PureMart"];
    const adjectives = ["Premium", "Ultra", "Classic", "Modern", "Eco-Smart", "Pro Series", "Signature", "Deluxe"];
    const images = [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400",
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=400",
      "https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=400",
      "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=400",
      "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=400",
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400",
    ];

    product = {
      id: id,
      name: `${adjectives[(idx - 1) % adjectives.length]} ${catId.replace(/-/g, ' ')} ${idx}`,
      brand: brands[(idx - 1) % brands.length],
      price: Math.round((499 + (idx * 137) % 5000) / 10) * 10,
      originalPrice: Math.round((799 + (idx * 211) % 7000) / 10) * 10,
      rating: +(3.2 + (idx % 18) / 10).toFixed(1),
      reviewsCount: 50 + (idx * 13) % 2000,
      images: [images[(idx - 1) % images.length], images[idx % images.length]],
      category: catId,
      stock: 1 + (idx * 7) % 50,
      description: "Experience premium quality and exceptional design with this highly sought-after product. Crafted for durability and style to elevate your everyday.",
    };
  }

  const [qty, setQty] = useState(1);
  const [selectedTab, setSelectedTab] = useState("description");

  if (!product) {
    return (
      <div className="min-h-screen bg-[var(--color-surface-darker)] flex items-center justify-center text-white">
        <div className="text-center">
          <h1 className="text-3xl font-black mb-4">Product not found</h1>
          <Link to="/" className="text-[var(--color-brand-orange)] font-bold hover:underline">← Back to Home</Link>
        </div>
      </div>
    );
  }

  const relatedProducts = Array.isArray(productsData)
    ? productsData.filter((p) => String(p.id) !== String(id)).slice(0, 10)
    : [];

  const disc = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = () => {
    addToCart(product, qty);
  };

  const handleBuyNow = () => {
    addToCart(product, qty);
    navigate("/payment");
  };

  const wishlisted = isWishlisted(product.id);
  const inCompare = isInCompare(product.id);

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name || product.title,
          text: `Check out ${product.name || product.title} on Veracity!`,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        alert('Link copied to clipboard!');
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-surface-darker)] text-white pb-20">
      {/* Breadcrumb */}
      <div className="bg-black/50 border-b border-white/5 px-4 sm:px-8 py-4 sticky top-[72px] z-30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-gray-500">
          <Link to="/" className="hover:text-white transition">Home</Link>
          <span>/</span>
          <Link to="/categories" className="hover:text-white transition">Categories</Link>
          <span>/</span>
          {product.category && (
            <>
              <Link to={`/category/${product.category?.slug || (typeof product.category === 'string' ? product.category.toLowerCase() : '')}`} className="hover:text-white transition">
                {(product.category?.name || (typeof product.category === 'string' ? product.category : 'General')).replace(/-/g, ' ')}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-[var(--color-brand-orange)] truncate max-w-[200px] sm:max-w-xs">{product.name || product.title}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 lg:py-12">
        {/* Main product area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 flex-col-reverse lg:flex-row">
          {/* Gallery */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-6 xl:col-span-7 mt-8 lg:mt-0 sticky top-28 self-start"
          >
            <ImageGallery images={product.images || [FALLBACK_IMAGE]} />
          </motion.div>
            
          {/* Buy Box */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-6 xl:col-span-5 flex flex-col pt-4 lg:pt-0"
          >
            {/* Brand & badges */}
            <div className="flex items-center gap-3 mb-4">
              {product.brand && (
                <span className="text-xs font-black text-white uppercase tracking-widest bg-white/10 px-4 py-1.5 rounded-full border border-white/10">
                  {product.brand}
                </span>
              )}
              {product.topdeals && (
                <span className="text-xs font-black text-white bg-gradient-to-r from-red-500 to-orange-500 px-4 py-1.5 rounded-full flex items-center gap-1.5 shadow-[0_0_15px_rgba(239,68,68,0.4)]">
                  <FiZap size={12} /> Top Deal
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight mb-4 tracking-tight drop-shadow-sm">
              {product.name || product.title}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center gap-1.5 bg-yellow-500/10 border border-yellow-500/20 px-3 py-1.5 rounded-xl">
                <FiStar className="text-yellow-500 fill-yellow-500" size={14} />
                <span className="text-sm font-black text-yellow-500">
                  {typeof product.rating === 'number' ? product.rating.toFixed(1) : (product.rating ? parseFloat(product.rating).toFixed(1) : "0.0")}
                </span>
              </div>
              <span className="text-sm text-gray-400 font-bold underline decoration-white/20 underline-offset-4 cursor-pointer hover:text-white transition">
                {product.numReviews !== undefined ? product.numReviews : (product.reviewsCount !== undefined ? product.reviewsCount : 0)} {product.numReviews === 1 || product.reviewsCount === 1 ? 'review' : 'reviews'}
              </span>
              <span className="text-xs text-green-400 font-bold bg-green-400/10 px-2 py-1 rounded-md hidden sm:block">✓ Verified</span>
            </div>

            {/* Price */}
            <div className="flex items-end gap-4 mb-8 p-6 glass-dark border border-white/5 rounded-3xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-brand-orange)]/10 blur-[50px] rounded-full pointer-events-none" />
              <div className="relative z-10 flex flex-col">
                <span className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-1">Special Price</span>
                <div className="flex items-end gap-4">
                  <span className="text-5xl font-black text-white drop-shadow-md">₹{product.price?.toLocaleString()}</span>
                  {product.originalPrice && (
                    <span className="text-2xl text-gray-500 font-black line-through mb-1 decoration-gray-600">₹{product.originalPrice?.toLocaleString()}</span>
                  )}
                </div>
              </div>
              {disc > 0 && (
                <div className="relative z-10 ml-auto mb-1 flex items-center justify-center bg-gradient-to-r from-red-500 to-orange-500 text-white font-black text-lg px-4 py-2 rounded-xl shadow-[0_0_20px_rgba(239,68,68,0.3)]">
                  {disc}% OFF
                </div>
              )}
            </div>

            {/* Description Fragment */}
            <p className="text-gray-400 text-base leading-relaxed mb-8 font-medium">
              {product.description || "Experience premium quality and exceptional design with this highly sought-after product. Crafted for durability and style to elevate your everyday."}
            </p>

            {/* Quantity */}
            <div className="flex items-center gap-6 mb-8 border-t border-white/10 pt-8">
              <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">Quantity</span>
              <div className="flex items-center gap-2 glass border border-white/10 rounded-2xl p-1.5 shadow-[0_0_15px_rgba(255,107,53,0.1)]">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/20 border border-white/5 flex items-center justify-center text-white transition font-bold"
                >
                  <FiMinus size={16} />
                </button>
                <span className="w-12 text-center font-black text-xl text-white">{qty}</span>
                <button
                  onClick={() => setQty(Math.min(product.stock || 99, qty + 1))}
                  className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/20 border border-white/5 flex items-center justify-center text-white transition font-bold"
                >
                  <FiPlus size={16} />
                </button>
              </div>
              {product.stock <= 5 && product.stock > 0 && (
                <span className="text-xs font-bold text-red-400 animate-pulse">Only {product.stock} left in stock!</span>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <button
                onClick={handleBuyNow}
                className="flex-1 py-4.5 rounded-2xl text-white font-black text-lg flex items-center justify-center gap-3 transition-all hover:scale-[1.02] shadow-[0_0_30px_rgba(255,107,53,0.3)] relative overflow-hidden group"
                style={{ background: "linear-gradient(135deg, #ff6b35, #f7455d)" }}
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 pointer-events-none" />
                <FiZap size={20} /> Buy It Now
              </button>
              <button
                onClick={handleAddToCart}
                className="flex-1 py-4.5 rounded-2xl glass hover:bg-white/10 border border-white/20 text-white font-black text-lg flex items-center justify-center gap-3 transition-all hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(255,255,255,0.1)]"
              >
                <FiShoppingCart size={20} /> Add to Cart
              </button>
            </div>

            {/* Secondary actions */}
            <div className="flex gap-4 mb-8 text-sm">
              <button
                onClick={() => toggleWishlist(product)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all border ${
                  wishlisted 
                  ? "bg-red-500/10 border-red-500/30 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.2)]" 
                  : "bg-black/30 border-white/10 text-gray-400 hover:text-white hover:border-white/30"
                }`}
              >
                <FiHeart size={16} className={wishlisted ? "fill-red-500" : ""} /> {wishlisted ? "Saved" : "Save"}
              </button>
              <button
                onClick={() => toggleCompare(product)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all border ${
                  inCompare 
                  ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.2)]" 
                  : "bg-black/30 border-white/10 text-gray-400 hover:text-white hover:border-white/30"
                }`}
              >
                <IoMdGitCompare size={16} /> Compare
              </button>
              <button 
                onClick={handleShare}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold bg-black/30 border border-white/10 text-gray-400 hover:text-white hover:border-white/30 transition-all"
              >
                <FiShare2 size={16} /> Share
              </button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-4 mt-auto">
              {[
                { icon: <FiTruck />, label: "Express", sub: "Delivery" },
                { icon: <FiRefreshCw />, label: "30-Day", sub: "Returns" },
                { icon: <FiShield />, label: "Secure", sub: "Checkout" },
              ].map((b) => (
                <div key={b.label} className="flex flex-col items-center justify-center gap-2 py-4 glass-dark border border-white/5 rounded-2xl hover:bg-white/5 transition-colors group">
                  <span className="text-[var(--color-brand-orange)] text-2xl group-hover:scale-110 transition-transform">{b.icon}</span>
                  <div className="text-center">
                    <p className="text-xs font-black text-white uppercase tracking-wider">{b.label}</p>
                    <p className="text-[10px] text-gray-500 font-bold uppercase">{b.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
         
        {/* Accordion Details */}
        {product.accordionDetails?.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12"
          >
            <h2 className="text-2xl font-black text-white mb-6 tracking-tight">Product Information</h2>
            <ProductAccordion sections={product.accordionDetails} />
          </motion.div>
        )}
        
        <motion.div
           initial={{ opacity: 0, y: 30 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true }}
        >
          <ReviewSection productId={product.id} />
        </motion.div>

        {/* Related products */}
        {relatedProducts.length > 0 && (
          <section className="mt-20">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-black text-white tracking-tight">You May Also Like</h2>
              <Link to="/categories" className="text-sm font-bold text-[var(--color-brand-orange)] hover:text-white transition uppercase tracking-widest hidden sm:block">View All</Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
              {relatedProducts.slice(0, 8).map((p) => (
                <ProductCard 
                  key={p.id} 
                  product={p}
                  onAddToCart={() => addToCart(p, 1)}
                  onToggleWishlist={() => toggleWishlist(p)}
                  isWishlisted={isWishlisted(p.id)}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
