import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  FiAward, FiGift, FiStar, FiZap, FiShield, FiTrendingUp,
  FiClock, FiChevronRight, FiShoppingBag, FiHeart, FiCheckCircle,
  FiLogIn, FiUserPlus, FiShoppingCart, FiTarget
} from "react-icons/fi";
import { useShop } from "../../context/ShopContext";
import api from "../../utils/api";

// ── TIER CONFIG ──────────────────────────────────────────────
const TIERS = [
  { name: "Bronze", min: 0, max: 500, color: "from-amber-700 to-amber-900", badge: "🥉", textColor: "text-amber-400", bgGlow: "bg-amber-500/10" },
  { name: "Silver", min: 500, max: 2000, color: "from-gray-400 to-gray-600", badge: "🥈", textColor: "text-gray-300", bgGlow: "bg-gray-400/10" },
  { name: "Gold", min: 2000, max: 5000, color: "from-yellow-400 to-amber-600", badge: "🥇", textColor: "text-yellow-400", bgGlow: "bg-yellow-400/10" },
  { name: "Platinum", min: 5000, max: 999999, color: "from-purple-400 to-indigo-600", badge: "💎", textColor: "text-purple-400", bgGlow: "bg-purple-500/10" },
];

// ── PERK DEFINITIONS — unlocked by real activity thresholds ──
const PERK_DEFS = [
  { icon: "💎", title: "Elite Multipliers", desc: "2x points on every purchase", condition: (pts) => pts >= 0, tierNeeded: "Bronze" },
  { icon: "🚀", title: "Priority Access", desc: "Shop drops 24 hours early", condition: (pts) => pts >= 200, tierNeeded: "Bronze" },
  { icon: "🎁", title: "Birthday Bonus", desc: "500 bonus points on your birthday", condition: (pts) => pts >= 500, tierNeeded: "Silver" },
  { icon: "🔥", title: "Flash Deals", desc: "Members-only flash sale access", condition: (pts) => pts >= 1000, tierNeeded: "Silver" },
  { icon: "🎭", title: "VIP Events", desc: "Exclusive invitation-only events", condition: (pts) => pts >= 2000, tierNeeded: "Gold" },
  { icon: "✨", title: "Concierge", desc: "24/7 priority support channel", condition: (pts) => pts >= 5000, tierNeeded: "Platinum" },
];

// ── ACTIVITY ICON MAP ────────────────────────────────────────
const ICON_MAP = {
  cart: <FiShoppingCart />,
  wishlist: <FiHeart />,
  login: <FiLogIn />,
  signup: <FiUserPlus />,
  purchase: <FiShoppingBag />,
  streak: <FiZap />,
  default: <FiStar />,
};

// ── Animated Number Counter ──────────────────────────────────
function AnimatedCounter({ target }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (target === 0) { setCount(0); return; }
    let start = 0;
    const duration = 1200;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target]);
  return <span>{count.toLocaleString()}</span>;
}

