import React, { useState, useMemo, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useShop } from "../../context/ShopContext";
import ProductCard from "../../components/ui/ProductCard";
import { FiFilter, FiChevronDown, FiChevronUp, FiX, FiSliders, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { ALL_CATEGORIES } from "../Categories";

const CATEGORY_META = {
  "books": { name: "Course Books & Materials", emoji: "📚", desc: "Textbooks, fiction, and reference materials for your courses." },
  "notes": { name: "Notes & Study Material", emoji: "📝", desc: "Handwritten notes, solved papers, and flashcards." },
  "electronics": { name: "Electronics & Gadgets", emoji: "💻", desc: "Laptops, calculators, headphones, and storage." },
  "stationery": { name: "Stationery & Supplies", emoji: "✏️", desc: "Pens, notebooks, organizers, and art supplies." },
  "hostel-essentials": { name: "Hostel Essentials", emoji: "🛏️", desc: "Bedding, appliances, and cleaning items for dorm life." },
  "cycles": { name: "Cycles & Accessories", emoji: "🚲", desc: "Bicycles, helmets, locks, and maintenance." },
  "accessories": { name: "Student Accessories", emoji: "🎒", desc: "Backpacks, tech sleeves, and bottles." }
};

const SORT_OPTIONS = [
  { label: "Relevance", value: "relevance" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Rating", value: "rating" },
  { label: "Newest First", value: "newest" },
];

export default function CategoryListingPage() {
  const { categoryId, query } = useParams();
  const { addToCart, toggleWishlist, isWishlisted, globalProducts: productsData } = useShop();
  
  const meta = useMemo(() => {
    if (categoryId && CATEGORY_META[categoryId]) return CATEGORY_META[categoryId];
    
    const foundCat = ALL_CATEGORIES.find(c => c.id === categoryId);
    if (foundCat) return { name: foundCat.name, emoji: foundCat.emoji, desc: `Explore premium ${foundCat.name.toLowerCase()} in our curated selection.` };

    const name = categoryId?.replace(/-/g, ' ') || query?.replace(/-/g, ' ') || "Collection";
    return { name, emoji: "🛍️", desc: "Discover our premium selection." };
  }, [categoryId, query]);
  
  const allProducts = useMemo(() => {
    const KEYWORDS_MAP = {
      "books": ["book", "note", "novel", "prep", "paper", "fiction", "course", "study", "exam", "syllabus", "textbook"],
      "electronics": ["electronic", "laptop", "mobile", "phone", "headphone", "audio", "calculator", "pendrive", "drive", "storage", "gadget", "watch", "tech", "earbud", "smart", "tablet", "mouse", "keyboard"],
      "hostel essentials": ["essential", "stationery", "mattress", "bed", "kettle", "heater", "laundry", "clean", "register", "notebook", "pen", "pencil", "marker", "folder", "bottle", "bucket", "hostel", "dorm", "room", "bag", "backpack"]
    };

    if (query) {
      let searchStr = query.toLowerCase().replace(/-/g, ' ');
      let searchTerms = searchStr.split(' ').filter(w => w.length > 0);
      
      // Expand search terms if the query matches a broad category
      for (const [key, keywords] of Object.entries(KEYWORDS_MAP)) {
        if (searchStr.includes(key) || key.includes(searchStr)) {
          searchTerms = [...searchTerms, ...keywords];
        }
      }

      if (searchTerms.length === 0) return productsData;
      return productsData.filter(p => {
        const catName = p.category?.name || p.category || "";
        const catSlug = p.category?.slug || "";
        const text = ((p.name || p.title || "") + " " + catName + " " + catSlug + " " + (p.description || "") + " " + (p.brand || "")).toLowerCase();
        return searchTerms.some(term => text.includes(term));
      });
    }
    if (!categoryId || categoryId === "default" || categoryId === "all") return productsData;
    return productsData.filter(p => {
      const catSlug = p.category?.slug?.toLowerCase();
      const catName = p.category?.name?.toLowerCase();
      const stringCat = typeof p.category === 'string' ? p.category.toLowerCase() : "";
      
      if (catSlug === categoryId || catName === categoryId || stringCat === categoryId) return true;

      // Allow products to show up in Parent categories (e.g., "Scientific Calculators" will show up under "Electronics")
      const childData = ALL_CATEGORIES.find(c => c.id === catSlug || c.name.toLowerCase() === catName);
      if (childData && childData.parent.toLowerCase() === categoryId) return true;

      return false;
    });
  }, [categoryId, query, productsData]);

  const [sort, setSort] = useState("relevance");
  const [filters, setFilters] = useState({ priceMin: "", priceMax: "", rating: 0, brands: [] });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openSections, setOpenSections] = useState({ price: true, rating: true, brand: true });
  const [currentPage, setCurrentPage] = useState(1);

  const brands = [...new Set(allProducts.map((p) => p.brand).filter(Boolean))];

  const filtered = useMemo(() => {
    let r = [...allProducts];
    if (filters.priceMin) r = r.filter((p) => p.price >= Number(filters.priceMin));
    if (filters.priceMax) r = r.filter((p) => p.price <= Number(filters.priceMax));
    if (filters.rating > 0) r = r.filter((p) => p.rating >= filters.rating);
    if (filters.brands.length > 0) r = r.filter((p) => filters.brands.includes(p.brand));
    if (sort === "price_asc") r.sort((a, b) => a.price - b.price);
    if (sort === "price_desc") r.sort((a, b) => b.price - a.price);
    if (sort === "rating") r.sort((a, b) => b.rating - a.rating);
    return r;
  }, [allProducts, filters, sort]);

  useEffect(() => {
    setCurrentPage(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [filters, sort, categoryId, query]);

  const ITEMS_PER_PAGE = 32;
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedProducts = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const toggleSection = (k) => setOpenSections((p) => ({ ...p, [k]: !p[k] }));
  const toggleBrand = (b) => setFilters((p) => ({
    ...p, brands: p.brands.includes(b) ? p.brands.filter((x) => x !== b) : [...p.brands, b]
  }));

  const Sidebar = () => (
    <div className="w-full text-white">
      <div className="flex items-center justify-between mb-8">
        <h3 className="font-black flex items-center gap-2 text-lg"><FiSliders className="text-[var(--color-brand-orange)]" /> Filters</h3>
        <button onClick={() => setFilters({ priceMin: "", priceMax: "", rating: 0, brands: [] })}
          className="text-xs text-gray-400 hover:text-white transition uppercase tracking-widest font-bold">Clear All</button>
      </div>

      {/* Price */}
      <div className="mb-6 border-b border-white/10 pb-6">
        <button onClick={() => toggleSection("price")} className="w-full flex justify-between items-center mb-4 font-bold text-sm tracking-wide">
          Price Range {openSections.price ? <FiChevronUp /> : <FiChevronDown />}
        </button>
        <AnimatePresence>
          {openSections.price && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="flex gap-3 overflow-hidden">
              <input type="number" placeholder="Min ₹" value={filters.priceMin}
                onChange={(e) => setFilters((p) => ({ ...p, priceMin: e.target.value }))}
                className="flex-1 px-4 py-3 text-sm bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:border-[var(--color-brand-orange)] transition text-white placeholder-gray-600" />
              <input type="number" placeholder="Max ₹" value={filters.priceMax}
                onChange={(e) => setFilters((p) => ({ ...p, priceMax: e.target.value }))}
                className="flex-1 px-4 py-3 text-sm bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:border-[var(--color-brand-orange)] transition text-white placeholder-gray-600" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Rating */}
      <div className="mb-6 border-b border-white/10 pb-6">
        <button onClick={() => toggleSection("rating")} className="w-full flex justify-between items-center mb-4 font-bold text-sm tracking-wide">
          Customer Rating {openSections.rating ? <FiChevronUp /> : <FiChevronDown />}
        </button>
        <AnimatePresence>
          {openSections.rating && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="space-y-3 overflow-hidden overflow-y-auto">
              {[4, 3, 2].map((r) => (
                <label key={r} className="flex items-center gap-3 cursor-pointer text-sm group">
                  <input type="radio" name="rating" checked={filters.rating === r}
                    onChange={() => setFilters((p) => ({ ...p, rating: r }))}
                    className="w-4 h-4 accent-[var(--color-brand-orange)] bg-black/40 border-white/10" />
                  <span className="text-yellow-500 group-hover:scale-105 transition-transform">{"★".repeat(r)}{"☆".repeat(5 - r)}</span>
                  <span className="text-gray-400 text-xs tracking-wider">& Up</span>
                </label>
              ))}
              {filters.rating > 0 && (
                <button onClick={() => setFilters((p) => ({ ...p, rating: 0 }))} className="text-xs text-red-400 hover:text-red-300 transition mt-2 block">
                  Clear rating
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Brand */}
      <div className="mb-6">
        <button onClick={() => toggleSection("brand")} className="w-full flex justify-between items-center mb-4 font-bold text-sm tracking-wide">
          Brand {openSections.brand ? <FiChevronUp /> : <FiChevronDown />}
        </button>
        <AnimatePresence>
          {openSections.brand && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="space-y-3 max-h-56 overflow-y-auto custom-scrollbar pr-2">
              {brands.map((b) => (
                <label key={b} className="flex items-center gap-3 cursor-pointer text-sm group">
                  <div className="relative flex items-center">
                    <input type="checkbox" checked={filters.brands.includes(b)} onChange={() => toggleBrand(b)}
                      className="peer appearance-none w-5 h-5 border border-white/20 rounded-md bg-black/40 checked:bg-[var(--color-brand-orange)] checked:border-[var(--color-brand-orange)] transition-colors" />
                    <svg className="absolute w-3 h-3 pointer-events-none opacity-0 peer-checked:opacity-100 left-1 top-1 text-white" viewBox="0 0 14 10" fill="none">
                      <path d="M1 5L5 9L13 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <span className="text-gray-300 group-hover:text-white transition-colors">{b}</span>
                </label>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--color-surface-darker)] text-white pb-20">
      {/* Hero */}
      <div className="py-20 px-4 text-center relative overflow-hidden bg-black border-b border-white/5">
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-brand-orange)]/10 to-[var(--color-brand-red)]/5 mix-blend-screen" />
        <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_top_right,rgba(255,107,53,0.1),transparent_50%)]" />
        <div className="max-w-2xl mx-auto relative z-10">
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-6xl mb-6 block drop-shadow-2xl">{meta.emoji}</motion.span>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight capitalize">{meta.name}</motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="text-gray-400 text-lg mb-8">{meta.desc}</motion.p>
          <div className="flex items-center justify-center gap-2 mt-3 text-xs font-bold tracking-widest uppercase text-gray-500">
            <Link to="/" className="hover:text-white transition">Home</Link>
            <span>/</span>
            <Link to="/categories" className="hover:text-white transition">Categories</Link>
            <span>/</span>
            <span className="text-[var(--color-brand-orange)]">{meta.name}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-72 flex-shrink-0">
            <div className="glass-dark rounded-[2rem] p-8 border border-white/5 sticky top-28">
              <Sidebar />
            </div>
          </aside>

          {/* Main content */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8 glass rounded-[2rem] px-6 py-4 border border-white/5 relative z-20">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-bold transition"
                >
                  <FiFilter size={16} className="text-[var(--color-brand-orange)]" /> Filters
                </button>
                <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">{filtered.length} Curated Items</p>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-widest hidden sm:block">Sort By</span>
                  <select value={sort} onChange={(e) => setSort(e.target.value)}
                    className="text-sm font-bold bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-[var(--color-brand-orange)] transition text-white appearance-none pr-10 relative custom-select">
                    {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value} className="bg-gray-900">{o.label}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Products */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
              {paginatedProducts.map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product}
                  onAddToCart={() => addToCart(product, 1)}
                  onToggleWishlist={() => toggleWishlist(product)}
                  isWishlisted={isWishlisted(product.id)}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap items-center justify-center gap-2 mt-12 mb-8">
                <button 
                  onClick={() => { setCurrentPage(p => Math.max(1, p - 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  disabled={currentPage === 1}
                  className="p-3 rounded-xl glass hover:bg-white/10 border border-white/10 text-white disabled:opacity-30 disabled:hover:bg-transparent transition object-contain"
                >
                  <FiChevronLeft size={20} />
                </button>
                
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => { setCurrentPage(page); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl font-black text-sm transition-all border ${
                      currentPage === page 
                      ? "bg-[var(--color-brand-orange)] text-white border-[var(--color-brand-orange)] shadow-[0_0_20px_rgba(255,107,53,0.3)]" 
                      : "glass text-gray-400 hover:text-white hover:bg-white/10 border-white/5"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button 
                  onClick={() => { setCurrentPage(p => Math.min(totalPages, p + 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  disabled={currentPage === totalPages}
                  className="p-3 rounded-xl glass hover:bg-white/10 border border-white/10 text-white disabled:opacity-30 disabled:hover:bg-transparent transition object-contain"
                >
                  <FiChevronRight size={20} />
                </button>
              </motion.div>
            )}

            {filtered.length === 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24 glass-dark rounded-[2rem] border border-white/5 mt-4">
                <div className="text-6xl mb-6 opacity-50">🧭</div>
                <p className="text-2xl font-black mb-3 text-white">No products found</p>
                <p className="text-gray-400 mb-8 max-w-md mx-auto">Try adjusting your filters or browsing a different category to find what you're looking for.</p>
                <button onClick={() => setFilters({ priceMin: "", priceMax: "", rating: 0, brands: [] })}
                  className="inline-flex items-center justify-center px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white font-bold transition">
                  Clear All Filters
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
            <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }} 
              className="relative w-80 max-w-[85vw] bg-[#111] h-full border-l border-white/10 shadow-2xl flex flex-col">
              <div className="flex justify-between items-center p-6 border-b border-white/10 bg-black/50">
                <span className="font-black text-white text-xl uppercase tracking-wider">Filters</span>
                <button onClick={() => setSidebarOpen(false)} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition"><FiX size={20} /></button>
              </div>
              <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
                <Sidebar />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
