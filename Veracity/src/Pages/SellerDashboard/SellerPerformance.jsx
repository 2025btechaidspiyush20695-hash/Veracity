import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiStar, FiPackage, FiClock, FiCheckCircle, FiThumbsUp, FiBarChart2 } from 'react-icons/fi';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, RadialBarChart, RadialBar } from 'recharts';
import { useShop } from '../../context/ShopContext';

const SellerPerformance = () => {
  const { fetchVendorStats, fetchVendorProducts } = useShop();
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [s, p] = await Promise.all([fetchVendorStats(), fetchVendorProducts()]);
      setStats(s);
      setProducts(p);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  if (loading || !stats) {
    return (
      <div className="w-full h-96 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[var(--color-brand-orange)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const totalProducts = products.length;
  const approvedProducts = products.filter(p => p.approvalStatus === 'approved').length;
  const totalSalesCount = (stats.salesData || []).reduce((s, d) => s + (d.sales || 0), 0);
  const totalRevNum = typeof stats.totalRevenue === 'string' ? parseFloat(stats.totalRevenue.replace(/[₹,]/g, '')) || 0 : stats.totalRevenue || 0;
  const avgOrderVal = totalSalesCount > 0 ? Math.round(totalRevNum / totalSalesCount) : 0;

  // Performance score (0-100)
  const score = Math.min(100, Math.round(
    (approvedProducts > 0 ? 25 : 0) +
    (totalSalesCount > 0 ? Math.min(25, totalSalesCount * 5) : 0) +
    (stats.activeOrders > 0 ? 20 : 0) +
    (totalRevNum > 500 ? 30 : totalRevNum > 100 ? 15 : 0)
  ));

  const scoreData = [{ name: 'Score', value: score, fill: score > 70 ? '#10B981' : score > 40 ? '#F59E0B' : '#EF4444' }];
  const scoreLabel = score > 70 ? 'Excellent' : score > 40 ? 'Good' : 'Needs Work';

  const metrics = [
    { label: 'Total Products', value: totalProducts, icon: <FiPackage />, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Approved Listings', value: approvedProducts, icon: <FiCheckCircle />, color: 'text-green-400', bg: 'bg-green-500/10' },
    { label: 'Total Units Sold', value: totalSalesCount, icon: <FiBarChart2 />, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { label: 'Avg Order Value', value: `₹${avgOrderVal.toLocaleString()}`, icon: <FiTrendingUp />, color: 'text-[var(--color-brand-orange)]', bg: 'bg-[var(--color-brand-orange)]/10' },
  ];

  const tips = [
    { icon: '📸', title: 'Add high-quality images', desc: 'Products with 3+ images sell 40% more.', done: false },
    { icon: '✍️', title: 'Write detailed descriptions', desc: 'Detailed listings improve search visibility.', done: totalProducts > 0 },
    { icon: '💰', title: 'Competitive pricing', desc: 'Check competitor prices to stay relevant.', done: totalSalesCount > 0 },
    { icon: '⚡', title: 'Fast response time', desc: 'Respond to buyer queries within 24 hours.', done: false },
    { icon: '🏷️', title: 'Run promotions', desc: 'Discounts attract first-time buyers.', done: false },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-gradient-to-r from-[#6345ED]/20 to-[#1A1A1A] border border-white/10 rounded-3xl p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#6345ED]/10 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3 pointer-events-none"></div>
        <div className="relative z-10">
          <h1 className="text-3xl font-black text-white mb-2">Seller Performance & Insights</h1>
          <p className="text-[#b6a8ff] text-sm">Track your store's performance and unlock growth opportunities.</p>
        </div>
        <div className="hidden md:flex flex-col items-center justify-center p-6 bg-[#6345ED] rounded-2xl shadow-lg relative z-10 min-w-[120px]">
          <span className="text-white text-xs font-bold opacity-80">Score</span>
          <span className="text-4xl font-black text-white my-1">{score}</span>
          <span className="text-xs font-bold text-[#b6a8ff]">{scoreLabel}</span>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <div key={i} className="glass bg-white/5 border border-white/10 p-6 rounded-2xl hover:bg-white/10 transition-colors">
            <div className="flex justify-between items-start mb-3">
              <span className="text-gray-400 text-xs font-bold uppercase">{m.label}</span>
              <span className={`p-2 rounded-lg ${m.bg} ${m.color}`}>{m.icon}</span>
            </div>
            <h3 className={`text-2xl font-black ${m.color}`}>{m.value}</h3>
          </div>
        ))}
      </div>

      {/* Sales Trend Chart */}
      <div className="glass bg-white/5 border border-white/10 p-6 rounded-3xl min-h-[350px]">
        <h3 className="text-lg font-black text-white mb-6"><FiTrendingUp className="inline mr-2" />Sales Trend</h3>
        <div className="h-[270px] w-full">
          {stats.salesData && stats.salesData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.salesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="perfGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6345ED" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6345ED" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: '#1A1A1A', borderColor: '#ffffff20', borderRadius: '12px' }} />
                <Area type="monotone" dataKey="sales" stroke="#6345ED" fillOpacity={1} fill="url(#perfGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-500">No sales data yet. Start selling to see trends!</div>
          )}
        </div>
      </div>

      {/* Growth Tips */}
      <div className="glass bg-white/5 border border-white/10 rounded-3xl p-6">
        <h3 className="text-lg font-black text-white mb-4"><FiStar className="inline mr-2 text-yellow-400" />Growth Tips</h3>
        <div className="space-y-3">
          {tips.map((t, i) => (
            <div key={i} className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${t.done ? 'bg-green-500/5 border-green-500/20' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
              <span className="text-2xl">{t.icon}</span>
              <div className="flex-1">
                <p className={`font-bold text-sm ${t.done ? 'text-green-400' : 'text-white'}`}>{t.title}</p>
                <p className="text-xs text-gray-400">{t.desc}</p>
              </div>
              {t.done && <FiCheckCircle className="text-green-400 text-lg" />}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default SellerPerformance;
