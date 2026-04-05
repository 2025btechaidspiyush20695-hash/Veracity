import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiPackage, FiTruck, FiCheckCircle, FiClock, FiMapPin, FiPhone, FiChevronDown } from "react-icons/fi";
import { useShop } from "../../context/ShopContext";
import { OrderSkeleton } from "../../components/ui/Skeleton";
import SEO from "../../components/SEO";
import api from "../../utils/api";

const STATUS_CONFIG = {
  pending: { color: "#f59e0b", bg: "rgba(245, 158, 11, 0.1)", icon: <FiClock size={16} />, label: "Pending" },
  processing: { color: "#6366f1", bg: "rgba(99, 102, 241, 0.1)", icon: <FiPackage size={16} />, label: "Processing" },
  shipped: { color: "#3b82f6", bg: "rgba(59, 130, 246, 0.1)", icon: <FiTruck size={16} />, label: "Shipped" },
  delivered: { color: "#10b981", bg: "rgba(16, 185, 129, 0.1)", icon: <FiCheckCircle size={16} />, label: "Delivered" },
  cancelled: { color: "#ef4444", bg: "rgba(239, 68, 68, 0.1)", icon: <FiClock size={16} />, label: "Cancelled" },
};

function getTimeline(order) {
  const created = new Date(order.createdAt);
  const steps = [
    { label: "Order Placed", desc: "Your order was placed successfully.", time: created.toLocaleDateString("en-IN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }), done: true },
    { label: "Confirmed", desc: "Order confirmed and is being prepared.", time: "", done: ["processing", "shipped", "delivered"].includes(order.status) },
    { label: "Shipped", desc: "Your order has been dispatched.", time: "", done: ["shipped", "delivered"].includes(order.status), active: order.status === "shipped" },
    { label: "Delivered", desc: "Package delivered to your address.", time: order.deliveredAt ? new Date(order.deliveredAt).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "Estimated: 3-5 days", done: order.status === "delivered" },
  ];
  return steps;
}

export default function OrderTrackingPage() {
  const { user } = useShop();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await api.get("/orders/myorders");
        setOrders(data);
      } catch (err) {
        console.error("Failed to fetch orders:", err);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchOrders();
    else setLoading(false);
  }, [user]);

  const filteredOrders = orders.filter(o => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return o._id.toLowerCase().includes(q) || 
           o.orderItems?.some(i => i.name.toLowerCase().includes(q)) ||
           o.status?.toLowerCase().includes(q);
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-[var(--color-surface-darker)] text-white pt-32 px-4 pb-20 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[var(--color-brand-orange)]/10 rounded-full blur-[150px] pointer-events-none" />
        
        <div className="max-w-md mx-auto text-center relative z-10 glass-dark p-12 rounded-[3rem] border border-white/5 shadow-2xl">
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-32 h-32 mx-auto mb-8 rounded-full flex items-center justify-center border border-white/10 bg-gradient-to-br from-[var(--color-brand-orange)]/20 to-pink-500/5 shadow-[0_0_30px_rgba(255,107,53,0.2)]">
            <FiPackage size={48} className="text-[var(--color-brand-orange)]" />
          </motion.div>

          <h2 className="text-3xl font-black text-white mb-4 tracking-tight">Login Required</h2>
          <p className="text-gray-400 mb-8 text-base font-medium">
            Please log in to your account to securely track your orders and view your purchase history.
          </p>

          <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-bold transition-all hover:scale-105 active:scale-95 shadow-[0_10px_30px_rgba(255,107,53,0.3)] bg-gradient-to-r from-[var(--color-brand-orange)] to-[var(--color-brand-red)]">
             Login / Sign Up
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEO title="Track Orders | Veracity" description="Track your Veracity orders in real-time" />
      <div className="min-h-screen bg-[var(--color-surface-darker)] text-white relative flex flex-col pt-32 pb-20 px-4">
        {/* Abstract shapes */}
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-[var(--color-brand-orange)]/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-[var(--color-brand-red)]/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="max-w-4xl mx-auto w-full relative z-10 flex-1">
          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-4">Track Orders</h1>
            <p className="text-gray-400 text-lg mb-8">View live delivery status for all your premium items.</p>

            <div className="glass-dark rounded-2xl p-2 border border-white/5 shadow-2xl relative w-full mb-8">
              <FiSearch className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 size-5" />
              <input
                type="text"
                placeholder="Search by Order ID, product, or status..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-14 pr-6 py-4 bg-transparent text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[var(--color-brand-orange)]/50 rounded-xl transition-all"
              />
            </div>
          </motion.div>

          <div className="space-y-6">
            {/* Loading */}
            {loading && (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => <OrderSkeleton key={i} />)}
              </div>
            )}

            {/* No orders */}
            {!loading && filteredOrders.length === 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 glass-dark rounded-[2.5rem] border border-white/5 mt-4">
                <div className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center border border-white/10 bg-gradient-to-br from-white/5 to-white/0 shadow-lg">
                  <FiPackage size={40} className="text-gray-500" />
                </div>
                <h3 className="text-2xl font-black text-white mb-2">
                  {orders.length === 0 ? "No orders yet" : "No matching orders"}
                </h3>
                <p className="text-gray-400 mb-8 max-w-sm mx-auto">
                  {orders.length === 0 ? "You haven't placed any orders. Start exploring our curations to find something you love." : "Try adjusting your search query."}
                </p>
                {orders.length === 0 && (
                  <Link to="/categories" className="inline-flex items-center justify-center px-8 py-4 rounded-xl font-bold bg-white/5 hover:bg-white/10 border border-white/10 transition-colors">
                    Explore Collections
                  </Link>
                )}
              </motion.div>
            )}

            {/* Order cards */}
            {!loading && filteredOrders.length > 0 && (
              <AnimatePresence>
                {filteredOrders.map((order) => {
                  const statusConf = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
                  const isExpanded = expandedId === order._id;
                  const timeline = getTimeline(order);

                  return (
                    <motion.div layout key={order._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-dark rounded-3xl border border-white/5 overflow-hidden group">
                      {/* Header row */}
                      <div className="p-6 md:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 cursor-pointer" onClick={() => setExpandedId(isExpanded ? null : order._id)}>
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-2">
                            <h3 className="text-xl font-black tracking-wider uppercase text-white">#{order._id.substring(0, 8)}</h3>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-sm font-bold shadow-sm backdrop-blur-md"
                              style={{ background: statusConf.bg, color: statusConf.color, border: `1px solid ${statusConf.color}20` }}>
                              {statusConf.icon} {statusConf.label}
                            </span>
                          </div>
                          <p className="text-gray-400 font-medium">
                            {new Date(order.createdAt).toLocaleDateString("en-IN", { month: "long", day: "numeric", year: "numeric" })} • {order.orderItems?.length || 0} item{order.orderItems?.length !== 1 ? "s" : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-start">
                          <p className="text-2xl font-black text-white">₹{(order.totalAmount || 0).toLocaleString()}</p>
                          <div className={`w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 transition-transform ${isExpanded ? "rotate-180 bg-[var(--color-brand-orange)]/10 text-[var(--color-brand-orange)]" : ""}`}>
                            <FiChevronDown />
                          </div>
                        </div>
                      </div>

                      {/* Expanded details */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="border-t border-white/5 bg-black/20">
                            <div className="p-6 md:p-8 grid md:grid-cols-2 gap-10">
                              
                              {/* Left Col: Items and Tracking */}
                              <div className="space-y-10">
                                <div>
                                  <h4 className="text-sm font-bold uppercase tracking-widest text-[var(--color-brand-orange)] mb-4">Order Items</h4>
                                  <div className="space-y-3">
                                    {order.orderItems?.map((item, idx) => (
                                      <div key={idx} className="flex gap-4 items-center bg-white/5 border border-white/10 rounded-xl p-3">
                                        <div className="w-16 h-16 rounded-lg overflow-hidden bg-black/40 flex-shrink-0">
                                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <div className="text-sm font-bold text-white truncate">{item.name}</div>
                                          <div className="text-xs text-gray-400">Qty: {item.qty}</div>
                                        </div>
                                        <div className="font-bold text-white">₹{(item.qty * item.price).toLocaleString()}</div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                
                                <div>
                                  <h4 className="text-sm font-bold uppercase tracking-widest text-[var(--color-brand-orange)] mb-4">Tracking</h4>
                                  <div className="relative pl-8 space-y-8 before:absolute before:left-[11px] before:top-2 before:-bottom-2 before:w-0.5 before:bg-white/10">
                                    {timeline.map((step, i) => (
                                      <div key={i} className="relative flex items-start">
                                        <div className={`absolute -left-8 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ring-4 ring-[#111] shadow-[0_0_10px_rgba(0,0,0,0.5)] z-10 transition-colors
                                          ${step.active ? "bg-[var(--color-brand-orange)] text-white border-2 border-transparent" : step.done ? "bg-white/20 text-white" : "bg-white/5 text-gray-500"}`}>
                                          {step.done ? <FiCheckCircle size={12}/> : <FiClock size={12} />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <h4 className={`text-base font-black mb-1 tracking-wide ${step.active ? "text-[var(--color-brand-orange)]" : step.done ? "text-white" : "text-gray-500"}`}>{step.label}</h4>
                                          <p className="text-sm text-gray-400 mb-2 font-medium">{step.desc}</p>
                                          {step.time && <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{step.time}</p>}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              {/* Right Col: Delivery and Info */}
                              <div className="space-y-6">
                                {order.shippingAddress && (
                                  <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                                    <div className="flex items-center gap-3 text-[var(--color-brand-orange)] mb-3">
                                      <FiMapPin size={20} />
                                      <h4 className="font-bold">Delivery Address</h4>
                                    </div>
                                    <p className="text-gray-300 font-medium leading-relaxed">
                                      {order.shippingAddress.street}<br/>
                                      {order.shippingAddress.city} - {order.shippingAddress.postalCode}<br/>
                                      India
                                    </p>
                                  </div>
                                )}
                                
                                <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                                  <h4 className="text-sm font-bold text-gray-400 mb-3">Payment Info</h4>
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-gray-300">Method</span>
                                    <span className="font-bold text-white uppercase tracking-wider text-sm">{order.paymentMethod || "Online"}</span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-gray-300">Status</span>
                                    <span className={`text-xs font-black uppercase tracking-widest px-3 py-1 rounded-md ${order.isPaid ? "bg-green-500/20 text-green-400 border border-green-500/20" : "bg-yellow-500/20 text-yellow-400 border border-yellow-500/20"}`}>
                                      {order.isPaid ? "Paid" : "Pending"}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}

            {/* Assistance Block */}
            {!loading && orders.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-12 glass-dark rounded-3xl p-8 border border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-brand-orange)]/5 to-[var(--color-brand-red)]/5" />
                <div className="relative z-10 text-center md:text-left">
                  <h3 className="text-2xl font-black text-white mb-2">Need Help?</h3>
                  <p className="text-gray-400 font-medium">Our premium concierge team is ready to assist you.</p>
                </div>
                <div className="relative z-10 flex gap-4 w-full md:w-auto">
                  <Link to="/help-center" className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 font-bold transition-colors">
                    Help Center
                  </Link>
                  <Link to="/contact" className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold bg-[var(--color-brand-orange)] hover:bg-[var(--color-brand-orange)]/90 transition-colors shadow-lg shadow-[var(--color-brand-orange)]/20">
                    <FiPhone /> Contact Us
                  </Link>
                </div>
              </motion.div>
            )}

            {/* Empty state informative cards */}
            {!loading && orders.length === 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-12">
                {[
                  { icon: <FiClock size={24} />, title: "Real-time Updates", desc: "Track your order at every step from dispatch to doorstep.", color: "orange" },
                  { icon: <FiTruck size={24} />, title: "Live Location", desc: "See where your delivery partner is on a live map.", color: "red" },
                  { icon: <FiPhone size={24} />, title: "Proactive Alerts", desc: "Get email notifications at every status change.", color: "green" },
                ].map((c, i) => (
                  <div key={i} className="glass-dark rounded-3xl p-6 border border-white/5 text-center">
                    <div className="mb-4 inline-flex w-14 h-14 rounded-2xl items-center justify-center bg-white/5 text-gray-300">
                      {c.icon}
                    </div>
                    <h3 className="font-bold text-white mb-2">{c.title}</h3>
                    <p className="text-sm text-gray-500 font-medium">{c.desc}</p>
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
