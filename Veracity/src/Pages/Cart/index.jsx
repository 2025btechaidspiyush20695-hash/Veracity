import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useShop } from "../../context/ShopContext";
import { FiTrash2, FiShoppingBag, FiTag, FiTruck, FiShield, FiRefreshCw, FiMinus, FiPlus, FiAward, FiCheckCircle } from "react-icons/fi";
import { HiOutlineChevronRight } from "react-icons/hi";
import { motion, AnimatePresence } from "framer-motion";

export default function CartPage() {
  const { cartItems, removeFromCart, updateCartQty, cartTotal, clearCart, user, rewardsStats, pointsToRedeem, setPointsToRedeem } = useShop();
  const navigate = useNavigate();

  // 10 Points = ₹1 Discount
  const discount = Math.floor((pointsToRedeem || 0) / 10);
  const delivery = cartTotal > 0 && cartTotal < 499 ? 49 : 0;
  const finalTotal = cartTotal - discount + delivery;

  const maxRedeemablePoints = rewardsStats?.totalPointsEarned || 0;

  const handleApplyMaxPoints = () => {
    // Cannot redeem more points than what is needed to cover the cart total
    const maxNeededPoints = cartTotal * 10;
    setPointsToRedeem(Math.min(maxRedeemablePoints, maxNeededPoints));
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[var(--color-surface-darker)] text-white pt-32 px-4 pb-20 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[var(--color-brand-orange)]/10 rounded-full blur-[150px] pointer-events-none" />
        
        <div className="max-w-md mx-auto text-center relative z-10 glass-dark p-12 rounded-[3rem] border border-white/5 shadow-2xl">
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-32 h-32 mx-auto mb-8 rounded-full flex items-center justify-center border border-white/10 bg-gradient-to-br from-[var(--color-brand-orange)]/20 to-pink-500/5 shadow-[0_0_30px_rgba(255,107,53,0.2)]">
            <FiShoppingBag size={48} className="text-[var(--color-brand-orange)]" />
          </motion.div>

          <h2 className="text-3xl font-black text-white mb-4 tracking-tight">Login Required</h2>
          <p className="text-gray-400 mb-8 text-base font-medium">
            Please log in to your account to build your cart, checkout, and unlock premium rewards.
          </p>

          <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-bold transition-all hover:scale-105 active:scale-95 shadow-[0_10px_30px_rgba(255,107,53,0.3)] group bg-gradient-to-r from-[var(--color-brand-orange)] to-[var(--color-brand-red)]">
             Login / Sign Up
          </Link>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--color-surface-darker)] text-white pt-32 px-4 pb-20 relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[var(--color-brand-orange)]/10 rounded-full blur-[150px] pointer-events-none" />
        
        <div className="max-w-md mx-auto text-center relative z-10 glass-dark p-12 rounded-[3rem] border border-white/5 shadow-2xl">
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-32 h-32 mx-auto mb-8 rounded-full flex items-center justify-center border border-white/10 bg-gradient-to-br from-[var(--color-brand-orange)]/20 to-orange-500/5 shadow-[0_0_30px_rgba(255,107,53,0.2)]">
            <FiShoppingBag size={48} className="text-[var(--color-brand-orange)]" />
          </motion.div>

          <h2 className="text-3xl font-black text-white mb-4 tracking-tight">Your Cart is Empty</h2>
          <p className="text-gray-400 mb-8 text-base font-medium">
            Looks like you haven't added anything yet. Premium quality awaits!
          </p>

          <Link to="/categories" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-bold transition-all hover:scale-105 active:scale-95 shadow-[0_10px_30px_rgba(255,107,53,0.3)] group bg-gradient-to-r from-[var(--color-brand-orange)] to-pink-500">
            <FiShoppingBag className="group-hover:fill-current" /> Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-surface-darker)] text-white pt-32 pb-24 px-4 sm:px-8 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-[50vh] bg-gradient-to-b from-[var(--color-brand-orange)]/5 to-transparent pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-purple-500/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="mb-10 lg:mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight drop-shadow-sm mb-2">Shopping Cart</h1>
            <p className="text-[var(--color-brand-orange)] font-bold tracking-widest uppercase text-sm">{cartItems.length} curated item{cartItems.length !== 1 ? "s" : ""} in your bag</p>
          </div>
          <button onClick={clearCart} className="flex items-center gap-2 text-red-400 hover:text-red-300 text-sm font-bold transition-colors bg-red-400/10 px-4 py-2 rounded-lg hover:bg-red-400/20">
            <FiTrash2 size={16} /> Empty Cart
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Items */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <AnimatePresence>
              {cartItems.map((item) => (
                <CartItem key={item.id} item={item} onRemove={removeFromCart} onQtyChange={updateCartQty} />
              ))}
            </AnimatePresence>

            {/* Delivery banner */}
            {cartTotal < 499 && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl p-5 text-sm font-medium flex items-center gap-4 bg-[var(--color-brand-orange)]/10 border border-[var(--color-brand-orange)]/20 shadow-[0_0_20px_rgba(255,107,53,0.05)]"
              >
                <div className="w-10 h-10 rounded-full bg-[var(--color-brand-orange)]/20 flex items-center justify-center shrink-0">
                  <FiTruck className="text-[var(--color-brand-orange)]" size={18} />
                </div>
                <span className="text-gray-300">
                  Add <strong className="text-[var(--color-brand-orange)] font-black text-base">₹{499 - cartTotal}</strong> more for FREE Premium Delivery!
                </span>
              </motion.div>
            )}
          </div>

          {/* Summary */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* Promo Code */}
            <div className="glass-dark rounded-[2rem] p-6 sm:p-8 border border-white/5 relative overflow-hidden shadow-2xl backdrop-blur-xl">
               <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-brand-orange)]/10 blur-[40px] rounded-full pointer-events-none" />
              <h3 className="font-black text-white mb-5 flex items-center gap-2 text-xl tracking-tight">
                <FiAward className="text-[var(--color-brand-orange)]" /> Redeem Points
              </h3>
              <p className="text-gray-400 text-sm mb-4 font-medium">
                You have <span className="text-[var(--color-brand-orange)] font-black">{maxRedeemablePoints.toLocaleString()}</span> points.
              </p>
              
              <div className="flex flex-col gap-3">
                <div className="flex gap-3">
                  <input
                    type="number"
                    min="0"
                    max={maxRedeemablePoints}
                    value={pointsToRedeem || ""}
                    onChange={(e) => setPointsToRedeem(Math.min(maxRedeemablePoints, Math.max(0, parseInt(e.target.value) || 0)))}
                    placeholder="Points to use"
                    className="flex-1 px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-sm focus:outline-none focus:border-[var(--color-brand-orange)] focus:bg-white/10 transition-all font-bold text-white placeholder-gray-500"
                  />
                  <button
                    onClick={handleApplyMaxPoints}
                    className="px-6 py-4 rounded-2xl text-[var(--color-brand-orange)] border border-[var(--color-brand-orange)]/30 bg-[var(--color-brand-orange)]/10 text-sm font-black transition-all hover:bg-[var(--color-brand-orange)]/20"
                  >
                    Max
                  </button>
                </div>
              </div>
              
              {pointsToRedeem > 0 && (
                <motion.p 
                  initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                  className="text-emerald-400 text-sm mt-4 font-bold flex items-center gap-2"
                >
                  <FiCheckCircle /> Redeeming {pointsToRedeem} pts (₹{discount} off)
                </motion.p>
              )}
            </div>

            {/* Price breakdown */}
            <div className="glass-dark rounded-[2rem] p-6 sm:p-8 border border-white/5 relative overflow-hidden shadow-2xl backdrop-blur-xl">
             <div className="absolute bottom-0 right-0 w-40 h-40 bg-[var(--color-brand-orange)]/10 blur-[50px] rounded-full pointer-events-none" />
              <h3 className="font-black text-white mb-6 text-xl tracking-tight">Order Summary</h3>
              <div className="space-y-4 text-base text-gray-400 font-bold tracking-wide">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-black text-white text-lg">₹{cartTotal.toLocaleString()}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Points Discount</span>
                    <span className="font-black">- ₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery</span>
                  <span className={delivery === 0 ? "text-emerald-400 font-black tracking-widest uppercase" : "font-black text-white"}>
                    {delivery === 0 ? "FREE" : `₹${delivery}`}
                  </span>
                </div>
                <div className="border-t border-white/10 pt-5 mt-2 flex justify-between items-end text-white relative z-10">
                  <span className="font-black text-xs uppercase tracking-widest text-gray-500">Total Purchase</span>
                  <span className="text-5xl font-black drop-shadow-md text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">₹{finalTotal.toLocaleString()}</span>
                </div>
              </div>

              <button
                onClick={() => navigate("/payment")}
                className="w-full mt-8 py-5 rounded-2xl text-white font-black text-lg flex items-center justify-center gap-3 transition-all hover:scale-[1.02] shadow-[0_0_30px_rgba(255,107,53,0.3)] group relative overflow-hidden bg-gradient-to-r from-[var(--color-brand-orange)] to-pink-500"
              >
                 <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 pointer-events-none" />
                Proceed to Checkout <HiOutlineChevronRight size={24} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* Trust badges */}
            <div className="glass-dark rounded-[2rem] p-6 border border-white/5">
              <div className="space-y-4">
                {[
                  { icon: <FiShield className="text-emerald-400" size={20} />, text: "100% Secure Payments" },
                  { icon: <FiRefreshCw className="text-blue-400" size={20} />, text: "Easy 30-Day Returns" },
                  { icon: <FiTruck className="text-[var(--color-brand-orange)]" size={20} />, text: "Premium Delivery Network" },
                ].map((b) => (
                  <div key={b.text} className="flex items-center gap-4 text-xs tracking-widest uppercase text-gray-400 font-bold group">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/5 group-hover:bg-white/10 transition-colors">
                      {b.icon}
                    </div>
                    <span>{b.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CartItem({ item, onRemove, onQtyChange }) {
  const img = item.images?.[0] || "https://via.placeholder.com/200";
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, x: -20 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      className="glass-dark rounded-[2rem] p-4 sm:p-5 border border-white/5 flex flex-col sm:flex-row gap-5 relative group hover:border-white/10 hover:bg-white/[0.02] transition-colors shadow-xl"
    >
      <Link to={`/product/${item.id}`} className="flex-shrink-0 relative overflow-hidden rounded-2xl block w-full sm:w-36 h-48 sm:h-36 bg-black/40">
        <img src={img} alt={item.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
      </Link>
      
      <div className="flex-1 min-w-0 flex flex-col justify-between pt-1">
        <div className="flex justify-between items-start gap-4">
          <div>
            {item.category && <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5">{(item.category?.name || (typeof item.category === 'string' ? item.category : '')).replace(/-/g, ' ')}</p>}
            <Link to={`/product/${item.id}`} className="block">
              <h3 className="font-black text-white text-xl leading-snug mb-2 hover:text-[var(--color-brand-orange)] transition line-clamp-2">
                {item.title}
              </h3>
            </Link>
          </div>
          <button
            onClick={() => onRemove(item.id)}
            className="text-gray-500 hover:text-red-400 p-2 sm:p-3 rounded-xl hover:bg-red-400/10 transition-colors border border-transparent hover:border-red-400/20 flex-shrink-0 shrink-0"
            aria-label="Remove item"
          >
            <FiTrash2 size={18} />
          </button>
        </div>
        
        <div className="mt-auto flex flex-wrap sm:flex-nowrap items-end justify-between gap-4 pt-4">
          <div className="flex items-end gap-3 px-4 py-2 rounded-xl bg-white/5 border border-white/5">
            <span className="font-black text-2xl text-[var(--color-brand-orange)]">₹{(item.price * item.qty).toLocaleString()}</span>
            {(item.originalPrice) && (
             <span className="text-xs text-gray-500 font-bold line-through mb-1.5">₹{((item.originalPrice) * item.qty).toLocaleString()}</span>
            )}
          </div>
          
          {/* Qty stepper */}
          <div className="flex items-center gap-1.5 bg-black/40 border border-white/5 rounded-xl p-1 ml-auto shrink-0">
            <button
              onClick={() => onQtyChange(item.id, Math.max(1, item.qty - 1))}
              className="w-10 h-10 rounded-lg glass shadow-sm text-gray-400 hover:text-white font-bold flex items-center justify-center hover:bg-white/10 transition-colors"
            ><FiMinus size={14}/></button>
            <span className="w-10 text-center text-base font-black text-white">{item.qty}</span>
            <button
              onClick={() => onQtyChange(item.id, Math.min(item.stock || 99, item.qty + 1))}
              className="w-10 h-10 rounded-lg glass shadow-sm text-gray-400 hover:text-white font-bold flex items-center justify-center hover:bg-white/10 transition-colors"
            ><FiPlus size={14}/></button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
