import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiPackage, FiMapPin, FiSettings, FiHeart, FiLogOut, FiChevronRight, FiCamera, FiTrash2, FiEdit2, FiPlus, FiX, FiMessageSquare, FiSend } from 'react-icons/fi';
import { useShop } from '../../context/ShopContext';
import api, { getImageUrl } from '../../utils/api';

export default function Account() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logoutUser } = useShop();

  if (!user) return <Navigate to="/login" replace />;

  const handleLogout = () => { logoutUser(); navigate('/login'); };
  const currentPath = location.pathname.split('/').pop() || 'profile';

  const menuItems = [
    { id: 'profile', icon: <FiUser />, label: 'My Profile', path: '/account' },
    { id: 'orders', icon: <FiPackage />, label: 'My Orders', path: '/account/orders' },
    { id: 'messages', icon: <FiMessageSquare />, label: 'My Messages', path: '/account/messages' },
    { id: 'wishlist', icon: <FiHeart />, label: 'Wishlist', path: '/wishlist' },
    { id: 'addresses', icon: <FiMapPin />, label: 'Addresses', path: '/account/addresses' },
    { id: 'settings', icon: <FiSettings />, label: 'Settings', path: '/account/settings' },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-surface-darker)] text-white py-8 sm:py-12 px-4 sm:px-8 pb-24 lg:pb-12">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 content-center text-center sm:text-left sm:flex justify-between items-end gap-6">
          <div>
            <h1 className="text-4xl lg:text-5xl font-black text-white tracking-tight drop-shadow-sm mb-2">My Account</h1>
            <p className="text-gray-400 font-bold tracking-wider uppercase text-sm">Manage your premium experience</p>
          </div>
          <button onClick={handleLogout} className="mt-6 sm:mt-0 flex items-center justify-center sm:justify-start gap-2 text-red-400 hover:text-red-300 transition-colors font-bold text-sm bg-red-500/10 hover:bg-red-500/20 px-4 py-2 rounded-xl mx-auto sm:mx-0">
            <FiLogOut /> Sign Out
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          {/* Desktop Sidebar — hidden on mobile */}
          <div className="hidden lg:block lg:w-80 shrink-0 space-y-2">
            {menuItems.map((item) => {
              const isActive = currentPath === item.id || (currentPath === 'account' && item.id === 'profile');
              return (
                <Link key={item.id} to={item.path}
                  className={`flex items-center justify-between p-4 rounded-2xl transition-all group ${isActive ? "bg-white/10 border border-white/20 shadow-[0_5px_20px_rgba(0,0,0,0.2)]" : "border border-transparent hover:bg-white/5"}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${isActive ? "bg-[var(--color-brand-orange)]/20 text-[var(--color-brand-orange)]" : "bg-white/5 text-gray-400 group-hover:text-white"}`}>{item.icon}</div>
                    <span className={`font-bold ${isActive ? "text-white" : "text-gray-400 group-hover:text-white"}`}>{item.label}</span>
                  </div>
                  {isActive && <FiChevronRight className="text-[var(--color-brand-orange)]" />}
                </Link>
              );
            })}
          </div>

          <div className="flex-1 glass-dark rounded-[2rem] p-6 sm:p-10 border border-white/5 shadow-2xl relative overflow-hidden min-h-[500px]">
            <div className="absolute top-[-20%] right-[-10%] w-96 h-96 bg-[var(--color-brand-orange)]/5 blur-[80px] rounded-full pointer-events-none" />
            <AnimatePresence mode="wait">
              <Routes location={location} key={location.pathname}>
                <Route path="/" element={<ProfileView />} />
                <Route path="/orders" element={<OrdersView />} />
                <Route path="/messages" element={<MessagesView />} />
                <Route path="/addresses" element={<AddressesView />} />
                <Route path="/settings" element={<SettingsView />} />
              </Routes>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Tab Bar — Instagram style, only on mobile */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 glass border-t border-white/10 shadow-[0_-4px_30px_rgba(0,0,0,0.5)]">
        <div className="flex items-center justify-around px-2 py-2">
          {menuItems.map((item) => {
            const isActive = currentPath === item.id || (currentPath === 'account' && item.id === 'profile');
            return (
              <Link
                key={item.id}
                to={item.path}
                className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all min-w-[56px] ${
                  isActive 
                    ? 'text-[var(--color-brand-orange)]' 
                    : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                <span className={`text-xl transition-transform ${isActive ? 'scale-110' : ''}`}>{item.icon}</span>
                <span className={`text-[10px] font-bold truncate ${isActive ? 'text-[var(--color-brand-orange)]' : 'text-gray-500'}`}>{item.label.replace('My ', '')}</span>
                {isActive && <div className="w-1 h-1 rounded-full bg-[var(--color-brand-orange)] mt-0.5" />}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── PROFILE VIEW with Profile Picture Upload ──────────────────────
function ProfileView() {
  const { user, updateUserProfile } = useShop();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [recentOutflows, setRecentOutflows] = useState([]);
  const [profilePic, setProfilePic] = useState(() => localStorage.getItem('profilePic') || '');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user && !isEditing) {
      setFormData({ name: user.name || '', email: user.email || '', phone: user.phone || '' });
    }
    const fetchRecent = async () => {
      try { const { data } = await api.get('/orders/myorders'); setRecentOutflows(data.slice(0, 3)); } catch (e) { console.error(e); }
    };
    fetchRecent();
  }, [user, isEditing]);

  const handleSave = async () => {
    setSaving(true);
    try { await updateUserProfile(formData); setIsEditing(false); } catch (e) { alert("Failed to save profile"); } finally { setSaving(false); }
  };

  const handlePicChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setProfilePic(reader.result);
      localStorage.setItem('profilePic', reader.result);
    };
    reader.readAsDataURL(file);
  };

  const removePic = () => {
    setProfilePic('');
    localStorage.removeItem('profilePic');
  };

  const initials = (user?.name || 'U').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="h-full flex flex-col">
      <h2 className="text-2xl font-black text-white mb-6 border-b border-white/10 pb-4">Personal Information</h2>
      
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-8">
        {/* Profile Picture with Upload */}
        <div className="relative group">
          <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[var(--color-brand-orange)]/50 shadow-lg shrink-0">
            {profilePic ? (
              <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[var(--color-brand-orange)] to-pink-500 flex items-center justify-center text-white font-black text-2xl">
                {initials}
              </div>
            )}
          </div>
          {/* Camera overlay */}
          <div className="absolute inset-0 rounded-full bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <FiCamera className="text-white" size={20} />
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handlePicChange} className="hidden" />
          {/* Remove button */}
          {profilePic && (
            <button onClick={removePic} className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center text-xs hover:bg-red-400 transition-colors shadow-lg">
              <FiX size={12} />
            </button>
          )}
        </div>

        <div className="w-full">
          {isEditing ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <input className="bg-white/5 border border-white/10 p-2 text-sm text-white rounded-lg focus:outline-none focus:border-[var(--color-brand-orange)]" type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Full Name" />
               <input className="bg-white/5 border border-white/10 p-2 text-sm text-white rounded-lg focus:outline-none focus:border-[var(--color-brand-orange)]" type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="Email Address" />
               <input className="bg-white/5 border border-white/10 p-2 text-sm text-white rounded-lg focus:outline-none focus:border-[var(--color-brand-orange)]" type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="Phone Number" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-center sm:text-left">
              <div><p className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-1">Full Name</p><p className="font-black text-white text-lg">{user?.name || 'User Profile'}</p></div>
              <div><p className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-1">Email Address</p><p className="font-black text-white text-lg">{user?.email || 'N/A'}</p></div>
              <div><p className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-1">Phone Number</p><p className="font-black text-white text-lg">{user?.phone || 'N/A'}</p></div>
              <div><p className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-1">Member Since</p><p className="font-black text-white text-lg">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'Recently Joined'}</p></div>
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-4 mb-10 self-center sm:self-start">
        {isEditing ? (
           <>
             <button onClick={handleSave} disabled={saving} className="px-6 py-2 rounded-xl bg-[var(--color-brand-orange)] hover:opacity-80 transition-opacity font-bold text-sm text-white">{saving ? "Saving..." : "Save Profile"}</button>
             <button onClick={() => setIsEditing(false)} className="px-6 py-2 rounded-xl border border-white/20 hover:bg-white/10 transition-colors font-bold text-sm text-white">Cancel</button>
           </>
        ) : (
           <button onClick={() => setIsEditing(true)} className="px-6 py-2 rounded-xl border border-white/20 hover:bg-white/10 transition-colors font-bold text-sm text-white glass">Edit Profile</button>
        )}
      </div>

      <h2 className="text-xl font-black text-white mb-4 border-b border-white/10 pb-4">Recent Transactions</h2>
      <div className="space-y-4 flex-1">
        {recentOutflows.length === 0 ? (
          <p className="text-gray-400">No recent transactions found.</p>
        ) : recentOutflows.map(tx => (
          <div key={tx._id} className="glass p-4 rounded-xl flex items-center gap-4 hover:bg-white/5 transition-colors border border-transparent hover:border-white/10">
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-white truncate text-sm sm:text-base">Order #{tx._id.substring(0,8).toUpperCase()}</h3>
              <p className="text-xs text-gray-400 mt-1">{new Date(tx.createdAt).toLocaleDateString()} • {tx.orderItems?.length} items</p>
            </div>
            <div className="text-right shrink-0">
              <p className="font-black text-white text-sm sm:text-base">₹{(tx.totalAmount || 0).toLocaleString()}</p>
              <p className={`text-[10px] font-bold py-0.5 px-2 rounded-md mt-1 inline-block ${tx.status === 'delivered' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}`}>{tx.status}</p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// ─── ORDERS VIEW ──────────────────────
function OrdersView() {
  const { cancelOrder, sendSellerMessage } = useShop();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  // Contact Seller Modal State
  const [contactModal, setContactModal] = useState(null); // { orderId, productId, productName }
  const [messageText, setMessageText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messageSent, setMessageSent] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      try { const { data } = await api.get('/orders/myorders'); setOrders(data); } catch (e) { console.error("Failed to fetch orders", e); } finally { setLoading(false); }
    };
    fetchOrders();
  }, []);

  const handleCancel = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order? This action cannot be undone.')) return;
    setCancellingId(orderId);
    try {
      const updated = await cancelOrder(orderId);
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: updated.status } : o));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel order.');
    } finally {
      setCancellingId(null);
    }
  };

  const openContactModal = (order) => {
    // Filter items that have a product ID linked
    const itemsWithProduct = (order.orderItems || []).filter(item => item.product);
    
    if (itemsWithProduct.length === 0) {
      alert('Unable to contact seller for this order. Please place a new order to use this feature.');
      return;
    }

    const firstItem = itemsWithProduct[0];
    setContactModal({
      orderId: order._id,
      items: itemsWithProduct,
      selectedProductId: itemsWithProduct.length === 1 ? (firstItem.product?._id || firstItem.product || '') : '',
    });
    setMessageText("");
    setMessageSent(false);
  };

  const handleSendMessage = async () => {
    if (!messageText.trim() || !contactModal?.selectedProductId) return;
    setIsSending(true);
    try {
      await sendSellerMessage(contactModal.selectedProductId, messageText);
      setMessageSent(true);
      setTimeout(() => setContactModal(null), 2500);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send message.');
    } finally {
      setIsSending(false);
    }
  };

  const getStatusStyle = (status) => {
    switch(status) {
      case 'delivered': return 'bg-green-500/20 text-green-400';
      case 'shipped': return 'bg-blue-500/20 text-blue-400';
      case 'paid': return 'bg-emerald-500/20 text-emerald-400';
      case 'cancelled': return 'bg-red-500/20 text-red-400';
      default: return 'bg-yellow-500/20 text-yellow-400';
    }
  };

  if (loading) return <div className="text-gray-400 animate-pulse p-4">Loading your orders...</div>;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
      <h2 className="text-2xl font-black text-white mb-8 border-b border-white/10 pb-4">Recent Orders</h2>
      <div className="space-y-4">
        {orders.length === 0 ? (
          <p className="text-gray-400">You have no recent orders.</p>
        ) : orders.map((order) => (
          <div key={order._id} className="glass border border-white/5 rounded-2xl overflow-hidden hover:border-white/10 transition-colors">
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="font-black text-white text-lg">#{order._id.substring(0,8).toUpperCase()}</span>
                  <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${getStatusStyle(order.status)}`}>{order.status}</span>
                </div>
                <p className="text-sm text-gray-400">Placed on {new Date(order.createdAt).toLocaleDateString()} • {order.orderItems?.length} items</p>
              </div>
              <div className="flex flex-col items-end gap-3 w-full sm:w-auto mt-4 sm:mt-0 pt-4 sm:pt-0 border-t border-white/5 sm:border-t-0">
                 <p className="font-black text-white text-xl">₹{(order.totalAmount || 0).toLocaleString()}</p>
                 <div className="flex items-center gap-2 flex-wrap justify-end">
                   {/* View Details */}
                   <button onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)} className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-xs font-bold text-white">
                     {expandedOrder === order._id ? "Close" : "View Details"}
                   </button>

                   {/* Cancel Order — only for pending/paid */}
                   {['pending', 'paid'].includes(order.status) && (
                     <button 
                       onClick={() => handleCancel(order._id)} 
                       disabled={cancellingId === order._id}
                       className="px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 transition-colors text-xs font-bold text-red-400 disabled:opacity-50"
                     >
                       {cancellingId === order._id ? 'Cancelling...' : 'Cancel Order'}
                     </button>
                   )}

                   {/* Contact Seller — only before delivery, not cancelled */}
                   {!['delivered', 'cancelled'].includes(order.status) && (
                     <button 
                       onClick={() => openContactModal(order)} 
                       className="px-4 py-2 rounded-lg bg-[var(--color-brand-orange)]/10 border border-[var(--color-brand-orange)]/30 hover:bg-[var(--color-brand-orange)]/20 transition-colors text-xs font-bold text-[var(--color-brand-orange)]"
                     >
                       Contact Seller
                     </button>
                   )}
                 </div>
              </div>
            </div>
            <AnimatePresence>
              {expandedOrder === order._id && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="bg-black/20 border-t border-white/5 px-6 py-4">
                  <div className="space-y-3">
                    {order.orderItems?.map(item => (
                      <div key={item._id || item.product} className="flex justify-between items-center text-sm">
                        <span className="text-gray-300 font-medium">{item.qty}x {item.name}</span>
                        <span className="text-gray-400 font-bold">₹{(item.qty * item.price).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                  {order.shippingAddress && (
                    <div className="mt-4 pt-3 border-t border-white/5 text-xs text-gray-500 font-medium">
                       Shipping to: {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.postalCode}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      {/* Contact Seller Modal */}
      <AnimatePresence>
        {contactModal && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            onClick={() => setContactModal(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="glass border border-white/10 p-6 md:p-8 rounded-3xl w-full max-w-md relative overflow-hidden"
            >
              <button onClick={() => setContactModal(null)} className="absolute top-4 right-4 text-gray-400 hover:text-white z-10 transition-colors">
                <FiX size={24} />
              </button>
              
              <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-brand-orange)]/10 blur-[50px] rounded-full pointer-events-none" />
              <h2 className="text-2xl font-black text-white mb-2 tracking-tight">Contact Seller</h2>
              <p className="text-gray-400 text-sm mb-6 font-medium">Message the seller about your order.</p>
              
              {messageSent ? (
                <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-4 rounded-xl flex items-center gap-3">
                  <span className="text-xl">✓</span>
                  <p className="font-bold">Message sent successfully!</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4 relative z-10">
                  {contactModal.items.length > 1 && (
                    <div>
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 block">Select Product</label>
                      <select 
                        value={contactModal.selectedProductId} 
                        onChange={(e) => setContactModal(prev => ({ ...prev, selectedProductId: e.target.value }))}
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-[var(--color-brand-orange)]"
                      >
                        <option value="" disabled className="text-black">Choose a product</option>
                        {contactModal.items.map(item => (
                          <option key={item._id} value={item.product?._id || item.product} className="text-black">{item.name}</option>
                        ))}
                      </select>
                    </div>
                  )}
                  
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
                    disabled={isSending || !messageText.trim() || !contactModal.selectedProductId}
                    className="w-full py-4 rounded-xl bg-[var(--color-brand-orange)] hover:bg-orange-500 text-white font-black transition-colors disabled:opacity-50"
                  >
                    {isSending ? 'Sending...' : 'Send Message'}
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── ADDRESSES VIEW with Full CRUD ──────────────────────
const emptyAddress = { label: '', name: '', street: '', city: '', state: '', postalCode: '', phone: '', isDefault: false };

function AddressesView() {
  const [addresses, setAddresses] = useState(() => {
    const saved = localStorage.getItem('userAddresses');
    return saved ? JSON.parse(saved) : [];
  });
  const [editingIdx, setEditingIdx] = useState(null); // null = not editing, -1 = adding new
  const [formData, setFormData] = useState({ ...emptyAddress });

  const save = (list) => { setAddresses(list); localStorage.setItem('userAddresses', JSON.stringify(list)); };

  const startAdd = () => { setFormData({ ...emptyAddress }); setEditingIdx(-1); };
  const startEdit = (idx) => { setFormData({ ...addresses[idx] }); setEditingIdx(idx); };
  const cancel = () => { setEditingIdx(null); };

  const handleSave = () => {
    if (!formData.name || !formData.street || !formData.city) return alert('Please fill Name, Street & City.');
    let updated;
    if (editingIdx === -1) {
      updated = [...addresses, { ...formData, id: Date.now() }];
    } else {
      updated = addresses.map((a, i) => i === editingIdx ? { ...formData, id: a.id } : a);
    }
    if (formData.isDefault) { updated = updated.map((a, i) => ({ ...a, isDefault: (editingIdx === -1 ? i === updated.length - 1 : i === editingIdx) })); }
    save(updated);
    setEditingIdx(null);
  };

  const handleRemove = (idx) => {
    if (!confirm('Remove this address?')) return;
    const updated = addresses.filter((_, i) => i !== idx);
    save(updated);
  };

  const setDefault = (idx) => {
    const updated = addresses.map((a, i) => ({ ...a, isDefault: i === idx }));
    save(updated);
  };

  const Field = ({ label, name, value, type = 'text' }) => (
    <div>
      <label className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-1 block">{label}</label>
      <input type={type} value={value} onChange={e => setFormData(p => ({ ...p, [name]: e.target.value }))} placeholder={label}
        className="w-full bg-white/5 border border-white/10 p-2.5 text-sm text-white rounded-lg focus:outline-none focus:border-[var(--color-brand-orange)] transition-colors" />
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
      <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-4">
        <h2 className="text-2xl font-black text-white">Saved Addresses</h2>
        <button onClick={startAdd} className="text-[var(--color-brand-orange)] hover:text-white font-bold text-sm transition-colors flex items-center gap-1"><FiPlus /> Add New</button>
      </div>

      {/* Add / Edit Form */}
      <AnimatePresence>
        {editingIdx !== null && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="mb-6 glass border border-[var(--color-brand-orange)]/30 rounded-2xl p-6 space-y-4 overflow-hidden"
          >
            <h3 className="font-black text-white text-lg">{editingIdx === -1 ? 'Add New Address' : 'Edit Address'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Label (Home, Office...)" name="label" value={formData.label} />
              <Field label="Full Name" name="name" value={formData.name} />
              <div className="sm:col-span-2"><Field label="Street Address" name="street" value={formData.street} /></div>
              <Field label="City" name="city" value={formData.city} />
              <Field label="State" name="state" value={formData.state} />
              <Field label="Postal Code" name="postalCode" value={formData.postalCode} />
              <Field label="Phone" name="phone" value={formData.phone} type="tel" />
            </div>
            <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
              <input type="checkbox" checked={formData.isDefault} onChange={e => setFormData(p => ({ ...p, isDefault: e.target.checked }))} className="accent-[var(--color-brand-orange)]" />
              Set as default address
            </label>
            <div className="flex gap-3 pt-2">
              <button onClick={handleSave} className="px-6 py-2 rounded-xl bg-[var(--color-brand-orange)] hover:opacity-80 transition-opacity font-bold text-sm text-white">
                {editingIdx === -1 ? 'Add Address' : 'Save Changes'}
              </button>
              <button onClick={cancel} className="px-6 py-2 rounded-xl border border-white/20 hover:bg-white/10 transition-colors font-bold text-sm text-white">Cancel</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Address Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {addresses.length === 0 && editingIdx === null && (
          <div className="md:col-span-2 text-center py-12">
            <FiMapPin className="mx-auto text-gray-600 mb-4" size={40} />
            <p className="text-gray-400 font-medium">No saved addresses yet.</p>
            <button onClick={startAdd} className="mt-4 text-[var(--color-brand-orange)] font-bold text-sm hover:text-white transition-colors">+ Add your first address</button>
          </div>
        )}
        {addresses.map((addr, idx) => (
          <div key={addr.id || idx} className={`glass border rounded-2xl p-6 relative overflow-hidden transition-colors ${addr.isDefault ? 'border-[var(--color-brand-orange)]/40 bg-[var(--color-brand-orange)]/5' : 'border-white/10 hover:border-white/20'}`}>
            {addr.isDefault && (
              <div className="absolute top-4 right-4 text-[10px] bg-[var(--color-brand-orange)] text-white font-black px-2 py-1 rounded-md uppercase tracking-widest">Default</div>
            )}
            <p className="font-black text-white text-lg mb-2">{addr.label || 'Address'}</p>
            <p className="text-gray-400 text-sm leading-relaxed font-medium">
              {addr.name}<br/>{addr.street}<br/>{addr.city}{addr.state ? `, ${addr.state}` : ''} {addr.postalCode}<br/>{addr.phone}
            </p>
            <div className="flex gap-4 mt-6">
              <button onClick={() => startEdit(idx)} className="text-sm font-bold text-gray-400 hover:text-white transition-colors flex items-center gap-1"><FiEdit2 size={12}/> Edit</button>
              <button onClick={() => handleRemove(idx)} className="text-sm font-bold text-red-500 hover:text-red-400 transition-colors flex items-center gap-1"><FiTrash2 size={12}/> Remove</button>
              {!addr.isDefault && (
                <button onClick={() => setDefault(idx)} className="text-sm font-bold text-[var(--color-brand-orange)] hover:text-white transition-colors">Set Default</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// ─── SETTINGS VIEW ──────────────────────
function SettingsView() {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
      <h2 className="text-2xl font-black text-white mb-8 border-b border-white/10 pb-4">Account Settings</h2>
      <div className="space-y-8">
        <div>
          <h3 className="text-lg font-bold text-white mb-4">Notifications</h3>
          <div className="space-y-4">
            {['Order Updates', 'Promotions & Offers', 'Restock Alerts'].map(opt => (
              <label key={opt} className="flex items-center justify-between p-4 glass rounded-xl border border-white/5 cursor-pointer hover:bg-white/5 transition-colors">
                <span className="font-medium text-gray-300">{opt}</span>
                <input type="checkbox" defaultChecked className="w-5 h-5 accent-[var(--color-brand-orange)]" />
              </label>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-lg font-bold text-red-400 mb-4">Danger Zone</h3>
          <button className="px-6 py-4 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors font-bold text-sm w-full sm:w-auto">
            Delete Account
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── MESSAGES VIEW ──────────────────────
function MessagesView() {
  const { fetchBuyerMessages, markMessageRead, replyToMessage } = useShop();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [isReplying, setIsReplying] = useState(false);

  useEffect(() => {
    loadMessages();
  }, []);

  useEffect(() => {
    if (messages.length > 0 && !selectedChatId) {
      setSelectedChatId(messages[0]._id);
    }
  }, [messages, selectedChatId]);

  const loadMessages = async () => {
    setLoading(true);
    try {
      const data = await fetchBuyerMessages();
      setMessages(data || []);
    } catch(err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectChat = async (chat) => {
    setSelectedChatId(chat._id);
    setReplyText('');
    if (chat.buyerHasUnread) {
      try {
        await markMessageRead(chat._id);
        setMessages(prev => prev.map(msg => 
          msg._id === chat._id ? { ...msg, buyerHasUnread: false } : msg
        ));
      } catch (error) {
        console.error('Failed to mark message as read.', error);
      }
    }
  };

  const handleSendReply = async (e) => {
    e?.preventDefault();
    if (!replyText || replyText.trim() === '' || !selectedChatId) return;

    setIsReplying(true);
    try {
      const updatedMsg = await replyToMessage(selectedChatId, replyText);
      setMessages(prev => prev.map(msg => msg._id === selectedChatId ? updatedMsg : msg));
      setReplyText('');
    } catch (error) {
      alert('Failed to send reply.');
    } finally {
      setIsReplying(false);
    }
  };

  const activeChat = messages.find(m => m._id === selectedChatId);

  if (loading) {
    return (
      <div className="w-full min-h-[400px] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[var(--color-brand-orange)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="h-[600px] flex flex-col">
      <h2 className="text-2xl font-black text-white mb-2 flex items-center gap-3 shrink-0">
        <FiMessageSquare className="text-[var(--color-brand-orange)]" /> Support & Seller Chat
      </h2>
      <p className="text-gray-400 text-sm mb-6 border-b border-white/10 pb-4 shrink-0">View your conversations with sellers regarding your products.</p>

      {messages.length === 0 ? (
        <div className="text-center py-20 px-4 flex-1">
          <FiMessageSquare className="text-6xl text-white/10 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No Conversations Yet</h3>
          <p className="text-gray-500 max-w-sm mx-auto">You can contact sellers from the "My Orders" tab if you need assistance with a product you've purchased.</p>
        </div>
      ) : (
        <div className="glass bg-[#151515] border border-white/10 rounded-3xl overflow-hidden flex flex-1 shadow-2xl relative min-h-0">
            {/* LEFT PANE: Chat List */}
            <div className={`w-full md:w-1/3 border-r border-white/5 flex flex-col bg-black/20 ${selectedChatId ? 'hidden md:flex' : 'flex'}`}>
                <div className="p-4 border-b border-white/5 bg-white/[0.02]">
                    <h3 className="text-white font-bold tracking-wider">Conversations</h3>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {messages.map(chat => {
                        const latestMsg = chat.replies?.length > 0 
                            ? chat.replies[chat.replies.length - 1].message 
                            : chat.message;
                        const isSelected = selectedChatId === chat._id;
                        
                        return (
                            <div 
                                key={chat._id} 
                                onClick={() => handleSelectChat(chat)}
                                className={`p-4 border-b border-white/5 cursor-pointer transition-colors relative flex items-center gap-3 hover:bg-white/[0.04]
                                    ${isSelected ? 'bg-white/[0.08] shadow-[inset_4px_0_0_var(--color-brand-orange)]' : ''}
                                `}
                            >
                                <div className="relative shrink-0">
                                    {chat.product?.images?.[0] ? (
                                        <img src={getImageUrl(chat.product.images[0])} alt="Product" className="w-12 h-12 rounded-xl object-cover bg-black/50 border border-white/10" />
                                    ) : (
                                        <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                                            <FiMessageSquare className="text-gray-500" />
                                        </div>
                                    )}
                                    {chat.buyerHasUnread && (
                                        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[var(--color-brand-orange)] animate-pulse shadow-[0_0_8px_var(--color-brand-orange)] border-2 border-[#151515]"></span>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-center mb-1">
                                        <h4 className="text-white font-bold text-sm truncate">{chat.seller?.name || 'Seller'}</h4>
                                        <span className="text-[10px] text-gray-500 shrink-0">
                                            {new Date(chat.updatedAt || chat.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                                        </span>
                                    </div>
                                    <p className="text-xs text-[var(--color-brand-orange)] uppercase font-bold tracking-wider truncate mb-1">
                                        {chat.product?.name || 'Product'}
                                    </p>
                                    <p className={`text-xs truncate ${chat.buyerHasUnread ? 'text-gray-200 font-bold' : 'text-gray-500'}`}>
                                        {latestMsg}
                                    </p>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* RIGHT PANE: Active Chat */}
            <div className={`w-full md:w-2/3 flex flex-col bg-[#1A1A1A] ${!selectedChatId ? 'hidden md:flex items-center justify-center' : 'flex'}`}>
                {activeChat ? (
                    <>
                        {/* Chat Header */}
                        <div className="p-4 md:p-6 border-b border-white/5 flex items-center gap-4 bg-white/[0.02] shrink-0">
                            <button 
                                className="md:hidden text-gray-400 hover:text-white"
                                onClick={() => setSelectedChatId(null)}
                            >
                                ← Back
                            </button>
                            <div className="shrink-0 hidden sm:block">
                                {activeChat.product?.images?.[0] ? (
                                    <img src={getImageUrl(activeChat.product.images[0])} alt={activeChat.product?.name} className="w-14 h-14 bg-black/50 rounded-xl object-cover border border-white/10 shadow-md" />
                                ) : (
                                    <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center">
                                        <span className="text-[10px] text-gray-500">No Image</span>
                                    </div>
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h2 className="text-white font-bold text-lg truncate flex items-center gap-2">
                                    {activeChat.seller?.name || 'Seller'}
                                </h2>
                                <p className="text-xs text-[var(--color-brand-orange)] font-bold uppercase tracking-wider truncate flex items-center gap-2">
                                    Regarding: {activeChat.product?.name || 'Unknown Product'}
                                </p>
                            </div>
                        </div>

                        {/* Chat Messages Container */}
                        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 custom-scrollbar bg-gradient-to-b from-transparent to-black/20">
                            {/* Original Message */}
                            <div className="flex justify-end">
                                <div className="max-w-[85%] md:max-w-[75%]">
                                    <div className="flex items-center gap-2 mb-1 pr-1 justify-end">
                                        <span className="text-[10px] text-gray-600 font-medium">{new Date(activeChat.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                                        <span className="text-xs font-bold text-gray-400">You</span>
                                    </div>
                                    <div className="relative p-4 text-sm shadow-lg bg-white/10 border border-white/10 text-white rounded-2xl rounded-tr-sm">
                                        <div className="absolute top-0 right-[-6px] w-0 h-0 border-l-[8px] border-l-white/10 border-b-[10px] border-b-transparent border-t-[0px]"></div>
                                        <p className="whitespace-pre-wrap leading-relaxed">{activeChat.message}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Threaded Replies */}
                            {activeChat.replies?.map((reply, idx) => (
                                <div key={idx} className={`flex ${reply.senderRole === 'buyer' ? 'justify-end' : 'justify-start'}`}>
                                    <div className="max-w-[85%] md:max-w-[75%]">
                                        <div className={`flex items-center gap-2 mb-1 px-1 ${reply.senderRole === 'buyer' ? 'justify-end' : 'justify-start'}`}>
                                            {reply.senderRole === 'buyer' && (
                                                <span className="text-[10px] text-gray-600 font-medium">
                                                    {new Date(reply.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                                                </span>
                                            )}
                                            <span className="text-xs font-bold text-gray-400">
                                                {reply.senderRole === 'buyer' ? 'You' : (activeChat.seller?.name || 'Seller')}
                                            </span>
                                            {reply.senderRole === 'seller' && (
                                                <span className="text-[10px] text-gray-600 font-medium">
                                                    {new Date(reply.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                                                </span>
                                            )}
                                        </div>
                                        <div className={`relative p-4 text-sm shadow-lg ${
                                            reply.senderRole === 'buyer' 
                                                ? 'bg-white/10 border border-white/10 text-white rounded-2xl rounded-tr-sm' 
                                                : 'bg-black/40 border border-white/5 text-gray-200 rounded-2xl rounded-tl-sm'
                                        }`}>
                                            {reply.senderRole === 'buyer' && (
                                                <div className="absolute top-0 right-[-6px] w-0 h-0 border-l-[8px] border-l-white/10 border-b-[10px] border-b-transparent border-t-[0px]"></div>
                                            )}
                                            {reply.senderRole === 'seller' && (
                                                <div className="absolute top-0 left-[-6px] w-0 h-0 border-r-[8px] border-r-black/40 border-b-[10px] border-b-transparent border-t-[0px]"></div>
                                            )}
                                            <p className="whitespace-pre-wrap leading-relaxed">{reply.message}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Chat Input */}
                        <div className="p-4 bg-black/40 border-t border-white/5 shrink-0">
                            <form onSubmit={handleSendReply} className="flex gap-3 bg-white/5 border border-white/10 rounded-2xl p-2 items-end transition-colors focus-within:border-white/30 focus-within:bg-white/10">
                                <textarea 
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSendReply(e);
                                        }
                                    }}
                                    placeholder="Type your reply to the seller... (Press Enter to send)"
                                    className="flex-1 bg-transparent resize-none p-3 text-white text-sm focus:outline-none min-h-[48px] max-h-[120px] custom-scrollbar"
                                    rows={1}
                                />
                                <button 
                                    type="submit"
                                    disabled={!replyText.trim() || isReplying}
                                    className="h-12 w-12 flex items-center justify-center shrink-0 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors disabled:opacity-50 disabled:hover:bg-white/10 shadow-md"
                                >
                                    {isReplying ? (
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    ) : (
                                        <FiSend size={18} className="-ml-1" />
                                    )}
                                </button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center text-center p-8">
                        <FiMessageSquare className="text-6xl text-gray-600 mb-6" />
                        <h3 className="text-xl font-bold text-white mb-2">Select a Conversation</h3>
                        <p className="text-gray-400 max-w-sm">Choose a chat from the left sidebar to view messages.</p>
                    </div>
                )}
            </div>
        </div>
      )}
    </motion.div>
  );
}
