import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { IoSearch } from "react-icons/io5";
import { FiClock, FiTrendingUp, FiArrowRight, FiX } from "react-icons/fi";
import { motion, AnimatePresence } from 'framer-motion';
import { useShop } from "../../context/ShopContext";

const TRENDING = ["MacBook", "AirPods", "Backpack", "Notebooks", "Headphones", "Calculator"];

const Search = () => {
  const { user, globalProducts: productsData } = useShop();
  const lsKey = useMemo(() => `recentSearches_${user ? user._id : 'guest'}`, [user]);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState([]);
  const [recentSearches, setRecentSearches] = useState(() => {
    try { return JSON.parse(localStorage.getItem(lsKey) || '[]'); } catch { return []; }
  });

  // Sync recent searches when user changes
  useEffect(() => {
    try { setRecentSearches(JSON.parse(localStorage.getItem(lsKey) || '[]')); } catch { setRecentSearches([]); }
  }, [lsKey]);
  const navigate = useNavigate();
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  // Debounced live search
  useEffect(() => {
    if (query.trim().length < 2) { setResults([]); return; }
    const timer = setTimeout(() => {
      const q = query.toLowerCase();
      const matches = productsData.filter(p => {
        const catName = typeof p.category === 'string' ? p.category : (p.category?.name || "");
        const text = (p.title + " " + catName + " " + (p.brand || "") + " " + p.description).toLowerCase();
        return text.includes(q);
      }).slice(0, 8);
      setResults(matches);
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  // Click outside to close
  useEffect(() => {
    const handler = (e) => { if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const saveRecent = useCallback((term) => {
    const updated = [term, ...recentSearches.filter(s => s !== term)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem(lsKey, JSON.stringify(updated));
  }, [recentSearches, lsKey]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      saveRecent(query.trim());
      navigate(`/search/${encodeURIComponent(query.trim())}`);
      setOpen(false);
      setQuery("");
    }
  };

  const goToProduct = (product) => {
    setOpen(false);
    setQuery("");
    navigate(`/product/${product.id}`);
  };

  const searchFor = (term) => {
    saveRecent(term);
    navigate(`/search/${encodeURIComponent(term)}`);
    setOpen(false);
    setQuery("");
  };

  const clearRecent = () => {
    setRecentSearches([]);
    localStorage.removeItem(lsKey);
  };

  const hasContent = query.trim().length >= 2 ? results.length > 0 : (recentSearches.length > 0 || true);

  return (
    <div ref={wrapperRef} className="relative w-full">
      <form onSubmit={handleSearch} className="flex items-center w-full h-[48px] bg-white/5 border border-white/10 rounded-2xl overflow-hidden focus-within:bg-white/10 focus-within:border-[var(--color-brand-orange)] focus-within:shadow-[0_0_20px_rgba(255,107,53,0.15)] transition-all shadow-lg backdrop-blur-md group">
        <input
          ref={inputRef}
          type="search"
          placeholder="Search for premium products..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          className="grow h-full bg-transparent outline-none text-[15px] px-5 text-white placeholder-gray-500 font-medium"
        />
        {query && (
          <button type="button" onClick={() => { setQuery(""); inputRef.current?.focus(); }} className="p-2 text-gray-500 hover:text-white transition-colors">
            <FiX size={18} />
          </button>
        )}
        <button type="submit" className="h-full px-6 bg-[var(--color-brand-orange)] hover:opacity-90 text-white font-black transition-colors flex items-center justify-center shadow-lg">
          <IoSearch className="text-xl sm:text-2xl" />
        </button>
      </form>

      {/* Dropdown */}
      <AnimatePresence>
        {open && hasContent && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-2 bg-[#111]/98 border border-white/10 rounded-2xl shadow-2xl backdrop-blur-xl overflow-hidden z-[100] max-h-[70vh] overflow-y-auto custom-scrollbar"
          >
            {/* Live Results */}
            {query.trim().length >= 2 && results.length > 0 && (
              <div className="p-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 px-3 mb-2">Results for "{query}"</p>
                {results.map(product => (
                  <button
                    key={product.id}
                    onClick={() => goToProduct(product)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors group text-left"
                  >
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-white/5 shrink-0">
                      <img src={product.images?.[0] || product.image} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white truncate group-hover:text-[var(--color-brand-orange)] transition-colors">
                        {product.title.toLowerCase().includes(query.toLowerCase()) ? (
                          <>
                            {product.title.substring(0, product.title.toLowerCase().indexOf(query.toLowerCase()))}
                            <span className="text-[var(--color-brand-orange)] font-black bg-[var(--color-brand-orange)]/10 px-0.5 rounded">
                              {product.title.substring(product.title.toLowerCase().indexOf(query.toLowerCase()), product.title.toLowerCase().indexOf(query.toLowerCase()) + query.length)}
                            </span>
                            {product.title.substring(product.title.toLowerCase().indexOf(query.toLowerCase()) + query.length)}
                          </>
                        ) : product.title}
                      </p>
                      <p className="text-xs text-gray-500 capitalize">{(typeof product.category === 'string' ? product.category : (product.category?.name || "")).replace(/-/g, ' ')}</p>
                    </div>
                    <p className="text-sm font-black text-[var(--color-brand-orange)] shrink-0">₹{product.price.toLocaleString()}</p>
                  </button>
                ))}
                <button
                  onClick={handleSearch}
                  className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--color-brand-orange)]/10 hover:bg-[var(--color-brand-orange)]/20 text-[var(--color-brand-orange)] text-sm font-bold transition-colors"
                >
                  View all results for "{query}" <FiArrowRight size={14} />
                </button>
              </div>
            )}

            {/* No Results */}
            {query.trim().length >= 2 && results.length === 0 && (
              <div className="p-6 text-center">
                <p className="text-gray-400 text-sm">No products found for "<span className="text-white font-bold">{query}</span>"</p>
                <p className="text-gray-600 text-xs mt-1">Try a different keyword</p>
              </div>
            )}

            {/* Recent & Trending (when no active search) */}
            {query.trim().length < 2 && (
              <div className="p-3 space-y-4">
                {/* Recent Searches */}
                {recentSearches.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between px-3 mb-2">
                      <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Recent Searches</p>
                      <button onClick={clearRecent} className="text-[10px] text-gray-600 hover:text-red-400 transition-colors uppercase tracking-widest font-bold">Clear</button>
                    </div>
                    {recentSearches.map((term, i) => (
                      <button
                        key={i}
                        onClick={() => searchFor(term)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 transition-colors text-left group"
                      >
                        <FiClock className="text-gray-600 shrink-0" size={14} />
                        <span className="text-sm text-gray-300 group-hover:text-white transition-colors">{term}</span>
                        <FiArrowRight className="ml-auto text-gray-700 group-hover:text-[var(--color-brand-orange)] transition-colors" size={12} />
                      </button>
                    ))}
                  </div>
                )}

                {/* Trending */}
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 px-3 mb-2">Trending Now</p>
                  <div className="flex flex-wrap gap-2 px-3">
                    {TRENDING.map(term => (
                      <button
                        key={term}
                        onClick={() => searchFor(term)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 hover:border-[var(--color-brand-orange)]/50 hover:bg-[var(--color-brand-orange)]/10 transition-all text-xs font-bold text-gray-400 hover:text-white"
                      >
                        <FiTrendingUp size={10} className="text-[var(--color-brand-orange)]" />
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Search;