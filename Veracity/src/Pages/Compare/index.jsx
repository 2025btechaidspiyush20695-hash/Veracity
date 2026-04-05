import React from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useShop } from "../../context/ShopContext";
import { IoMdGitCompare } from "react-icons/io";
import { FiX, FiShoppingCart } from "react-icons/fi";

const ROWS = [
  { label: "Price", key: "price", render: (v) => <span className="text-[var(--color-brand-orange)] font-black">₹{Number(v || 0).toLocaleString()}</span> },
  { label: "Original Price", key: "originalPrice", render: (v) => v ? <span className="line-through text-gray-500">₹{Number(v).toLocaleString()}</span> : "—" },
  { label: "Rating", key: "rating", render: (v) => v ? <span className="text-yellow-500 font-bold">{v} ★</span> : "—" },
  { label: "Reviews", key: "reviewsCount", render: (v) => v ? <span className="text-gray-300">{v} reviews</span> : "—" },
  { label: "Category", key: "category", render: (v) => {
    let catStr = "";
    if (typeof v === 'string') catStr = v;
    else if (v && typeof v === 'object') catStr = v.name || v._id || "";
    return catStr ? <span className="uppercase tracking-widest text-xs font-bold text-gray-400">{catStr.replace(/-/g, ' ')}</span> : "—";
  }},
  { label: "Brand", key: "brand", render: (v) => {
    let brandStr = "";
    if (typeof v === 'string') brandStr = v;
    else if (v && typeof v === 'object') brandStr = v.name || "";
    return brandStr ? <span className="text-white font-black">{brandStr}</span> : "—";
  }},
  { label: "In Stock", key: "stock", render: (v) => Number(v || 0) > 0 ? <span className="text-emerald-400 font-bold bg-emerald-400/10 px-2 py-1 rounded-md">{v} units</span> : <span className="text-red-400 font-bold bg-red-400/10 px-2 py-1 rounded-md">Out of stock</span> },
];

export default function ComparePage() {
  const { compareItems, toggleCompare, addToCart, user } = useShop();

  if (!user) {
    return (
      <div className="min-h-screen bg-[var(--color-surface-darker)] text-white pt-32 px-4 pb-20 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[var(--color-brand-orange)]/10 rounded-full blur-[150px] pointer-events-none" />
        
        <div className="max-w-md mx-auto text-center relative z-10 glass-dark p-12 rounded-[3rem] border border-white/5 shadow-2xl">
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-32 h-32 mx-auto mb-8 rounded-full flex items-center justify-center border border-white/10 bg-gradient-to-br from-[var(--color-brand-orange)]/20 to-pink-500/5 shadow-[0_0_30px_rgba(255,107,53,0.2)]">
            <IoMdGitCompare size={48} className="text-[var(--color-brand-orange)]" />
          </motion.div>

          <h2 className="text-3xl font-black text-white mb-4 tracking-tight">Login Required</h2>
          <p className="text-gray-400 mb-8 text-base font-medium">
            Please log in to your account to unlock side-by-side product comparisons and find your perfect match.
          </p>

          <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-bold transition-all hover:scale-105 active:scale-95 shadow-[0_10px_30px_rgba(255,107,53,0.3)] bg-gradient-to-r from-[var(--color-brand-orange)] to-[var(--color-brand-red)]">
             Login / Sign Up
          </Link>
        </div>
      </div>
    );
  }

  if (compareItems.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--color-surface-darker)] text-white pt-32 px-4 pb-20 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[150px] pointer-events-none" />
        
        <div className="max-w-md mx-auto text-center relative z-10 glass-dark p-12 rounded-[3rem] border border-white/5 shadow-2xl">
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-32 h-32 mx-auto mb-8 rounded-full flex items-center justify-center border border-white/10 bg-gradient-to-br from-indigo-500/20 to-blue-500/5 shadow-[0_0_30px_rgba(99,102,241,0.2)]">
            <IoMdGitCompare size={48} className="text-indigo-400" />
          </motion.div>

          <h2 className="text-3xl font-black text-white mb-4 tracking-tight">Nothing to Compare</h2>
          <p className="text-gray-400 mb-8 text-base font-medium">
            Add up to 4 premium products side-by-side to make the perfect choice.
          </p>

          <Link to="/categories" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-bold transition-all hover:scale-105 active:scale-95 shadow-[0_10px_30px_rgba(99,102,241,0.3)] bg-gradient-to-r from-indigo-500 to-purple-600">
            <IoMdGitCompare /> Browse Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-surface-darker)] text-white pt-32 pb-20 px-4 relative">
      <div className="absolute top-0 left-0 w-full h-[50vh] bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-2">Compare Specs</h1>
            <p className="text-indigo-400 text-sm font-bold uppercase tracking-widest">
              Analyzing {compareItems.length} product{compareItems.length !== 1 ? "s" : ""}
            </p>
          </div>

          {compareItems.length < 4 && (
            <Link to="/categories" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl glass hover:bg-white/10 border border-white/10 text-white text-sm font-bold transition-colors">
              + Add Another Product
            </Link>
          )}
        </div>

        <div className="glass-dark rounded-[2rem] border border-white/5 shadow-2xl overflow-hidden backdrop-blur-xl">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full min-w-[800px] border-collapse">
              <thead>
                <tr>
                  <th className="w-48 p-6 text-left text-xs font-black text-gray-500 uppercase tracking-widest bg-white/5 border-b border-r border-white/5">
                    Feature Matrix
                  </th>
                  <AnimatePresence>
                    {compareItems.map((item) => (
                      <motion.th layout key={item._id || item.id} className="p-6 text-center align-top border-b border-white/5 relative bg-white/[0.02] min-w-[200px]">
                        <button
                          onClick={() => toggleCompare(item)}
                          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/40 text-gray-400 hover:text-white hover:bg-red-500/80 flex items-center justify-center transition-colors border border-white/10 z-10"
                        >
                          <FiX size={14} />
                        </button>
                        <Link to={`/product/${item._id || item.id}`} className="group block relative">
                          <div className="w-32 h-32 mx-auto rounded-2xl overflow-hidden border border-white/10 mb-4 bg-white/5">
                            <img src={item.images?.[0] || "https://via.placeholder.com/200"} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                          </div>
                          <p className="text-sm font-black text-white text-center group-hover:text-[var(--color-brand-orange)] transition-colors line-clamp-2 max-w-[160px] mx-auto">
                            {item.title}
                          </p>
                        </Link>
                        <button
                          onClick={() => addToCart(item)}
                          className="mt-5 w-full py-3 rounded-xl text-white text-xs font-bold flex items-center justify-center gap-2 transition hover:scale-[1.02] active:scale-95 border border-white/10"
                          style={{ background: "linear-gradient(135deg, #ff6b35, #f7455d)" }}
                        >
                          <FiShoppingCart size={14} /> Quick Add
                        </button>
                      </motion.th>
                    ))}
                  </AnimatePresence>
                </tr>
              </thead>

              <tbody>
                {ROWS.map((row, i) => (
                  <tr key={row.key} className="group">
                    <td className="p-6 text-xs font-bold text-gray-400 uppercase tracking-widest bg-white/5 border-r border-white/5 group-hover:bg-white/10 transition-colors">
                      {row.label}
                    </td>
                    <AnimatePresence>
                      {compareItems.map((item) => (
                        <motion.td layout key={item._id || item.id} className="p-6 text-center text-sm border-white/5 bg-white/[0.02] group-hover:bg-white/[0.04] transition-colors">
                          {row.render(item[row.key])}
                        </motion.td>
                      ))}
                    </AnimatePresence>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