// ── Time-ago Helper ──────────────────────────────────────────
function timeAgo(timestamp) {
  const diff = Date.now() - new Date(timestamp).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export default function Rewards() {
  const {
    user, cartItems, wishlistItems, compareItems, cartTotal,
    rewardsLog, rewardsStats,
  } = useShop();

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  if (!user) {
    return (
      <div className="min-h-screen bg-[var(--color-surface-darker)] text-white pt-32 px-4 pb-20 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[var(--color-brand-orange)]/10 rounded-full blur-[150px] pointer-events-none" />
        
        <div className="max-w-md mx-auto text-center relative z-10 glass-dark p-12 rounded-[3rem] border border-white/5 shadow-2xl">
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-32 h-32 mx-auto mb-8 rounded-full flex items-center justify-center border border-white/10 bg-gradient-to-br from-[var(--color-brand-orange)]/20 to-pink-500/5 shadow-[0_0_30px_rgba(255,107,53,0.2)]">
            <FiAward size={48} className="text-[var(--color-brand-orange)]" />
          </motion.div>

          <h2 className="text-3xl font-black text-white mb-4 tracking-tight">Login Required</h2>
          <p className="text-gray-400 mb-8 text-base font-medium">
            Please log in to your account to view your unique orders, track your rewards progress, and unlock exclusive VIP perks.
          </p>

          <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-bold transition-all hover:scale-105 active:scale-95 shadow-[0_10px_30px_rgba(255,107,53,0.3)] bg-gradient-to-r from-[var(--color-brand-orange)] to-[var(--color-brand-red)]">
             Login / Sign Up
          </Link>
        </div>
      </div>
    );
  }

  // Fetch real orders
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await api.get("/orders/myorders");
        setOrders(data || []);
      } catch { /* no orders yet */ }
      finally { setOrdersLoading(false); }
    };
    fetchOrders();
  }, []);

  // ── DYNAMIC CALCULATIONS ───────────────────────────────────
  const currentPoints = rewardsStats.totalPointsEarned || 0;
  const currentTierIdx = TIERS.findIndex(t => currentPoints >= t.min && currentPoints < t.max);
  const tier = TIERS[Math.max(0, currentTierIdx)];
  const nextTier = TIERS[currentTierIdx + 1];
  const progress = nextTier ? ((currentPoints - tier.min) / (tier.max - tier.min)) * 100 : 100;

  const userName = user?.name || "Member";
  const memberSince = rewardsStats.joinDate
    ? new Date(rewardsStats.joinDate).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : user?.createdAt
      ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })
      : "Recently";

  // Order-based stats
  const totalOrdersCount = orders.length;
  const totalOrdersValue = orders.reduce((s, o) => s + (o.totalAmount || 0), 0);

  // Perks with dynamic unlock status
  const perks = useMemo(() => PERK_DEFS.map(p => ({
    ...p,
    unlocked: p.condition(currentPoints),
  })), [currentPoints]);

  const unlockedPerks = perks.filter(p => p.unlocked).length;

  // Quick stats
  const stats = [
    { icon: <FiTrendingUp />, label: "Total Points", value: currentPoints.toLocaleString(), sub: `${tier.name} Tier` },
    { icon: <FiShoppingBag />, label: "Cart Items", value: cartItems.length.toString(), sub: `₹${cartTotal.toLocaleString()} value` },
    { icon: <FiHeart />, label: "Wishlist", value: wishlistItems.length.toString(), sub: `${compareItems.length} in compare` },
    { icon: <FiShield />, label: "Login Streak", value: `${rewardsStats.loginStreak || 0} days`, sub: memberSince ? `Since ${memberSince}` : "Keep logging in!" },
  ];

  // Recent activity from real log
  const recentActivity = (rewardsLog || []).slice(0, 8);

  return (
    <div className="bg-[var(--color-surface-darker)] min-h-screen text-white pb-20">
      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-8 pb-16 px-4">
        <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 via-transparent to-purple-500/5" />
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-yellow-500/10 rounded-full blur-[120px]" />
        <div className="absolute -bottom-40 -left-40 w-[400px] h-[400px] bg-amber-500/5 rounded-full blur-[100px]" />

        <div className="max-w-5xl mx-auto relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <span className="inline-flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-xs font-black px-4 py-2 rounded-full mb-6 uppercase tracking-[0.2em]">
              <FiAward size={14} /> The Inner Circle
            </span>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-3">
              Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-600">{userName}</span>
            </h1>
            <p className="text-gray-400 text-lg max-w-xl mx-auto">
              {currentPoints === 0
                ? "Start shopping to earn your first points and unlock rewards!"
                : `You've earned ${currentPoints.toLocaleString()} points. ${nextTier ? `${nextTier.min - currentPoints} more to reach ${nextTier.name}!` : "You've reached the top tier! 🎉"}`
              }
            </p>
          </motion.div>

          {/* ── TIER CARD ──────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="glass rounded-[2rem] p-8 md:p-10 border border-white/10 relative overflow-hidden max-w-3xl mx-auto"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${tier.color} opacity-10`} />
            <div className="relative z-10">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-8">
                <div className="flex items-center gap-4">
                  <span className="text-5xl drop-shadow-lg">{tier.badge}</span>
                  <div>
                    <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">Current Tier</p>
                    <h2 className={`text-3xl font-black ${tier.textColor}`}>{tier.name}</h2>
                  </div>
                </div>
                <div className="text-center sm:text-right">
                  <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">Points Balance</p>
                  <p className="text-4xl font-black text-white">
                    <AnimatedCounter target={currentPoints} />
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              {nextTier && (
                <div>
                  <div className="flex justify-between text-xs font-bold text-gray-400 mb-2">
                    <span>{tier.name} ({tier.min} pts)</span>
                    <span>{nextTier.name} — {(nextTier.min - currentPoints).toLocaleString()} pts to go</span>
                  </div>
                  <div className="h-3 bg-white/5 rounded-full overflow-hidden border border-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(progress, 100)}%` }}
                      transition={{ duration: 1.2, ease: "easeOut" }}
                      className={`h-full rounded-full bg-gradient-to-r ${tier.color}`}
                    />
                  </div>
                </div>
              )}
              {!nextTier && (
                <div className="text-center text-sm text-purple-300 font-bold bg-purple-500/10 rounded-xl px-4 py-3 border border-purple-500/20">
                  🎉 You've reached the highest tier! All perks are unlocked.
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── QUICK STATS ──────────────────────────────────── */}
      <section className="px-4 -mt-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="glass-dark rounded-2xl p-5 border border-white/5 hover:border-white/10 transition-all"
            >
              <div className="text-[var(--color-brand-orange)] text-xl mb-3">{s.icon}</div>
              <p className="text-2xl font-black text-white mb-1">{s.value}</p>
              <p className="text-xs text-gray-400 font-bold">{s.label}</p>
              <p className="text-[10px] text-gray-500 mt-1">{s.sub}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── ORDERS SUMMARY ───────────────────────────────── */}
      {!ordersLoading && orders.length > 0 && (
        <section className="px-4 mt-10">
          <div className="max-w-5xl mx-auto">
            <div className="glass rounded-2xl p-6 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white text-xl">
                  <FiShoppingBag />
                </div>
                <div>
                  <p className="text-white font-black text-lg">{totalOrdersCount} Order{totalOrdersCount !== 1 ? "s" : ""} Placed</p>
                  <p className="text-gray-400 text-sm">Total spent: ₹{totalOrdersValue.toLocaleString()}</p>
                </div>
              </div>
              <Link to="/account/orders" className="text-sm text-[var(--color-brand-orange)] font-bold flex items-center gap-1 hover:underline">
                View Orders <FiChevronRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── PERKS GRID ───────────────────────────────────── */}
      <section className="px-4 mt-16">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-end justify-between mb-2">
            <h2 className="text-2xl font-black text-white">Your Perks</h2>
            <span className="text-sm text-gray-400 font-bold">{unlockedPerks}/{perks.length} Unlocked</span>
          </div>
          <p className="text-gray-400 text-sm mb-8">Earn more points to unlock all perks. Perks unlock automatically.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {perks.map((perk, i) => (
              <motion.div
                key={perk.title}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.08 }}
                className={`relative rounded-2xl p-6 border transition-all ${
                  perk.unlocked
                    ? "bg-white/[0.03] border-white/10 hover:border-yellow-500/30 hover:bg-white/[0.05]"
                    : "bg-white/[0.01] border-white/5 opacity-50"
                }`}
              >
                {perk.unlocked && (
                  <div className="absolute top-4 right-4">
                    <FiCheckCircle className="text-green-400" size={16} />
                  </div>
                )}
                <span className="text-3xl mb-3 block">{perk.icon}</span>
                <p className="font-black text-white text-base mb-1">{perk.title}</p>
                <p className="text-gray-400 text-sm">{perk.desc}</p>
                {!perk.unlocked && (
                  <span className="inline-block mt-3 text-[10px] font-black uppercase tracking-widest text-gray-500 bg-white/5 px-3 py-1 rounded-full">
                    🔒 Reach {perk.tierNeeded} to unlock
                  </span>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW TO EARN ───────────────────────────────────── */}
      <section className="px-4 mt-16">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-black text-white mb-2">How to Earn Points</h2>
          <p className="text-gray-400 text-sm mb-6">Every action on the platform earns you rewards points.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: <FiShoppingCart />, action: "Add to Cart", pts: "5% of price", color: "from-blue-500 to-cyan-500" },
              { icon: <FiHeart />, action: "Wishlist Item", pts: "+3 pts each", color: "from-pink-500 to-rose-500" },
              { icon: <FiLogIn />, action: "Daily Login", pts: "+10 pts/day", color: "from-green-500 to-emerald-500" },
              { icon: <FiUserPlus />, action: "Sign Up Bonus", pts: "+100 pts", color: "from-purple-500 to-indigo-500" },
            ].map((item, i) => (
              <motion.div
                key={item.action}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.08 }}
                className="glass-dark rounded-2xl p-5 border border-white/5 text-center"
              >
                <div className={`w-12 h-12 mx-auto rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white text-xl mb-3`}>
                  {item.icon}
                </div>
                <p className="text-white font-black text-sm mb-1">{item.action}</p>
                <p className="text-yellow-400 font-bold text-xs">{item.pts}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── RECENT ACTIVITY (REAL DATA) ───────────────────── */}
      <section className="px-4 mt-16">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-black text-white mb-1">Recent Activity</h2>
              <p className="text-gray-400 text-sm">Your real-time points earning history.</p>
            </div>
            {recentActivity.length > 0 && (
              <Link to="/account" className="text-sm text-[var(--color-brand-orange)] font-bold flex items-center gap-1 hover:underline">
                Account <FiChevronRight size={14} />
              </Link>
            )}
          </div>

          {recentActivity.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="text-center py-16 glass-dark rounded-2xl border border-white/5"
            >
              <FiTarget className="mx-auto text-gray-600 mb-4" size={48} />
              <p className="text-gray-400 font-bold text-lg mb-2">No activity yet</p>
              <p className="text-gray-500 text-sm mb-6">Start shopping, wishlisting, or logging in daily to earn points!</p>
              <Link
                to="/ProductListing"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[var(--color-brand-orange)] to-[var(--color-brand-red)] text-white font-black px-6 py-3 rounded-xl text-sm hover:shadow-lg transition-all"
              >
                <FiShoppingBag /> Browse Products
              </Link>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((a, i) => (
                <motion.div
                  key={a.id || i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                  className="flex items-center gap-4 bg-white/[0.02] border border-white/5 rounded-2xl p-4 hover:bg-white/[0.04] transition-all"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--color-brand-orange)] to-[var(--color-brand-red)] flex items-center justify-center text-white flex-shrink-0">
                    {ICON_MAP[a.icon] || ICON_MAP[a.type] || ICON_MAP.default}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white truncate">{a.label}</p>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <FiClock size={10} /> {timeAgo(a.timestamp)}
                    </p>
                  </div>
                  <span className="text-sm font-black text-green-400 flex-shrink-0">+{a.points}</span>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────── */}
      <section className="px-4 mt-16">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="glass rounded-[2rem] p-10 md:p-14 border border-white/10 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-brand-orange)]/10 to-transparent" />
            <div className="relative z-10">
              <span className="text-5xl mb-4 block">🎯</span>
              <h3 className="text-2xl md:text-3xl font-black text-white mb-3">
                {currentPoints === 0 ? "Start Earning Today" : "Keep Climbing!"}
              </h3>
              <p className="text-gray-400 max-w-lg mx-auto mb-8">
                {currentPoints === 0
                  ? "Add items to your cart, build your wishlist, and log in daily to start earning points."
                  : `You're ${unlockedPerks < perks.length ? `${perks.length - unlockedPerks} perks away from unlocking everything` : "at the top"}. Keep shopping to maintain your status!`}
              </p>
              <Link
                to="/ProductListing"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[var(--color-brand-orange)] to-[var(--color-brand-red)] text-white font-black px-8 py-4 rounded-2xl text-lg hover:shadow-[0_0_30px_rgba(255,107,53,0.3)] transition-all hover:-translate-y-0.5"
              >
                <FiShoppingBag /> {currentPoints === 0 ? "Start Shopping" : "Continue Shopping"}
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
