import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import api from "../utils/api";

const ShopContext = createContext(null);

// Helper to safely read from localStorage
const loadFromStorage = (key, fallback = []) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch { return fallback; }
};

export function ShopProvider({ children }) {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('userInfo');
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const getSuffix = (u) => u ? u._id : 'guest';

  const [cartItems, setCartItems] = useState(() => loadFromStorage(`ce_cart_${getSuffix(user)}`));
  const [wishlistItems, setWishlistItems] = useState(() => loadFromStorage(`ce_wishlist_${getSuffix(user)}`));
  const [compareItems, setCompareItems] = useState(() => loadFromStorage(`ce_compare_${getSuffix(user)}`));

  // ─── UI STATE ──────────────────────────────────────────
  const [isSearchModalOpen, setSearchModalOpen] = useState(false);

  // ─── DYNAMIC PRODUCTS ──────────────────────────────────
  const [globalProducts, setGlobalProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      setProductsLoading(true);
      try {
        const uniParam = user?.university ? `&university=${user.university}` : '';
        const { data } = await api.get(`/products?limit=200${uniParam}`);
        const BACKEND_URL = "http://localhost:5000";
        const normalizedProducts = (data.products || []).map(p => ({
          ...p,
          id: p._id || p.id,
          title: p.title || p.name,
          // Ensure image URLs properly points to backend if they are local uploads
          images: (p.images || []).map(img => img.startsWith('/uploads') ? `${BACKEND_URL}${img}` : img),
          image: p.images && p.images.length > 0
            ? (p.images[0].startsWith('/uploads') ? `${BACKEND_URL}${p.images[0]}` : p.images[0])
            : "https://via.placeholder.com/400x300?text=No+Image"
        }));
        setGlobalProducts(normalizedProducts);
      } catch (err) {
        console.error("Failed to load products dynamically", err);
      } finally {
        setProductsLoading(false);
      }
    };
    fetchProducts();
  }, [user?.university]);

  // ─── REWARDS TRACKING ──────────────────────────────────
  const [rewardsLog, setRewardsLog] = useState(() => loadFromStorage(`ce_rewards_log_${getSuffix(user)}`));
  const [rewardsStats, setRewardsStats] = useState(() => loadFromStorage(`ce_rewards_stats_${getSuffix(user)}`, {
    totalPointsEarned: 0, totalRewardsClaimed: 0, loginStreak: 0, lastLoginDate: null, joinDate: null,
  }));
  const [pointsToRedeem, setPointsToRedeem] = useState(0);

  // Sync state whenever user changes (login/logout)
  useEffect(() => {
    const suffix = getSuffix(user);
    setCartItems(loadFromStorage(`ce_cart_${suffix}`));
    setWishlistItems(loadFromStorage(`ce_wishlist_${suffix}`));
    setCompareItems(loadFromStorage(`ce_compare_${suffix}`));
    setRewardsLog(loadFromStorage(`ce_rewards_log_${suffix}`));
    setRewardsStats(loadFromStorage(`ce_rewards_stats_${suffix}`, {
      totalPointsEarned: user?.points || 0, totalRewardsClaimed: 0, loginStreak: 0, lastLoginDate: null, joinDate: null,
    }));
    setPointsToRedeem(0);
  }, [user]);

  // Persist to localStorage bound to the specific user on change
  useEffect(() => { localStorage.setItem(`ce_cart_${getSuffix(user)}`, JSON.stringify(cartItems)); }, [cartItems, user]);
  useEffect(() => { localStorage.setItem(`ce_wishlist_${getSuffix(user)}`, JSON.stringify(wishlistItems)); }, [wishlistItems, user]);
  useEffect(() => { localStorage.setItem(`ce_compare_${getSuffix(user)}`, JSON.stringify(compareItems)); }, [compareItems, user]);
  useEffect(() => { localStorage.setItem(`ce_rewards_log_${getSuffix(user)}`, JSON.stringify(rewardsLog)); }, [rewardsLog, user]);
  useEffect(() => { localStorage.setItem(`ce_rewards_stats_${getSuffix(user)}`, JSON.stringify(rewardsStats)); }, [rewardsStats, user]);

  const logRewardsActivity = useCallback(async (type, label, points, icon) => {
    if (!user) return; // Only log rewards for logged in users
    const entry = { id: Date.now(), type, label, points, icon, timestamp: new Date().toISOString() };
    setRewardsLog(prev => [entry, ...prev].slice(0, 50));
    if (points > 0) {
      setRewardsStats(prev => ({ ...prev, totalPointsEarned: prev.totalPointsEarned + points }));
      // Sync points to database natively
      try {
        await api.put('/auth/profile/sync-points', { pointsToAdd: points });
        // Optionally update the local user object reference too so the UI is perfectly in sync
        const updatedUser = { ...user, points: (user.points || 0) + points };
        setUser(updatedUser);
        localStorage.setItem('userInfo', JSON.stringify(updatedUser));
      } catch (e) {
        console.error("Failed to sync points", e);
      }
    }
  }, [user]);

  const trackLoginStreak = useCallback(() => {
    setRewardsStats(prev => {
      const today = new Date().toDateString();
      if (prev.lastLoginDate === today) return prev;
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      const newStreak = prev.lastLoginDate === yesterday ? prev.loginStreak + 1 : 1;
      return { ...prev, loginStreak: newStreak, lastLoginDate: today, joinDate: prev.joinDate || today };
    });
  }, []);

  const [isLoadingAuth, setIsLoadingAuth] = useState(false);
  const [authError, setAuthError] = useState(null);

  const loginUser = async ({ email, password, otp }) => {
    try {
      setIsLoadingAuth(true);
      setAuthError(null);
      const res = await api.post('/auth/login', { email, password, otp });
      setUser(res.data);
      localStorage.setItem('userInfo', JSON.stringify(res.data));
      setRewardsStats(prev => ({ ...prev, totalPointsEarned: res.data.points || prev.totalPointsEarned }));
      setIsLoadingAuth(false);

      // Delay tracking slightly to allow user state to propagate
      setTimeout(() => {
        trackLoginStreak();
        logRewardsActivity('login', 'Logged in successfully', 10, 'login');
      }, 100);
      return res.data;
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Login failed');
      setIsLoadingAuth(false);
      throw err;
    }
  };

  const registerUser = async ({ name, email, phone, password, otp, university }) => {
    try {
      setIsLoadingAuth(true);
      setAuthError(null);
      const res = await api.post('/auth/register', { name, email, phone, password, otp, university });
      setUser(res.data);
      localStorage.setItem('userInfo', JSON.stringify(res.data));
      setRewardsStats(prev => ({ ...prev, totalPointsEarned: res.data.points || prev.totalPointsEarned }));
      setIsLoadingAuth(false);

      setTimeout(() => {
        trackLoginStreak();
        logRewardsActivity('signup', 'Welcome! Account created', 100, 'signup');
        setRewardsStats(prev => ({ ...prev, joinDate: prev.joinDate || new Date().toDateString() }));
      }, 100);
      return res.data;
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Registration failed');
      setIsLoadingAuth(false);
      throw err;
    }
  };

  const googleLogin = async (credential) => {
    try {
      setIsLoadingAuth(true);
      setAuthError(null);
      const res = await api.post('/auth/google', {
        token: credential,
        tokenId: credential,
        idToken: credential,
        credential
      });
      setUser(res.data);
      localStorage.setItem('userInfo', JSON.stringify(res.data));
      setRewardsStats(prev => ({ ...prev, totalPointsEarned: res.data.points || prev.totalPointsEarned }));
      setIsLoadingAuth(false);

      setTimeout(() => {
        trackLoginStreak();
        logRewardsActivity('login', 'Logged in with Google', 10, 'login');
      }, 100);
      return res.data;
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Google Login failed');
      setIsLoadingAuth(false);
      throw err;
    }
  };

  const updateUserProfile = async (userData) => {
    try {
      setIsLoadingAuth(true);
      setAuthError(null);
      const res = await api.put('/auth/profile', userData);
      setUser(res.data);
      localStorage.setItem('userInfo', JSON.stringify(res.data));
      setIsLoadingAuth(false);
      return res.data;
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Profile update failed');
      setIsLoadingAuth(false);
      throw err;
    }
  };

  // ─── VENDOR/SELLER FUNCTIONALITY ────────────────────────

  const upgradeToVendor = async (vendorData) => {
    try {
      setIsLoadingAuth(true);
      setAuthError(null);
      const res = await api.put('/auth/upgrade-to-vendor', vendorData);
      setUser(res.data);
      localStorage.setItem('userInfo', JSON.stringify(res.data));
      setIsLoadingAuth(false);
      return res.data;
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Upgrade to Vendor failed');
      setIsLoadingAuth(false);
      throw err;
    }
  };

  const fetchVendorProducts = async () => {
    try {
      const { data } = await api.get('/products/vendor/my-products');
      const BACKEND_URL = "http://localhost:5000";
      return data.map(p => ({
        ...p,
        id: p._id || p.id,
        title: p.title || p.name,
        images: (p.images || []).map(img => img.startsWith('/uploads') ? `${BACKEND_URL}${img}` : img),
        image: p.images && p.images.length > 0
          ? (p.images[0].startsWith('/uploads') ? `${BACKEND_URL}${p.images[0]}` : p.images[0])
          : "https://via.placeholder.com/400x300?text=No+Image"
      }));
    } catch (err) {
      console.error("Failed to fetch vendor products", err);
      throw err;
    }
  };

  const fetchVendorStats = async () => {
    try {
      const { data } = await api.get('/orders/vendor/stats');
      return data;
    } catch (err) {
      console.error("Failed to fetch vendor stats", err);
      throw err;
    }
  };

  const createVendorProduct = async (productData) => {
    try {
      const { data } = await api.post('/products', productData);
      return data;
    } catch (err) {
      console.error("Failed to create vendor product", err);
      throw err;
    }
  };

  const deleteVendorProduct = async (productId) => {
    try {
      const { data } = await api.delete(`/products/${productId}`);
      return data;
    } catch (err) {
      console.error("Failed to delete vendor product", err);
      throw err;
    }
  };

  const uploadProductImages = async (files) => {
    try {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append('images', files[i]);
      }
      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data.imageUrls;
    } catch (err) {
      console.error("Failed to upload images", err);
      throw err;
    }
  };

  const fetchVendorEarnings = async () => {
    try {
      const { data } = await api.get('/payouts/earnings');
      return data;
    } catch (err) {
      console.error("Failed to fetch vendor earnings", err);
      throw err;
    }
  };

  const requestPayout = async (amount, bankDetails, pin) => {
    try {
      const { data } = await api.post('/payouts/request', { amount, bankDetails, pin });
      return data;
    } catch (err) {
      console.error("Failed to request payout", err);
      throw err;
    }
  };

  const fetchPayoutHistory = async () => {
    try {
      const { data } = await api.get('/payouts/history');
      return data;
    } catch (err) {
      console.error("Failed to fetch payout history", err);
      throw err;
    }
  };

  const setPaymentPin = async (pin, currentPin) => {
    try {
      const { data } = await api.post('/payouts/set-pin', { pin, currentPin });
      return data;
    } catch (err) {
      console.error("Failed to set payment PIN", err);
      throw err;
    }
  };

  const verifyPaymentPin = async (pin) => {
    try {
      const { data } = await api.post('/payouts/verify-pin', { pin });
      return data;
    } catch (err) {
      console.error("Failed to verify payment PIN", err);
      throw err;
    }
  };

  const sendSellerMessage = async (productId, messageText) => {
    try {
      const { data } = await api.post('/messages', { productId, messageText });
      return data;
    } catch (err) {
      console.error("Failed to send message to seller", err);
      throw err;
    }
  };

  const fetchSellerMessages = async () => {
    try {
      const { data } = await api.get('/messages/seller');
      return data;
    } catch (err) {
      console.error("Failed to fetch seller messages", err);
      throw err;
    }
  };

  const markMessageRead = async (messageId) => {
    try {
      const { data } = await api.put(`/messages/${messageId}/read`);
      return data;
    } catch (err) {
      console.error("Failed to mark message as read", err);
      throw err;
    }
  };

  const fetchBuyerMessages = async () => {
    try {
      const { data } = await api.get('/messages/buyer');
      return data;
    } catch (err) {
      console.error("Failed to fetch buyer messages", err);
      throw err;
    }
  };

  const replyToMessage = async (messageId, text) => {
    try {
      const { data } = await api.post(`/messages/${messageId}/reply`, { text });
      return data;
    } catch (err) {
      console.error("Failed to reply to message", err);
      throw err;
    }
  };

  const cancelOrder = async (orderId) => {
    try {
      const { data } = await api.put(`/orders/${orderId}/cancel`);
      return data;
    } catch (err) {
      console.error("Failed to cancel order", err);
      throw err;
    }
  };

  const logoutUser = () => {
    // We clear the user. The useEffect[user] will automatically re-fetch 
    // empty arrays from the 'guest' key for cart/wishlist/compare.
    setUser(null);
    localStorage.removeItem('userInfo');
  };

  // ─── CART ──────────────────────────────────────────────
  const addToCart = useCallback((product, qty = 1) => {
    if (!user) {
      alert("Please login to your account to add items to your cart.");
      return;
    }
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, qty: i.qty + qty } : i
        );
      }
      return [...prev, { ...product, qty }];
    });
    const pts = Math.max(5, Math.round(product.price * 0.05));
    logRewardsActivity('cart', `Added "${product.name}" to cart`, pts, 'cart');
  }, [user, logRewardsActivity]);

  const removeFromCart = useCallback((id) => {
    setCartItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const updateCartQty = useCallback((id, qty) => {
    if (qty <= 0) {
      setCartItems((prev) => prev.filter((i) => i.id !== id));
    } else {
      setCartItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, qty } : i))
      );
    }
  }, []);

  const clearCart = useCallback(() => setCartItems([]), []);

  const cartTotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const cartCount = cartItems.reduce((sum, i) => sum + i.qty, 0);

  // ─── WISHLIST ──────────────────────────────────────────
  const toggleWishlist = useCallback((product) => {
    if (!user) {
      alert("Please login to your account to add items to your wishlist.");
      return;
    }
    setWishlistItems((prev) => {
      const exists = prev.find((i) => i.id === product.id);
      if (!exists) {
        logRewardsActivity('wishlist', `Wishlisted "${product.name}"`, 3, 'wishlist');
      }
      return exists ? prev.filter((i) => i.id !== product.id) : [...prev, product];
    });
  }, [user, logRewardsActivity]);

  const isWishlisted = useCallback(
    (id) => wishlistItems.some((i) => i.id === id),
    [wishlistItems]
  );

  // ─── COMPARE ──────────────────────────────────────────
  const toggleCompare = useCallback((product) => {
    if (!user) {
      alert("Please login to your account to compare items.");
      return;
    }
    setCompareItems((prev) => {
      const exists = prev.find((i) => i.id === product.id);
      if (exists) return prev.filter((i) => i.id !== product.id);
      if (prev.length >= 4) {
        alert("You can compare up to 4 products at once.");
        return prev;
      }
      return [...prev, product];
    });
  }, [user]);

  const isInCompare = useCallback(
    (id) => compareItems.some((i) => i.id === id),
    [compareItems]
  );

  return (
    <ShopContext.Provider
      value={{
        cartItems, addToCart, removeFromCart, updateCartQty, clearCart,
        cartTotal, cartCount,
        wishlistItems, toggleWishlist, isWishlisted,
        compareItems, toggleCompare, isInCompare,
        user, loginUser, registerUser, updateUserProfile, logoutUser, googleLogin, isLoadingAuth, authError,
        rewardsLog, rewardsStats, logRewardsActivity, pointsToRedeem, setPointsToRedeem, setUser,
        globalProducts, productsLoading,
        upgradeToVendor, fetchVendorProducts, fetchVendorStats, createVendorProduct, deleteVendorProduct,
        uploadProductImages, fetchVendorEarnings, requestPayout, fetchPayoutHistory,
        setPaymentPin, verifyPaymentPin,
        sendSellerMessage, fetchSellerMessages, markMessageRead, cancelOrder,
        fetchBuyerMessages, replyToMessage,
        isSearchModalOpen, setSearchModalOpen,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}
