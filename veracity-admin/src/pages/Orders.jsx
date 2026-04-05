import React, { useEffect, useState } from 'react';
import api from '../utils/api.js';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/admin/orders'); // Must exist in adminRoutes.js
      setOrders(data.orders || data || []);
    } catch(e) {
      console.error(e);
      // Fallback if backend route is not perfectly populated
      if (!Array.isArray(orders) || orders.length === 0) setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      await api.put(`/orders/${id}/status`, { status: newStatus });
      fetchOrders(); // Live refresh
    } catch(err) {
      alert(`Failed to update status: \n${err.response?.data?.message || err.message}`);
    }
  };

  if(loading) return <div className="p-6 font-medium animate-pulse text-gray-500">Loading Global Logistics...</div>;

  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 animate-in fade-in duration-500">
      <h2 className="text-xl font-bold mb-6 text-gray-900">Platform Orders & Fulfillment</h2>
      
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
            <tr className="text-xs uppercase tracking-wider text-gray-500 font-semibold">
              <th className="py-4 px-6">Order ID</th>
              <th className="py-4 px-6">Customer</th>
              <th className="py-4 px-6">Timestamp Date</th>
              <th className="py-4 px-6">Ledger Amount</th>
              <th className="py-4 px-6">Razorpay Status</th>
              <th className="py-4 px-6 text-right">Fulfillment Gate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.map(o => (
              <tr key={o._id} className="hover:bg-gray-50 transition-colors">
                <td className="py-4 px-6 text-sm font-mono text-blue-600 font-semibold">#{o._id.substring(0,10)}</td>
                <td className="py-4 px-6 text-sm font-medium text-gray-900">{o.user?.name || 'Guest / Deleted'}</td>
                <td className="py-4 px-6 text-sm text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                <td className="py-4 px-6 text-sm font-extrabold text-gray-900">₹{o.totalAmount}</td>
                <td className="py-4 px-6 text-sm">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${o.isPaid ? 'bg-green-50 text-green-700 border-green-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'}`}>
                    {o.isPaid ? 'PAID' : 'PENDING'}
                  </span>
                </td>
                <td className="py-4 px-6 text-right">
                  <select 
                    value={o.status}
                    onChange={(e) => updateStatus(o._id, e.target.value)}
                    className={`bg-white border-2 text-sm font-bold rounded-lg px-3 py-1.5 outline-none cursor-pointer transition-all ${o.status === 'delivered' ? 'border-green-400 text-green-700' : 'border-blue-400 text-blue-700'}`}
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered 🏁</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan="6" className="text-center py-10 text-gray-500 font-medium tracking-wide">No active platform orders detected.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
export default Orders;
