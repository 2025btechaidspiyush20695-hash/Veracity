import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { IoSearch } from 'react-icons/io5';
import { FiX, FiClock, FiTrendingUp, FiArrowRight, FiCommand } from 'react-icons/fi';
import { useShop } from '../../context/ShopContext';

const TRENDING_SEARCHES = ["MacBook", "AirPods Pro", "Gaming Laptop", "Wireless Mouse", "Keyboard", "Notebooks"];

const SearchModal = () => {
  const { isSearchModalOpen, setSearchModalOpen, globalProducts, user } = useShop();
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  const lsKey = useMemo(() => `recentSearches_${user ? user._id : 'guest'}`, [user]);
  const [recentSearches, setRecentSearches] = useState(() => {
    try { return JSON.parse(localStorage.getItem(lsKey) || '[]'); } catch { return []; }
  });

  // Sync recent searches on open
  useEffect(() => {
    if (isSearchModalOpen) {
      try { setRecentSearches(JSON.parse(localStorage.getItem(lsKey) || '[]')); } catch { setRecentSearches([]); }
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery("");
      setResults([]);
      setSelectedIndex(-1);
    }
  }, [isSearchModalOpen, lsKey]);

  // Global Ctrl+K listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setSearchModalOpen(true);
      }
      if (e.key === 'Escape' && isSearchModalOpen) {
        setSearchModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchModalOpen, setSearchModalOpen]);

  // Handle Search Execution
  const executeSearch = useCallback((searchTerm) => {
    if (!searchTerm.trim()) return;
    const term = searchTerm.trim();
    // Save to recents
    const updated = [term, ...recentSearches.filter(s => s !== term)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem(lsKey, JSON.stringify(updated));

    setSearchModalOpen(false);
    navigate(`/search/${encodeURIComponent(term)}`);
  }, [recentSearches, lsKey, navigate, setSearchModalOpen]);

  const goToProduct = useCallback((product) => {
    setSearchModalOpen(false);
    navigate(`/product/${product.id}`);
  }, [navigate, setSearchModalOpen]);

  // Live filter
  useEffect(() => {
    if (query.trim().length < 2) { 
      setResults([]); 
      setSelectedIndex(-1);
      return; 
    }
    const timer = setTimeout(() => {
      const q = query.toLowerCase();
      const matches = globalProducts.filter(p => {
        const catName = typeof p.category === 'string' ? p.category : (p.category?.name || "");
        const text = (p.title + " " + catName + " " + (p.brand || "") + " " + p.description).toLowerCase();
        return text.includes(q);
      }).slice(0, 8);
      setResults(matches);
      setSelectedIndex(-1); // reset selection
    }, 200);
    return () => clearTimeout(timer);
  }, [query, globalProducts]);

  // Keyboard navigation inside modal
  const handleInputKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && results[selectedIndex]) {
        goToProduct(results[selectedIndex]);
      } else {
        executeSearch(query);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < results.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > -1 ? prev - 1 : -1));
    }
  };

  const clearRecent = () => {
    setRecentSearches([]);
    localStorage.removeItem(lsKey);
  };

  return (
    <AnimatePresence>
      {isSearchModalOpen && (
        <React.Fragment>
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
            onClick={() => setSearchModalOpen(false)}
          />

          {/* Modal Overlay */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed top-12 md:top-24 left-1/2 -translate-x-1/2 w-[95vw] md:w-[85vw] max-w-4xl z-[101] flex flex-col"
          >
            <div className="glass-dark border border-white/10 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col max-h-[80vh]">
              
              {/* Search Bar Header */}
              <div className="relative border-b border-white/10 p-2 sm:p-4 shrink-0 flex items-center bg-white/5">
                <IoSearch className="text-gray-400 text-2xl mx-3 shrink-0" />
                <input 
                  ref={inputRef}
                  type="text"
                  placeholder="Search products, brands, and categories..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  className="flex-1 bg-transparent text-white text-lg sm:text-2xl font-medium outline-none placeholder-gray-500 py-3 pr-4"
                />
                
                {query && (
                  <button onClick={() => setQuery('')} className="p-2 text-gray-500 hover:text-white transition-colors">
                    <FiX size={24} />
                  </button>
                )}
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-bold text-gray-400 mx-2 uppercase tracking-wide shrink-0">
                  <FiCommand size={14} /> ESC
                </div>
              </div>

              {/* Main Content Area */}
              <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col md:flex-row relative">
                
                {/* Left Side (Default View: History & Trending) */}
                {query.length < 2 ? (
                  <div className="flex-1 p-6 flex flex-col gap-8 w-full">
                    {/* Recent */}
                    {recentSearches.length > 0 && (
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-xs font-black uppercase tracking-widest text-gray-500">Recent Searches</h3>
                          <button onClick={clearRecent} className="text-[10px] uppercase font-bold text-gray-600 hover:text-red-400 transition-colors tracking-widest">Clear All</button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {recentSearches.map((term, i) => (
                            <button 
                              key={`r-${i}`}
                              onClick={() => executeSearch(term)}
                              className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors text-left group border border-transparent hover:border-white/10"
                            >
                              <FiClock className="text-gray-600 shrink-0" size={18} />
                              <span className="text-gray-300 font-medium group-hover:text-white transition-colors truncate">{term}</span>
                              <FiArrowRight className="ml-auto text-gray-700 opacity-0 group-hover:opacity-100 group-hover:text-[var(--color-brand-orange)] transition-all -translate-x-2 group-hover:translate-x-0" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Trending */}
                    <div>
                        <h3 className="text-xs font-black uppercase tracking-widest text-gray-500 mb-4">Trending Now</h3>
                        <div className="flex flex-wrap gap-2 sm:gap-3">
                          {TRENDING_SEARCHES.map((term, i) => (
                            <button 
                              key={`t-${i}`}
                              onClick={() => executeSearch(term)}
                              className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/5 hover:bg-[var(--color-brand-orange)]/10 border border-white/5 hover:border-[var(--color-brand-orange)]/50 transition-all text-sm font-bold text-gray-400 hover:text-[var(--color-brand-orange)]"
                            >
                              <FiTrendingUp size={14} />
                              {term}
                            </button>
                          ))}
                        </div>
                    </div>
                  </div>
                ) : (
                  // Live Results View
                  <div className="flex-1 p-2 sm:p-4 bg-black/20 w-full min-h-[300px]">
                    {results.length > 0 ? (
                      <div className="flex flex-col gap-1">
                        <h3 className="text-xs font-black uppercase tracking-widest text-gray-500 px-4 py-2">
                          Found {results.length} items
                        </h3>
                        {results.map((product, idx) => {
                          const isSelected = selectedIndex === idx;
                          return (
                            <button 
                              key={product.id}
                              onClick={() => goToProduct(product)}
                              onMouseEnter={() => setSelectedIndex(idx)}
                              className={`flex items-center gap-4 p-3 rounded-xl text-left transition-all relative overflow-hidden ${
                                isSelected ? 'bg-white/10 shadow-[0_5px_15px_rgba(0,0,0,0.3)]' : 'hover:bg-white/5'
                              }`}
                            >
                              {isSelected && (
                                <motion.div layoutId="search-outline" className="absolute inset-0 border border-[var(--color-brand-orange)] rounded-xl pointer-events-none" />
                              )}
                              <div className="w-14 h-14 rounded-lg bg-white/5 shrink-0 overflow-hidden relative">
                                <img src={product.images?.[0] || product.image || "https://via.placeholder.com/150?text=No+Image"} alt="" className="w-full h-full object-cover" />
                              </div>
                              <div className="flex-1 min-w-0 pr-4">
                                <p className={`truncate font-bold mb-0.5 ${isSelected ? 'text-[var(--color-brand-orange)]' : 'text-white'}`}>
                                  {product.title}
                                </p>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">
                                  {typeof product.category === 'string' ? product.category : product.category?.name || 'Category'}
                                </p>
                              </div>
                              <div className="text-right shrink-0">
                                <p className={`font-black tracking-tight ${isSelected ? 'text-white' : 'text-gray-300'}`}>
                                  ₹{product.price.toLocaleString()}
                                </p>
                                {product.compareAtPrice && product.compareAtPrice > product.price && (
                                  <p className="text-[10px] font-bold text-gray-500 line-through">
                                    ₹{product.compareAtPrice.toLocaleString()}
                                  </p>
                                )}
                              </div>
                            </button>
                          )
                        })}

                        <button 
                          onClick={() => executeSearch(query)}
                          className="mt-4 mx-2 flex items-center justify-center gap-2 p-4 rounded-xl bg-[var(--color-brand-orange)]/10 hover:bg-[var(--color-brand-orange)] text-[var(--color-brand-orange)] hover:text-white font-black transition-all group border border-[var(--color-brand-orange)]/30 hover:border-transparent cursor-pointer"
                        >
                          See all results for "{query}" 
                          <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-center p-8 space-y-4 opacity-70">
                         <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-2">
                           <IoSearch size={32} className="text-gray-500" />
                         </div>
                         <h3 className="text-xl font-black text-white">No exact matches found</h3>
                         <p className="text-gray-400 font-medium">We couldn't find anything matching "{query}". <br/>Try checking for typos or using broader terms.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Footer hint */}
              <div className="hidden md:flex items-center justify-between px-6 py-3 border-t border-white/5 bg-black/40 shrink-0 text-xs text-gray-500 font-bold uppercase tracking-widest">
                <div className="flex gap-4">
                   <span className="flex items-center gap-1"><kbd className="bg-white/10 px-1.5 py-0.5 rounded text-[10px] border border-white/10 font-sans">↑</kbd><kbd className="bg-white/10 px-1.5 py-0.5 rounded text-[10px] border border-white/10 font-sans">↓</kbd> to navigate</span>
                   <span className="flex items-center gap-1"><kbd className="bg-white/10 px-1.5 py-0.5 rounded text-[10px] border border-white/10 font-sans">↵</kbd> to select</span>
                </div>
                <span>Powered by Veracity Search</span>
              </div>
            </div>
          </motion.div>
        </React.Fragment>
      )}
    </AnimatePresence>
  );
};

export default SearchModal;
