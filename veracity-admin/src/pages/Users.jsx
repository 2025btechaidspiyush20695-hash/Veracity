import React, { useEffect, useState } from 'react';
import api from '../utils/api.js';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data.users);
    } catch(e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const toggleBlock = async (id, isBlocked) => {
    try {
      await api.put(`/admin/users/${id}/block`);
      fetchUsers(); // Refresh list immediately
    } catch(e) { alert(e.response?.data?.message || 'Error executing action'); }
  };

  const deleteUser = async (id) => {
    if(!window.confirm('CRITICAL: Are you sure you want to permanently delete this user?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      fetchUsers();
    } catch(e) { alert(e.response?.data?.message || 'Error deleting user'); }
  };

  if(loading) return <div className="animate-pulse">Loading directory...</div>;

  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-900">User Management Directory</h2>
      </div>
      
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
            <tr className="text-xs uppercase tracking-wider text-gray-500 font-semibold">
              <th className="py-4 px-6">Full Name</th>
              <th className="py-4 px-6">Email Address</th>
              <th className="py-4 px-6">Platform Role</th>
              <th className="py-4 px-6">Security Status</th>
              <th className="py-4 px-6 text-right">Admin Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map(u => (
              <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                <td className="py-4 px-6 text-sm font-medium text-gray-900">{u.name}</td>
                <td className="py-4 px-6 text-sm text-gray-500">{u.email}</td>
                <td className="py-4 px-6">
                  <span className={`px-2.5 py-1 rounded text-xs font-bold uppercase ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${u.isBlocked ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
                    {u.isBlocked ? 'Blocked' : 'Active'}
                  </span>
                </td>
                <td className="py-4 px-6 text-right space-x-2">
                  <button 
                    onClick={() => toggleBlock(u._id, u.isBlocked)} 
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all focus:ring-2 ${u.isBlocked ? 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50' : 'bg-yellow-500 text-white hover:bg-yellow-600'}`}
                  >
                    {u.isBlocked ? 'Unblock' : 'Block User'}
                  </button>
                  <button 
                    onClick={() => deleteUser(u._id)} 
                    className="px-4 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-xs font-semibold transition-all focus:ring-2 focus:ring-red-200"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
export default Users;
