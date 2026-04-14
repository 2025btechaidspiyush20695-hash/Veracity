import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useShop } from "../../context/ShopContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiCreditCard, FiSmartphone, FiDollarSign, FiLock, FiCheckCircle,
  FiShield, FiChevronRight, FiArrowLeft, FiUser, FiMapPin, FiPlus, FiAlertCircle, FiMessageSquare, FiX
} from "react-icons/fi";
import { SiGooglepay, SiPhonepe, SiPaytm } from "react-icons/si";
import api from "../../utils/api";

const PAYMENT_METHODS = [
  {
    id: "upi", label: "UPI", icon: <FiSmartphone size={22} />, color: "#10b981", activeColor: "from-emerald-400 to-green-500",
    sub: [
      { id: "gpay", label: "Google Pay", icon: "G Pay" },
      { id: "phonepe", label: "PhonePe", icon: "P" },
      { id: "paytm", label: "Paytm", icon: "T" },
      { id: "other_upi", label: "Other UPI", icon: "@" },
    ]
  },
  {
    id: "card", label: "Credit / Debit Card", icon: <FiCreditCard size={22} />, color: "#6366f1", activeColor: "from-indigo-400 to-purple-500", sub: []
  },
  {
    id: "netbanking", label: "Net Banking", icon: <FiDollarSign size={22} />, color: "#f59e0b", activeColor: "from-amber-400 to-orange-500", sub: []
  },
  {
    id: "bnpl", label: "Buy Now, Pay Later", icon: <FiShield size={22} />, color: "#ec4899", activeColor: "from-pink-400 to-rose-500", sub: []
  },
  {
    id: "cod", label: "Cash on Delivery", icon: <FiDollarSign size={22} />, color: "#8b5cf6", activeColor: "from-violet-400 to-purple-500", sub: []
  },
  {
    id: "emi", label: "EMI (0% Interest)", icon: <FiCreditCard size={22} />, color: "#ff6b35", activeColor: "from-orange-400 to-red-500", sub: []
  },
];

const STEPS = ["Cart", "Address", "Payment", "Review"];

// Razorpay Key ID — reads from env or uses test placeholder
const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_YOUR_KEY_HERE";

