import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { FiDollarSign, FiShoppingBag, FiTrendingUp, FiActivity, FiDownload } from 'react-icons/fi';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { useShop } from '../../context/ShopContext';

const DashboardHome = () => {
   const { fetchVendorStats } = useShop();
   const [stats, setStats] = useState(null);
   const [loading, setLoading] = useState(true);

   useEffect(() => { loadStats(); }, []);

   const loadStats = async () => {
       try {
           const data = await fetchVendorStats();
           setStats(data);
       } catch (err) {
           console.error('Failed to load stats', err);
       }
       setLoading(false);
   };

   const handleUpdateStatus = async (orderId, itemId, newStatus) => {
       try {
           const userInfo = localStorage.getItem('userInfo');
           const token = userInfo ? JSON.parse(userInfo).token : null;
           if (!token) { alert('Please log in again.'); return; }
           const res = await fetch(`http://localhost:5000/api/orders/${orderId}/item/${itemId}/status`, {
               method: 'PUT',
               headers: {
                   'Content-Type': 'application/json',
                   Authorization: `Bearer ${token}`
               },
               body: JSON.stringify({ status: newStatus })
           });

           if (!res.ok) throw new Error('Status update failed');
           
           // Reload stats dynamically after successful update
           loadStats();
       } catch (err) {
           console.error(err);
           alert('Failed to update status');
       }
   };

   const handleDownloadReport = () => {
       if (!stats) return;
       const rows = [['Metric', 'Value']];
       rows.push(['Total Revenue', stats.totalRevenue]);
       rows.push(['Active Orders', stats.activeOrders]);
       rows.push(['']);
       rows.push(['Month', 'Sales', 'Revenue', 'Profit', 'Loss']);
       (stats.salesData || []).forEach(d => {
           rows.push([d.name, d.sales, d.revenue, d.profit, d.loss]);
       });
       rows.push(['']);
       rows.push(['Order ID', 'Product', 'Customer', 'Date', 'Amount', 'Status']);
       (stats.recentOrders || []).forEach(o => {
           rows.push([o.id, o.product, o.customer, o.date, o.amount, o.status]);
       });
       const csv = rows.map(r => Array.isArray(r) ? r.join(',') : r).join('\n');
       const blob = new Blob([csv], { type: 'text/csv' });
       const url = URL.createObjectURL(blob);
       const a = document.createElement('a');
       a.href = url;
       a.download = `veracity-report-${new Date().toISOString().split('T')[0]}.csv`;
       a.click();
       URL.revokeObjectURL(url);
   };

   if (loading || !stats) {
       return (
           <div className="w-full h-96 flex items-center justify-center">
               <div className="w-10 h-10 border-4 border-[var(--color-brand-orange)] border-t-transparent rounded-full animate-spin"></div>
           </div>
       );
   }

   const { salesData, profitData, recentOrders, totalRevenue, activeOrders } = stats;
   const totalSalesCount = (salesData || []).reduce((s, d) => s + (d.sales || 0), 0);
   const conversionRate = activeOrders > 0 && totalSalesCount > 0 ? ((activeOrders / Math.max(totalSalesCount, 1)) * 100).toFixed(1) : '0.0';

   return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
         <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-gradient-to-r from-[#1A1A1A] to-[#252525] border border-white/10 rounded-3xl p-8 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-brand-orange)]/10 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3 pointer-events-none"></div>
            <div className="relative z-10">
               <h1 className="text-3xl font-black text-white mb-2">Dashboard Overview</h1>
               <p className="text-gray-400">Here's what's happening with your store today.</p>
            </div>
            <button onClick={handleDownloadReport} className="hidden md:flex items-center gap-2 bg-[var(--color-brand-orange)] hover:bg-orange-500 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-transform hover:scale-105 active:scale-95 mt-4 md:mt-0 relative z-10">
               <FiDownload /> Download Report
            </button>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
               { title: 'Total Revenue', icon: <FiDollarSign />, value: totalRevenue, change: 'Live Trailing', up: true },
               { title: 'Active Orders', icon: <FiShoppingBag />, value: activeOrders, change: 'Live Metrics', up: true },
               { title: 'Conversion Rate', icon: <FiTrendingUp />, value: `${conversionRate}%`, change: 'Computed Live', up: parseFloat(conversionRate) > 0 },
               { title: 'Total Units Sold', icon: <FiActivity />, value: totalSalesCount.toLocaleString(), change: 'All-time', up: true },
            ].map((kpi, idx) => (
               <div key={idx} className="glass bg-white/5 border border-white/10 p-6 rounded-2xl hover:bg-white/10 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                     <span className="text-gray-400 text-sm font-bold uppercase">{kpi.title}</span>
                     <span className={`p-2 rounded-lg bg-white/5 ${kpi.up ? 'text-green-400' : 'text-red-400'}`}>{kpi.icon}</span>
                  </div>
                  <h3 className="text-3xl font-black text-white">{kpi.value}</h3>
                  <p className={`text-xs mt-2 font-bold ${kpi.up ? 'text-green-400' : 'text-red-400'}`}>{kpi.change}</p>
               </div>
            ))}
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass bg-white/5 border border-white/10 p-6 rounded-3xl min-h-[400px]">
               <h3 className="text-lg font-black text-white mb-6">Sales & Revenue</h3>
               <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                     <AreaChart data={salesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                           <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="var(--color-brand-orange)" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="var(--color-brand-orange)" stopOpacity={0}/>
                           </linearGradient>
                           <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#6345ED" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#6345ED" stopOpacity={0}/>
                           </linearGradient>
                        </defs>
                        <XAxis dataKey="name" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                        <RechartsTooltip contentStyle={{ backgroundColor: '#1A1A1A', borderColor: '#ffffff20', borderRadius: '12px' }} />
                        <Legend iconType="circle" />
                        <Area type="monotone" dataKey="revenue" stroke="var(--color-brand-orange)" fillOpacity={1} fill="url(#colorRevenue)" />
                        <Area type="monotone" dataKey="sales" stroke="#6345ED" fillOpacity={1} fill="url(#colorSales)" />
                     </AreaChart>
                  </ResponsiveContainer>
               </div>
            </div>
            <div className="glass bg-white/5 border border-white/10 p-6 rounded-3xl min-h-[400px]">
               <h3 className="text-lg font-black text-white mb-6">Profit vs Loss</h3>
               <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={profitData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                        <XAxis dataKey="name" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                        <RechartsTooltip contentStyle={{ backgroundColor: '#1A1A1A', borderColor: '#ffffff20', borderRadius: '12px' }} cursor={{fill: '#ffffff05'}} />
                        <Legend iconType="circle" />
                        <Bar dataKey="profit" fill="#10B981" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="loss" fill="#EF4444" radius={[4, 4, 0, 0]} />
                     </BarChart>
                  </ResponsiveContainer>
               </div>
            </div>
         </div>

         <div className="glass bg-white/5 border border-white/10 rounded-3xl overflow-hidden mt-6">
            <div className="p-6 border-b border-white/10 flex justify-between items-center">
               <h3 className="text-lg font-black text-white">Recent Orders</h3>
            </div>
            <div className="overflow-x-auto w-full">
               <table className="w-full text-left text-sm text-gray-300 min-w-[700px]">
                  <thead className="bg-[#151515] text-gray-400 uppercase text-xs font-bold">
                     <tr>
                        <th className="px-6 py-4">Order ID</th>
                        <th className="px-6 py-4">Product</th>
                        <th className="px-6 py-4">Customer</th>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4">Amount</th>
                        <th className="px-6 py-4 text-right">Status</th>
                     </tr>
                  </thead>
                  <tbody>
                     {recentOrders.length > 0 ? recentOrders.map((ord, i) => (
                        <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                           <td className="px-6 py-4 font-bold text-white">{ord.id}</td>
                           <td className="px-6 py-4">{ord.product}</td>
                           <td className="px-6 py-4">{ord.customer}</td>
                           <td className="px-6 py-4 text-gray-400">{ord.date}</td>
                           <td className="px-6 py-4 font-bold text-[var(--color-brand-orange)]">{ord.amount}</td>
                           <td className="px-6 py-4 text-right">
                              <div className="flex flex-col items-end gap-2">
                                 <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                    ord.status === 'delivered' ? 'bg-green-500/20 text-green-400' :
                                    ord.status === 'pending' || ord.status === 'Processing' ? 'bg-blue-500/20 text-blue-400' :
                                    ord.status === 'shipped' ? 'bg-purple-500/20 text-purple-400' :
                                    'bg-yellow-500/20 text-yellow-400'
                                 }`}>
                                    {ord.status.toUpperCase()}
                                 </span>
                                 <div className="flex gap-2">
                                     {ord.status === 'pending' && (
                                         <button 
                                             onClick={() => handleUpdateStatus(ord.orderId, ord.itemId, 'shipped')}
                                             className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-1 rounded hover:bg-purple-500/40 transition">
                                             Mark Shipped
                                         </button>
                                     )}
                                     {ord.status === 'shipped' && (
                                         <button 
                                             onClick={() => handleUpdateStatus(ord.orderId, ord.itemId, 'delivered')}
                                             className="text-[10px] bg-green-500/20 text-green-300 px-2 py-1 rounded hover:bg-green-500/40 transition">
                                             Mark Delivered
                                         </button>
                                     )}
                                 </div>
                              </div>
                           </td>
                        </tr>
                     )) : (
                        <tr>
                           <td colSpan="6" className="px-6 py-10 text-center text-gray-500">No recent orders found.</td>
                        </tr>
                     )}
                  </tbody>
               </table>
            </div>
         </div>
      </motion.div>
   );
};

export default DashboardHome;
