import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiDollarSign, FiLock, FiSend, FiClock, FiCheckCircle, FiAlertTriangle, FiX, FiShield, FiArrowRight } from 'react-icons/fi';
import { useShop } from '../../context/ShopContext';

const PaymentsTab = () => {
  const { fetchVendorEarnings, requestPayout, fetchPayoutHistory, setPaymentPin, verifyPaymentPin } = useShop();

  const [earnings, setEarnings] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null); // 'pin-setup' | 'withdraw'

  // PIN form
  const [pinForm, setPinForm] = useState({ pin: '', confirmPin: '', currentPin: '' });
  const [pinSubmitting, setPinSubmitting] = useState(false);
  const [pinMsg, setPinMsg] = useState('');

  // Withdraw form
  const [withdrawForm, setWithdrawForm] = useState({ amount: '', accountName: '', accountNumber: '', ifscCode: '', pin: '' });
  const [withdrawSubmitting, setWithdrawSubmitting] = useState(false);
  const [withdrawMsg, setWithdrawMsg] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [e, h] = await Promise.all([fetchVendorEarnings(), fetchPayoutHistory()]);
      setEarnings(e);
      setHistory(h);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleSetPin = async (e) => {
    e.preventDefault();
    if (pinForm.pin !== pinForm.confirmPin) { setPinMsg('PINs do not match.'); return; }
    setPinSubmitting(true); setPinMsg('');
    try {
      await setPaymentPin(pinForm.pin, pinForm.currentPin || undefined);
      setPinMsg('✅ PIN set successfully!');
      setPinForm({ pin: '', confirmPin: '', currentPin: '' });
      setTimeout(() => { setActiveModal(null); setPinMsg(''); loadData(); }, 1500);
    } catch (err) { setPinMsg(err.response?.data?.message || 'Failed to set PIN.'); }
    setPinSubmitting(false);
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    setWithdrawSubmitting(true); setWithdrawMsg('');
    try {
      const res = await requestPayout(
        Number(withdrawForm.amount),
        { accountName: withdrawForm.accountName, accountNumber: withdrawForm.accountNumber, ifscCode: withdrawForm.ifscCode },
        withdrawForm.pin
      );
      setWithdrawMsg(`✅ ${res.message}`);
      setWithdrawForm({ amount: '', accountName: '', accountNumber: '', ifscCode: '', pin: '' });
      setTimeout(() => { setActiveModal(null); setWithdrawMsg(''); loadData(); }, 2000);
    } catch (err) { setWithdrawMsg(err.response?.data?.message || 'Withdrawal failed.'); }
    setWithdrawSubmitting(false);
  };

  if (loading || !earnings) {
    return (
      <div className="w-full h-96 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[var(--color-brand-orange)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Sales', value: `₹${earnings.totalSales?.toLocaleString() || 0}`, icon: <FiDollarSign />, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: `Platform Fee (${earnings.platformRate})`, value: `₹${earnings.platformCharges?.toLocaleString() || 0}`, icon: <FiAlertTriangle />, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    { label: 'Net Earnings', value: `₹${earnings.netEarnings?.toLocaleString() || 0}`, icon: <FiCheckCircle />, color: 'text-green-400', bg: 'bg-green-500/10' },
    { label: 'Available Balance', value: `₹${earnings.availableBalance?.toLocaleString() || 0}`, icon: <FiSend />, color: 'text-[var(--color-brand-orange)]', bg: 'bg-[var(--color-brand-orange)]/10' },
  ];

  const inputCls = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[var(--color-brand-orange)] outline-none transition-colors";
  const labelCls = "text-xs font-bold text-gray-400 uppercase mb-1 block";

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-gradient-to-r from-[#0f2027] via-[#203a43] to-[#2c5364] border border-white/10 rounded-3xl p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/10 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3 pointer-events-none"></div>
        <div className="relative z-10">
          <h1 className="text-3xl font-black text-white mb-2">Payments & Earnings</h1>
          <p className="text-gray-300 text-sm">Track your revenue, manage withdrawals, and secure your account with a payment PIN.</p>
        </div>
        <div className="flex gap-3 mt-4 md:mt-0 relative z-10">
          <button onClick={() => setActiveModal('pin-setup')} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold py-3 px-5 rounded-xl transition-all hover:scale-105 active:scale-95 text-sm">
            <FiShield /> {earnings.hasPIN ? 'Change PIN' : 'Set PIN'}
          </button>
          <button onClick={() => { if (!earnings.hasPIN) { alert('Please set a Payment PIN first.'); setActiveModal('pin-setup'); return; } setActiveModal('withdraw'); }} className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-5 rounded-xl shadow-lg transition-all hover:scale-105 active:scale-95 text-sm">
            <FiSend /> Transfer to Bank
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s, i) => (
          <div key={i} className="glass bg-white/5 border border-white/10 p-6 rounded-2xl hover:bg-white/10 transition-colors">
            <div className="flex justify-between items-start mb-3">
              <span className="text-gray-400 text-xs font-bold uppercase">{s.label}</span>
              <span className={`p-2 rounded-lg ${s.bg} ${s.color}`}>{s.icon}</span>
            </div>
            <h3 className={`text-2xl font-black ${s.color}`}>{s.value}</h3>
          </div>
        ))}
      </div>

      {/* Extra info row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass bg-white/5 border border-white/10 p-5 rounded-2xl flex items-center gap-4">
          <FiClock className="text-2xl text-purple-400" />
          <div><p className="text-xs text-gray-400 uppercase font-bold">Pending Withdrawals</p><p className="text-xl font-black text-purple-400">₹{earnings.pendingWithdrawals?.toLocaleString() || 0}</p></div>
        </div>
        <div className="glass bg-white/5 border border-white/10 p-5 rounded-2xl flex items-center gap-4">
          <FiCheckCircle className="text-2xl text-emerald-400" />
          <div><p className="text-xs text-gray-400 uppercase font-bold">Total Withdrawn</p><p className="text-xl font-black text-emerald-400">₹{earnings.totalWithdrawn?.toLocaleString() || 0}</p></div>
        </div>
        <div className="glass bg-white/5 border border-white/10 p-5 rounded-2xl flex items-center gap-4">
          <FiLock className="text-2xl text-cyan-400" />
          <div><p className="text-xs text-gray-400 uppercase font-bold">PIN Status</p><p className={`text-xl font-black ${earnings.hasPIN ? 'text-green-400' : 'text-red-400'}`}>{earnings.hasPIN ? '🔒 Secured' : '⚠️ Not Set'}</p></div>
        </div>
      </div>

      {/* Payout History Table */}
      <div className="glass bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-white/10"><h3 className="text-lg font-black text-white">Withdrawal History</h3></div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-300 min-w-[600px]">
            <thead className="bg-[#151515] text-gray-400 uppercase text-xs font-bold">
              <tr>
                <th className="px-6 py-4">Date</th><th className="px-6 py-4">Amount</th><th className="px-6 py-4">Bank</th><th className="px-6 py-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {history.length > 0 ? history.map((p, i) => (
                <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 text-gray-400">{new Date(p.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 font-bold text-white">₹{p.netAmount?.toLocaleString()}</td>
                  <td className="px-6 py-4">{p.bankDetails?.accountName || '—'}</td>
                  <td className="px-6 py-4 text-right">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${p.status === 'completed' ? 'bg-green-500/20 text-green-400' : p.status === 'rejected' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{p.status}</span>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="4" className="px-6 py-10 text-center text-gray-500">No withdrawals yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {activeModal === 'pin-setup' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="glass-dark border border-white/10 rounded-3xl p-8 max-w-md w-full">
              <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                <h2 className="text-xl font-black text-white"><FiShield className="inline mr-2" />{earnings.hasPIN ? 'Change' : 'Set'} Payment PIN</h2>
                <button onClick={() => { setActiveModal(null); setPinMsg(''); }} className="text-gray-400 hover:text-white"><FiX size={22} /></button>
              </div>
              <form onSubmit={handleSetPin} className="space-y-4">
                {earnings.hasPIN && (
                  <div><label className={labelCls}>Current PIN</label><input type="password" maxLength={6} value={pinForm.currentPin} onChange={e => setPinForm({...pinForm, currentPin: e.target.value})} required className={inputCls} placeholder="Enter current PIN" /></div>
                )}
                <div><label className={labelCls}>New PIN (4-6 digits)</label><input type="password" maxLength={6} value={pinForm.pin} onChange={e => setPinForm({...pinForm, pin: e.target.value})} required className={inputCls} placeholder="Enter new PIN" /></div>
                <div><label className={labelCls}>Confirm PIN</label><input type="password" maxLength={6} value={pinForm.confirmPin} onChange={e => setPinForm({...pinForm, confirmPin: e.target.value})} required className={inputCls} placeholder="Confirm PIN" /></div>
                {pinMsg && <p className={`text-sm font-bold ${pinMsg.includes('✅') ? 'text-green-400' : 'text-red-400'}`}>{pinMsg}</p>}
                <button type="submit" disabled={pinSubmitting} className="w-full py-3 rounded-xl font-bold text-white bg-[var(--color-brand-orange)] hover:bg-orange-500 disabled:opacity-50 transition-colors">{pinSubmitting ? 'Setting...' : 'Save PIN'}</button>
              </form>
            </motion.div>
          </div>
        )}

        {activeModal === 'withdraw' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="glass-dark border border-white/10 rounded-3xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                <h2 className="text-xl font-black text-white"><FiSend className="inline mr-2" />Transfer to Bank</h2>
                <button onClick={() => { setActiveModal(null); setWithdrawMsg(''); }} className="text-gray-400 hover:text-white"><FiX size={22} /></button>
              </div>
              <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 mb-6 text-center">
                <p className="text-xs text-green-300 uppercase font-bold">Available Balance</p>
                <p className="text-3xl font-black text-green-400">₹{earnings.availableBalance?.toLocaleString() || 0}</p>
              </div>
              <form onSubmit={handleWithdraw} className="space-y-4">
                <div><label className={labelCls}>Amount (₹)</label><input type="number" min="100" max={earnings.availableBalance} value={withdrawForm.amount} onChange={e => setWithdrawForm({...withdrawForm, amount: e.target.value})} required className={inputCls} placeholder="Min ₹100" /></div>
                <div><label className={labelCls}>Account Holder Name</label><input type="text" value={withdrawForm.accountName} onChange={e => setWithdrawForm({...withdrawForm, accountName: e.target.value})} required className={inputCls} /></div>
                <div><label className={labelCls}>Account Number</label><input type="text" value={withdrawForm.accountNumber} onChange={e => setWithdrawForm({...withdrawForm, accountNumber: e.target.value})} required className={inputCls} /></div>
                <div><label className={labelCls}>IFSC Code</label><input type="text" value={withdrawForm.ifscCode} onChange={e => setWithdrawForm({...withdrawForm, ifscCode: e.target.value})} required className={inputCls} /></div>
                <div className="border-t border-white/10 pt-4">
                  <label className={labelCls}>Payment PIN <FiLock className="inline ml-1" /></label>
                  <input type="password" maxLength={6} value={withdrawForm.pin} onChange={e => setWithdrawForm({...withdrawForm, pin: e.target.value})} required className={inputCls} placeholder="Enter your PIN to authorize" />
                </div>
                {withdrawMsg && <p className={`text-sm font-bold ${withdrawMsg.includes('✅') ? 'text-green-400' : 'text-red-400'}`}>{withdrawMsg}</p>}
                <button type="submit" disabled={withdrawSubmitting} className="w-full py-3 rounded-xl font-bold text-white bg-green-500 hover:bg-green-600 disabled:opacity-50 transition-colors flex items-center justify-center gap-2">{withdrawSubmitting ? 'Processing...' : <><FiArrowRight /> Submit Withdrawal</>}</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default PaymentsTab;