export default function PaymentPage() {
  const { cartItems, cartTotal, clearCart, user, setUser, pointsToRedeem, setPointsToRedeem, sendSellerMessage } = useShop();
  const navigate = useNavigate();
  const [method, setMethod] = useState("upi");
  const [subMethod, setSubMethod] = useState("gpay");
  const [upiId, setUpiId] = useState("");
  const [card, setCard] = useState({ number: "", name: "", expiry: "", cvv: "" });
  const [step, setStep] = useState(2);
  const [ordered, setOrdered] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [address, setAddress] = useState({
    name: "", phone: "", pincode: "", address: "", city: "", state: ""
  });
  const [addrStep, setAddrStep] = useState(false);
  const [orderedItems, setOrderedItems] = useState([]);
  const [orderFinalTotal, setOrderFinalTotal] = useState(0);
  
  // Contact Seller State
  const [showContactModal, setShowContactModal] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [messageSent, setMessageSent] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState("");

  // Auto-load saved addresses from Account → Addresses
  const [savedAddress, setSavedAddress] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('userAddresses') || '[]');
      const defaultAddr = saved.find(a => a.isDefault) || saved[0];
      if (defaultAddr) {
        return {
          name: defaultAddr.name || "",
          phone: defaultAddr.phone || "",
          pincode: defaultAddr.postalCode || "",
          address: defaultAddr.street || "",
          city: defaultAddr.city || "",
          state: defaultAddr.state || "",
        };
      }
      return null;
    } catch { return null; }
  });

  const discount = Math.floor((pointsToRedeem || 0) / 10);
  const delivery = cartTotal > 0 && cartTotal < 499 ? 49 : 0;
  const finalTotal = Math.max(0, cartTotal - discount + delivery);
  const displayTotal = ordered ? orderFinalTotal : finalTotal;

  if (!user) {
    return (
      <div className="min-h-screen bg-[var(--color-surface-darker)] text-white pt-32 px-4 pb-20 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[var(--color-brand-orange)]/10 rounded-full blur-[150px] pointer-events-none" />
        
        <div className="max-w-md mx-auto text-center relative z-10 glass-dark p-12 rounded-[3rem] border border-white/5 shadow-2xl">
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-32 h-32 mx-auto mb-8 rounded-full flex items-center justify-center border border-white/10 bg-gradient-to-br from-[var(--color-brand-orange)]/20 to-pink-500/5 shadow-[0_0_30px_rgba(255,107,53,0.2)]">
            <FiLock size={48} className="text-[var(--color-brand-orange)]" />
          </motion.div>

          <h2 className="text-3xl font-black text-white mb-4 tracking-tight">Login Required</h2>
          <p className="text-gray-400 mb-8 text-base font-medium">
            Please log in to your account to securely proceed with your payment and place your order.
          </p>

          <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-bold transition-all hover:scale-105 active:scale-95 shadow-[0_10px_30px_rgba(255,107,53,0.3)] bg-gradient-to-r from-[var(--color-brand-orange)] to-[var(--color-brand-red)]">
             Login / Sign Up
          </Link>
        </div>
      </div>
    );
  }

  // ── Helper: Load Razorpay checkout script ──
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  // ── Step 1: Create order in backend ──
  const createBackendOrder = async () => {
    const addr = savedAddress || address;
    if (!addr.address && !addr.city) {
      throw new Error("Please add a delivery address before paying.");
    }

    const shippingAddress = {
      street: addr.address || "Local Delivery",
      city: addr.city || "City",
      postalCode: addr.pincode || "000000",
      country: "India",
    };

    // Send cart items from client-side ShopContext to backend
    const items = cartItems.map(item => ({
      name: item.title,
      price: item.price,
      qty: item.qty,
      productId: item.id,
    }));

    const res = await api.post("/orders", {
      shippingAddress,
      paymentMethod: method === "cod" ? "COD" : "Razorpay",
      items,
      pointsUsed: pointsToRedeem
    });

    return res.data;
  };

  // ── Step 2: Open Razorpay popup ──
  const openRazorpayCheckout = async (backendOrder) => {
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      throw new Error("Failed to load Razorpay. Check your internet connection.");
    }

    // Get Razorpay order token from backend
    const { data } = await api.post(`/orders/${backendOrder._id}/pay`);

    return new Promise((resolve, reject) => {
      const options = {
        key: RAZORPAY_KEY_ID,
        amount: data.amount,
        currency: data.currency,
        name: "Veracity",
        description: `Order #${backendOrder._id.substring(0, 8)}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: user?.name || address.name || "",
          email: user?.email || "",
          contact: user?.phone || address.phone || "",
        },
        theme: {
          color: "#ff6b35",
          backdrop_color: "rgba(0,0,0,0.8)",
        },
        // Map frontend method selection to Razorpay's method config
        method: {
          upi: method === "upi",
          card: method === "card",
          netbanking: method === "netbanking",
          wallet: method === "bnpl",
          emi: method === "emi",
        },
        handler: function (response) {
          resolve(response);
        },
        modal: {
          ondismiss: function () {
            reject(new Error("Payment cancelled by user."));
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", function (response) {
        reject(new Error(response.error?.description || "Payment failed. Please try again."));
      });
      rzp.open();
    });
  };

  // ── Step 3: Verify payment on backend ──
  const verifyPayment = async (backendOrderId, razorpayResponse) => {
    const res = await api.post(`/orders/${backendOrderId}/verify`, {
      razorpay_order_id: razorpayResponse.razorpay_order_id,
      razorpay_payment_id: razorpayResponse.razorpay_payment_id,
      razorpay_signature: razorpayResponse.razorpay_signature,
    });
    return res.data;
  };

  // ── Main Pay Handler ──
  const handlePay = async () => {
    if (!user) {
      setPaymentError("Please login first to place an order.");
      return;
    }

    if (cartItems.length === 0) {
      setPaymentError("Your cart is empty.");
      return;
    }

    setPaymentLoading(true);
    setPaymentError("");

    try {
      // Step 1: Create order on backend
      const backendOrder = await createBackendOrder();
      setOrderId(backendOrder._id);

      if (method === "cod") {
        // COD — no Razorpay needed, order is created with pending status
        if (pointsToRedeem > 0 && user) {
          setUser(prev => ({ ...prev, points: Math.max(0, (prev.points || 0) - pointsToRedeem) }));
          setPointsToRedeem(0);
        }
        setOrderedItems([...cartItems]);
        setOrderFinalTotal(finalTotal);
        if (cartItems.length === 1) setSelectedProductId(cartItems[0].id);
        clearCart();
        setOrdered(true);
        return;
      }

      // Step 2: Open Razorpay popup
      const razorpayResponse = await openRazorpayCheckout(backendOrder);

      // Step 3: Verify payment signature
      await verifyPayment(backendOrder._id, razorpayResponse);

      // Success!
      if (pointsToRedeem > 0 && user) {
        setUser(prev => ({ ...prev, points: Math.max(0, (prev.points || 0) - pointsToRedeem) }));
        setPointsToRedeem(0);
      }
      setOrderedItems([...cartItems]);
      setOrderFinalTotal(finalTotal);
      if (cartItems.length === 1) setSelectedProductId(cartItems[0].id);
      clearCart();
      setOrdered(true);

    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || "Payment failed. Please try again.";
      setPaymentError(errorMsg);
    } finally {
      setPaymentLoading(false);
    }
  };

  // ── Save address handler ──
  const handleSaveAddress = () => {
    if (!address.name || !address.address || !address.city) {
      setPaymentError("Please fill name, address, and city.");
      return;
    }
    setSavedAddress({ ...address });
    setAddrStep(false);
    setPaymentError("");
  };

  // ── Contact Seller Handler ──
  const handleSendMessage = async () => {
    if (!messageText.trim() || !selectedProductId) return;
    setIsSendingMessage(true);
    try {
      await sendSellerMessage(selectedProductId, messageText);
      setMessageSent(true);
      setTimeout(() => setShowContactModal(false), 3000);
    } catch (error) {
      alert("Failed to send message. Please try again.");
    } finally {
      setIsSendingMessage(false);
    }
  };

  // ── Order Success Screen ──
  if (ordered) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--color-surface-darker)] text-white px-4 relative">
        <motion.div 
           initial={{ opacity: 0, scale: 0.9, y: 20 }}
           animate={{ opacity: 1, scale: 1, y: 0 }}
           className="text-center max-w-md w-full"
        >
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", bounce: 0.5, delay: 0.1 }}
            className="w-32 h-32 mx-auto mb-8 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(16,185,129,0.3)] relative"
            style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}
          >
            <div className="absolute inset-0 bg-white/20 rounded-full animate-ping" />
            <FiCheckCircle size={56} className="text-white relative z-10" />
          </motion.div>
          
          <h2 className="text-4xl font-black text-white mb-4 tracking-tight">Order Placed! 🎉</h2>
          <p className="text-gray-400 mb-2 font-medium">
            {method === "cod" ? "Pay at the time of delivery." : "Payment confirmed securely."}
          </p>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-10">
            Order ID: <strong className="text-white">{orderId ? orderId.substring(0, 10).toUpperCase() : `SNT${Date.now().toString().slice(-8)}`}</strong>
          </p>
          
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-dark rounded-3xl p-6 sm:p-8 border border-white/5 mb-8 text-left space-y-4 shadow-[0_10px_40px_rgba(0,0,0,0.3)]"
          >
            <div className="flex justify-between items-center text-sm font-medium">
              <span className="text-gray-400">{orderedItems.length || "Your"} item{orderedItems.length !== 1 ? "s" : ""}</span>
              <span className="font-black text-xl text-white">₹{displayTotal.toLocaleString()}</span>
            </div>
            <div className="h-px bg-white/10 my-4" />
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-400 font-medium">Payment Method</span>
              <span className="font-black text-green-400 tracking-wide uppercase">{method === "cod" ? "Cash on Delivery" : "Paid via Razorpay"}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-400 font-medium">Estimated Delivery</span>
              <span className="font-black text-green-400 tracking-wide">
                {new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }).toUpperCase()}
              </span>
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 w-full"
          >
            <Link to="/order-tracking"
              className="flex-1 py-4 pt-[18px] rounded-2xl text-white font-black text-base text-center transition-all hover:scale-[1.02] shadow-[0_0_20px_rgba(99,102,241,0.3)]"
              style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
            >
              Track Order
            </Link>
            <button
               onClick={() => setShowContactModal(true)}
               className="flex-1 py-4 rounded-2xl font-black text-base text-center border border-white/10 text-white flex items-center justify-center gap-2 hover:bg-white/5 glass transition-all hover:scale-[1.02]"
            >
               <FiMessageSquare /> Contact Seller
            </button>
            <Link to="/categories"
              className="px-4 py-4 pt-[18px] rounded-2xl font-black text-base text-center border border-white/10 text-white hover:bg-white/5 glass transition-all hover:scale-[1.02]"
            >
              Continue
            </Link>
          </motion.div>
        </motion.div>

        {/* Contact Modal */}
        <AnimatePresence>
          {showContactModal && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            >
               <motion.div 
                 initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                 className="glass border border-white/10 p-6 md:p-8 rounded-3xl w-full max-w-md relative overflow-hidden"
               >
                 <button onClick={() => setShowContactModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white z-10 transition-colors">
                   <FiX size={24} />
                 </button>
                 
                 <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-brand-orange)]/10 blur-[50px] rounded-full pointer-events-none" />
                 <h2 className="text-2xl font-black text-white mb-2 tracking-tight">Contact Seller</h2>
                 <p className="text-gray-400 text-sm mb-6 font-medium">Message the seller regarding your new order.</p>
                 
                 {messageSent ? (
                   <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-4 rounded-xl flex items-center gap-3">
                     <span className="text-xl">✓</span>
                     <p className="font-bold">Message sent correctly!</p>
                   </div>
                 ) : (
                   <div className="flex flex-col gap-4 relative z-10">
                     {orderedItems.length > 1 ? (
                       <div>
                         <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 block">Select Product</label>
                         <select 
                           value={selectedProductId} 
                           onChange={(e) => setSelectedProductId(e.target.value)}
                           className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-[var(--color-brand-orange)]"
                         >
                           <option value="" disabled className="text-black">Choose a product from your order</option>
                           {orderedItems.map(item => (
                             <option key={item.id} value={item.id} className="text-black">{item.title}</option>
                           ))}
                         </select>
                       </div>
                     ) : null}
                     
                     <div>
                       <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 block">Your Message</label>
                       <textarea
                         value={messageText}
                         onChange={(e) => setMessageText(e.target.value)}
                         placeholder="Type your message here..."
                         className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-[var(--color-brand-orange)] min-h-[120px] transition-colors"
                       />
                     </div>
                     <button 
                       onClick={handleSendMessage}
                       disabled={isSendingMessage || !messageText.trim() || !selectedProductId}
                       className="w-full py-4 rounded-xl bg-[var(--color-brand-orange)] hover:bg-orange-500 text-white font-black transition-colors disabled:opacity-50 mt-2"
                     >
                       {isSendingMessage ? 'Sending...' : 'Send Message'}
                     </button>
                   </div>
                 )}
               </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-surface-darker)] text-white py-8 px-4 sm:px-8 pb-24">
      <div className="max-w-6xl mx-auto">
        {/* Progress */}
        <div className="flex items-center justify-center gap-0 mb-12 max-w-2xl mx-auto">
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-black transition-all ${
                    i <= step ? "text-white shadow-[0_0_15px_rgba(255,107,53,0.4)]" : "glass border border-white/5 text-gray-500"
                  }`}
                  style={i <= step ? { background: "linear-gradient(135deg, #ff6b35, #f7455d)" } : {}}
                >
                  {i < step ? <FiCheckCircle size={18} /> : i + 1}
                </div>
                <span className={`text-[10px] uppercase tracking-widest mt-2 font-black ${i <= step ? "text-[var(--color-brand-orange)]" : "text-gray-500"}`}>
                  {s}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`h-1 rounded-full w-12 sm:w-24 mx-2 sm:mx-4 mb-5 ${i < step ? "bg-gradient-to-r from-[var(--color-brand-orange)] to-[#f7455d]" : "bg-white/5"}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Error Banner */}
        {paymentError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-6xl mx-auto mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-bold flex items-center gap-3"
          >
            <FiAlertCircle size={18} className="shrink-0" />
            <span>{paymentError}</span>
            <button onClick={() => setPaymentError("")} className="ml-auto text-red-400 hover:text-white text-lg font-black">×</button>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Main area */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            {/* Delivery Address */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-dark rounded-3xl p-6 sm:p-8 border border-white/5">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-black text-white text-xl flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center"><FiMapPin className="text-orange-400" size={16}/></span> 
                  Delivery Address
                </h2>
                <button onClick={() => setAddrStep(!addrStep)} className="text-sm text-[var(--color-brand-orange)] font-bold hover:text-white transition-colors flex items-center gap-1">
                  <FiPlus size={16} /> {addrStep ? "Cancel" : (savedAddress ? "Change" : "Add New")}
                </button>
              </div>
              
              <AnimatePresence mode="wait">
                {addrStep ? (
                  <motion.div 
                    key="form"
                    initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                  >
                    {[
                      { key: "name", label: "Full Name", col: 2 },
                      { key: "phone", label: "Phone", col: 1 },
                      { key: "pincode", label: "Pincode", col: 1 },
                      { key: "address", label: "Address (House, Street)", col: 2 },
                      { key: "city", label: "City", col: 1 },
                      { key: "state", label: "State", col: 1 },
                    ].map((f) => (
                      <input
                        key={f.key}
                        placeholder={f.label}
                        value={address[f.key]}
                        onChange={(e) => setAddress(p => ({ ...p, [f.key]: e.target.value }))}
                        className={`${f.col === 2 ? "sm:col-span-2" : ""} px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-[var(--color-brand-orange)] focus:bg-white/10 transition-all font-medium text-white placeholder-gray-500`}
                      />
                    ))}
                    <button
                      onClick={handleSaveAddress}
                      className="sm:col-span-2 py-4 rounded-xl text-white font-black text-sm transition-all hover:scale-[1.01] shadow-[0_0_20px_rgba(255,107,53,0.3)] mt-2"
                      style={{ background: "linear-gradient(135deg, #ff6b35, #f7455d)" }}
                    >
                      Save Address
                    </button>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="address"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className={`flex items-start gap-4 p-5 rounded-2xl border relative overflow-hidden ${savedAddress ? "border-[var(--color-brand-orange)]/40 bg-[var(--color-brand-orange)]/5" : "border-white/10 bg-white/5"}`}
                  >
                     <div className="absolute top-0 right-0 w-24 h-24 bg-[var(--color-brand-orange)]/10 blur-[30px] rounded-full pointer-events-none" />
                    <div className="w-5 h-5 rounded-full border-2 border-[var(--color-brand-orange)] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <div className={`w-2.5 h-2.5 rounded-full ${savedAddress ? "bg-[var(--color-brand-orange)]" : "bg-gray-500"}`} />
                    </div>
                    <div>
                      {savedAddress ? (
                        <>
                          <div className="flex items-center gap-3 mb-1">
                            <p className="font-black text-white text-base tracking-wide">{savedAddress.name}</p>
                            <span className="text-[10px] bg-[var(--color-brand-orange)] text-white font-black px-2 py-0.5 rounded-full uppercase tracking-widest">Saved</span>
                          </div>
                          <p className="text-sm text-gray-400 mt-1 font-medium leading-relaxed">{savedAddress.address}<br/>{savedAddress.city}, {savedAddress.state} - {savedAddress.pincode}</p>
                          <p className="text-xs text-gray-500 mt-3 font-bold flex items-center gap-2"><FiSmartphone/> {savedAddress.phone}</p>
                        </>
                      ) : (
                        <div>
                          <p className="font-bold text-gray-400 text-sm">No address added yet.</p>
                          <button onClick={() => setAddrStep(true)} className="text-[var(--color-brand-orange)] text-sm font-bold mt-2 hover:text-white transition-colors">+ Add delivery address</button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Payment methods */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-dark rounded-3xl p-6 sm:p-8 border border-white/5">
              <h2 className="font-black text-white text-xl flex items-center gap-3 mb-6">
                 <span className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center"><FiCreditCard className="text-indigo-400" size={16}/></span> 
                Payment Method
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                {PAYMENT_METHODS.map((m) => {
                  const isActive = method === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setMethod(m.id)}
                      className={`flex items-center gap-4 p-4 rounded-2xl border transition-all text-left relative overflow-hidden group ${
                        isActive 
                        ? `border-white/20 bg-white/10 shadow-[0_5px_20px_rgba(0,0,0,0.3)]` 
                        : "border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/10"
                      }`}
                    >
                      {isActive && <div className={`absolute inset-0 bg-gradient-to-br ${m.activeColor} opacity-10 pointer-events-none`} />}
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white shrink-0 shadow-inner"
                        style={{ background: isActive ? `linear-gradient(135deg, ${m.color}, ${m.color}cc)` : `${m.color}22`, color: isActive ? '#fff' : m.color }}>{m.icon}</div>
                      <span className="font-bold text-white text-sm">{m.label}</span>
                      {isActive && <FiCheckCircle className="ml-auto text-white drop-shadow-md" size={18} />}
                    </button>
                  );
                })}
              </div>

              {/* UPI sub-options */}
              <AnimatePresence mode="wait">
                {method === "upi" && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                      {PAYMENT_METHODS[0].sub.map((s) => (
                        <button
                          key={s.id}
                          onClick={() => setSubMethod(s.id)}
                          className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${
                            subMethod === s.id ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-400" : "border-white/5 bg-white/5 text-gray-400 hover:bg-white/10"
                          }`}
                        >
                          {s.id === 'gpay' ? <SiGooglepay size={24}/> : s.id === 'phonepe' ? <SiPhonepe size={24}/> : s.id === 'paytm' ? <SiPaytm size={24}/> : <span className="font-black">@</span>}
                          <span className="text-[10px] font-black tracking-widest uppercase">{s.label}</span>
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 font-medium">💡 Razorpay will handle UPI payment securely. Your preferred UPI app will open automatically.</p>
                  </motion.div>
                )}

                {/* Card form - informational */}
                {method === "card" && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="p-5 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl text-sm text-indigo-300 font-bold leading-relaxed flex items-center gap-3">
                    <FiCreditCard size={20} className="shrink-0" />
                    <span>Card details will be securely entered in the Razorpay payment popup. We never store your card information.</span>
                  </motion.div>
                )}

                {method === "netbanking" && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="p-5 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-sm text-amber-300 font-bold leading-relaxed flex items-center gap-3">
                    <FiDollarSign size={20} className="shrink-0" />
                    <span>You'll be redirected to your bank's secure portal via Razorpay to complete the payment.</span>
                  </motion.div>
                )}

                {method === "cod" && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="p-5 bg-purple-500/10 border border-purple-500/30 rounded-2xl text-sm text-purple-300 font-bold leading-relaxed flex items-center gap-3">
                    <span className="text-2xl">💵</span> Pay ₹{displayTotal.toLocaleString()} in cash at the time of delivery. Available for orders up to ₹10,000.
                  </motion.div>
                )}

                {method === "bnpl" && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="p-5 bg-pink-500/10 border border-pink-500/30 rounded-2xl text-sm text-pink-300 font-bold leading-relaxed flex items-center gap-3">
                    <span className="text-2xl">🛍️</span> Pay later in 30 days with no interest via partner networks. Processed through Razorpay.
                  </motion.div>
                )}

                {method === "emi" && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="grid grid-cols-3 gap-3">
                    {[3, 6, 9].map((m) => (
                      <button key={m} className="p-4 bg-white/5 border border-white/10 rounded-xl text-center hover:bg-white/10 hover:border-orange-500/50 transition-all group">
                        <div className="font-black text-white text-base mb-1">{m} Months</div>
                        <div className="text-[10px] text-green-400 font-bold uppercase tracking-widest mb-2">0% Interest</div>
                        <div className="text-xs text-gray-400 font-medium bg-black/30 rounded-lg py-1">₹{Math.round(displayTotal / m)}/mo</div>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Security note */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="flex items-center gap-4 p-5 glass border border-green-500/30 rounded-2xl bg-green-500/5">
              <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center shrink-0">
                <FiLock className="text-green-400" size={18} />
              </div>
              <p className="text-xs text-green-400/80 font-bold leading-relaxed">
                Your payment is secured with 256-bit SSL encryption via Razorpay (PCI-DSS Level 1 certified). We never store your payment details on our servers.
              </p>
            </motion.div>
          </div>

          {/* Order summary sidebar */}
          <div className="lg:col-span-5 xl:col-span-4 space-y-6">
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-dark rounded-3xl p-6 sm:p-8 border border-white/5 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-brand-orange)]/5 blur-[40px] rounded-full pointer-events-none" />
              <h3 className="font-black text-white mb-6 text-xl">Order Summary</h3>
              <div className="space-y-4 max-h-[300px] overflow-y-auto mb-6 pr-2 custom-scrollbar">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 bg-white/5 p-3 rounded-2xl border border-white/5">
                    <img
                      src={item.images?.[0] || "https://via.placeholder.com/60"}
                      alt={item.title}
                      className="w-14 h-14 rounded-xl object-cover glass shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white truncate mb-1">{item.title}</p>
                      <p className="text-xs text-gray-400 font-medium">Qty: <strong className="text-white">{item.qty}</strong></p>
                    </div>
                    <p className="text-sm font-black text-white whitespace-nowrap bg-black/30 px-2 py-1 rounded-lg">₹{(item.price * item.qty).toLocaleString()}</p>
                  </div>
                ))}
              </div>
              
              <div className="space-y-3 text-sm border-t border-white/10 pt-5 mt-2">
                <div className="flex justify-between text-gray-400 font-medium">
                  <span>Subtotal</span>
                  <span className="font-bold text-white">₹{cartTotal.toLocaleString()}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-400 font-medium">
                    <span>Points Discount</span>
                    <span>- ₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-400 font-medium">
                  <span>Delivery</span>
                  <span className={delivery === 0 ? "text-green-400 font-black tracking-wide" : "font-bold text-white"}>
                    {delivery === 0 ? "FREE" : `₹${delivery}`}
                  </span>
                </div>
                <div className="flex justify-between items-end font-black text-white pt-4 mt-2 border-t border-white/5 relative z-10">
                  <span className="text-base uppercase tracking-widest text-gray-400">Total</span>
                  <span className="text-3xl drop-shadow-md">₹{displayTotal.toLocaleString()}</span>
                </div>
              </div>
            </motion.div>

            <motion.button
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              onClick={handlePay}
              disabled={paymentLoading}
              className={`w-full py-5 rounded-2xl text-white font-black text-lg flex items-center justify-center gap-3 transition-all shadow-[0_0_30px_rgba(255,107,53,0.3)] relative overflow-hidden group ${paymentLoading ? "opacity-70 cursor-not-allowed" : "hover:scale-[1.02]"}`}
              style={{ background: "linear-gradient(135deg, #ff6b35, #f7455d)" }}
            >
               <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 pointer-events-none" />
              {paymentLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <FiLock size={18} className="group-hover:-translate-y-0.5 transition-transform" /> 
                  {method === "cod" ? "Place Order (COD)" : `Pay ₹${displayTotal.toLocaleString()}`}
                </>
              )}
            </motion.button>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
              <Link
                to="/cart"
                className="w-full py-4 rounded-2xl border border-white/10 text-gray-400 font-bold text-sm flex items-center justify-center gap-2 hover:bg-white/5 hover:text-white transition-all glass"
              >
                <FiArrowLeft size={16} /> Back to Cart
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
