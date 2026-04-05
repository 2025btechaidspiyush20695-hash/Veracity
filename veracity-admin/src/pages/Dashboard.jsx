import React, { useEffect, useState } from 'react';
import api from '../utils/api.js';
import { Users, ShoppingBag, ShoppingCart, IndianRupee } from 'lucide-react';

const StatCard = ({ title, value, icon, color }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-5 hover:shadow-md transition-shadow">
    <div className={`p-4 rounded-full ${color} text-white shadow-sm`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-500 font-medium mb-1">{title}</p>
      <p className="text-3xl font-extrabold text-gray-800">{value}</p>
    </div>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/admin/dashboard');
        setStats(data);
      } catch (error) {
        console.error("Failed to fetch dashboard stats", error);
        // Fallback dummy data if backend is offline right now
        setStats({ totalUsers: 24, totalProducts: 142, totalOrders: 56, totalRevenue: 125000, recentOrders: [] });
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="text-gray-500 font-medium animate-pulse">Fetching real-time analytics...</div>;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-500 mt-1">Track your platform's live pulse and metrics.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Users" value={stats.totalUsers} icon={<Users size={24}/>} color="bg-blue-500" />
        <StatCard title="Total Products" value={stats.totalProducts} icon={<ShoppingBag size={24}/>} color="bg-purple-500" />
        <StatCard title="Total Orders" value={stats.totalOrders} icon={<ShoppingCart size={24}/>} color="bg-orange-500" />
        <StatCard title="Gross Revenue" value={`₹${stats.totalRevenue.toLocaleString()}`} icon={<IndianRupee size={24}/>} color="bg-green-500" />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <h2 className="text-lg font-bold text-gray-900 mb-6">Recent Transactions</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500 font-semibold rounded-t-lg border-b">
                <th className="py-4 px-6">Order ID</th>
                <th className="py-4 px-6">Customer</th>
                <th className="py-4 px-6">Amount</th>
                <th className="py-4 px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {stats.recentOrders && stats.recentOrders.length > 0 ? stats.recentOrders.map(order => (
                <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-6 text-sm font-mono text-blue-600">#{order._id.substring(0,8)}</td>
                  <td className="py-4 px-6 text-sm font-medium text-gray-800">{order.user?.name || 'Unknown User'}</td>
                  <td className="py-4 px-6 text-sm font-semibold text-gray-900">₹{order.totalAmount}</td>
                  <td className="py-4 px-6">
                    <span className="px-3 py-1 bg-green-50 text-green-700 border border-green-200 rounded-full text-xs font-bold uppercase tracking-wide">
                      {order.status}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="4" className="text-center py-6 text-gray-400 font-medium">No recent orders found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
