import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiZap, FiBox } from "react-icons/fi";

export const ALL_CATEGORIES = [
  // Books
  { id: "course-materials", name: "Course Materials", emoji: "📚", parent: "Books", color: "#3b82f6", tag: "Must Have" },
  { id: "fiction-novels", name: "Fiction & Novels", emoji: "📖", parent: "Books", color: "#8b5cf6" },
  { id: "test-prep-solved-papers", name: "Test Prep & Solved Papers", emoji: "📝", parent: "Books", color: "#10b981", tag: "Hot" },
  { id: "non-fiction", name: "Non-Fiction", emoji: "🧠", parent: "Books", color: "#f59e0b" },

  // Notes
  { id: "engineering-notes", name: "Engineering Notes", emoji: "📐", parent: "Notes", color: "#6366f1" },
  { id: "medical-biology", name: "Medical & Biology", emoji: "🧬", parent: "Notes", color: "#ec4899" },
  { id: "commerce-finance", name: "Commerce & Finance", emoji: "📈", parent: "Notes", color: "#f97316" },
  { id: "arts-humanities", name: "Arts & Humanities", emoji: "🎭", parent: "Notes", color: "#8b5cf6" },

  // Electronics
  { id: "laptops-tablets", name: "Laptops & Tablets", emoji: "💻", parent: "Electronics", color: "#4f46e5", tag: "Trending" },
  { id: "headphones-audio", name: "Headphones & Audio", emoji: "🎧", parent: "Electronics", color: "#c026d3" },
  { id: "scientific-calculators", name: "Scientific Calculators", emoji: "🧮", parent: "Electronics", color: "#0ea5e9" },
  { id: "storage-pendrives", name: "Storage & Pendrives", emoji: "💾", parent: "Electronics", color: "#059669" },

  // Stationery
  { id: "registers-notebooks", name: "Registers & Notebooks", emoji: "📒", parent: "Stationery", color: "#f43f5e" },
  { id: "pens-pencils-markers", name: "Pens, Pencils & Markers", emoji: "🖊️", parent: "Stationery", color: "#1d4ed8", tag: "Restocked" },
  { id: "art-architecture-supplies", name: "Art & Architecture Supplies", emoji: "🎨", parent: "Stationery", color: "#e11d48" },
  { id: "files-folders", name: "Files & Folders", emoji: "📁", parent: "Stationery", color: "#0f766e" },

  // Hostel Essentials
  { id: "mattresses-bedding", name: "Mattresses & Bedding", emoji: "🛏️", parent: "Hostel Essentials", color: "#ca8a04" },
  { id: "kettles-room-heaters", name: "Kettles & Room Heaters", emoji: "☕", parent: "Hostel Essentials", color: "#ef4444", tag: "Bestseller" },
  { id: "storage-laundry", name: "Storage & Laundry", emoji: "🧺", parent: "Hostel Essentials", color: "#d97706" },
  { id: "cleaning-supplies", name: "Cleaning Supplies", emoji: "🧹", parent: "Hostel Essentials", color: "#16a34a" },

  // Cycles
  { id: "geared-non-geared-cycles", name: "Geared & Non-Geared Cycles", emoji: "🚲", parent: "Cycles", color: "#2563eb", tag: "Eco" },
  { id: "helmets-locks", name: "Helmets & Locks", emoji: "🔐", parent: "Cycles", color: "#475569" },
  { id: "tires-maintenance", name: "Tires & Maintenance", emoji: "🛠️", parent: "Cycles", color: "#14b8a6" },

  // Accessories
  { id: "backpacks-bags", name: "Backpacks & Bags", emoji: "🎒", parent: "Accessories", color: "#78350f" },
  { id: "mobile-cases", name: "Mobile Cases", emoji: "📱", parent: "Accessories", color: "#9333ea" },
  { id: "bottles-mugs", name: "Bottles & Mugs", emoji: "🥤", parent: "Accessories", color: "#0284c7" },
];

const PARENTS = ["All", ...Array.from(new Set(ALL_CATEGORIES.map((c) => c.parent)))];

export default function CategoriesPage() {
  const [active, setActive] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = ALL_CATEGORIES.filter((c) => {
    const matchesParent = active === "All" || c.parent === active;
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase());
    return matchesParent && matchesSearch;
  });

  // Stagger variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 20 },
    show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="min-h-screen bg-[var(--color-surface-darker)] text-white relative overflow-hidden pb-20">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[var(--color-brand-orange)]/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[600px] h-[600px] bg-purple-500/10 blur-[150px] rounded-full pointer-events-none" />

      {/* Hero banner */}
      <div className="py-20 px-4 text-center relative border-b border-white/5 bg-black/40 backdrop-blur-3xl">
        <div className="relative z-10 max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 glass px-4 py-1.5 rounded-full text-[var(--color-brand-orange)] text-xs font-black mb-6 tracking-widest uppercase border border-white/10 shadow-[0_0_15px_rgba(255,107,53,0.15)]">
            <FiZap /> {ALL_CATEGORIES.length} Categories
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-5xl md:text-6xl font-black text-white mb-6 tracking-tight drop-shadow-lg">
            Shop by <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-brand-orange)] to-pink-500">Category</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="text-gray-400 text-lg mb-10 font-medium">
            From fresh produce to luxury jewellery — everything you need, meticulously organized in one place.
          </motion.p>
          
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="max-w-xl mx-auto relative group">
            <FiSearch className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 text-xl group-focus-within:text-[var(--color-brand-orange)] transition-colors" />
            <input
              type="text"
              placeholder="Search categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-14 pr-6 py-5 rounded-2xl bg-white/5 border border-white/10 text-white placeholder-gray-500 text-base focus:outline-none focus:border-[var(--color-brand-orange)] focus:bg-white/10 transition-all font-medium shadow-[0_10px_40px_rgba(0,0,0,0.3)]"
            />
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 relative z-10">
        {/* Filter tabs */}
        <div className="flex gap-3 overflow-x-auto pb-4 mb-10 custom-scrollbar">
          {PARENTS.map((p) => {
            const isActive = active === p;
            return (
              <button
                key={p}
                onClick={() => setActive(p)}
                className={`flex-shrink-0 px-6 py-3 rounded-xl text-sm font-black transition-all border ${
                  isActive
                    ? "bg-[var(--color-brand-orange)]/10 text-[var(--color-brand-orange)] border-[var(--color-brand-orange)]/30 shadow-[0_0_15px_rgba(255,107,53,0.15)]"
                    : "glass border-transparent text-gray-400 hover:text-white hover:bg-white/10 hover:border-white/10"
                }`}
              >
                {p}
              </button>
            )
          })}
        </div>

        {/* Categories grid */}
        <div className="flex items-center justify-between mb-8">
           <h2 className="text-2xl font-black tracking-tight">{active === "All" ? "All Categories" : active}</h2>
           <p className="text-sm text-gray-500 font-bold uppercase tracking-widest">{filtered.length} visible</p>
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          key={active + search}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6"
        >
          <AnimatePresence>
            {filtered.map((cat) => (
              <CategoryCard key={cat.id} cat={cat} variants={itemVariants} />
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24 glass-dark rounded-[2rem] border border-white/5 mt-8">
            <div className="text-6xl mb-6 opacity-30 mx-auto flex justify-center"><FiBox/></div>
            <p className="text-2xl font-black mb-3 text-white">No categories found</p>
            <p className="text-gray-400 max-w-md mx-auto">We couldn't find any categories matching "{search}". Try another term or explore all categories.</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

const CategoryCard = motion.create(function CategoryCardCustom({ cat, variants }, ref) {
  return (
    <motion.div ref={ref} variants={variants} initial="hidden" animate="show" exit="hidden" layout>
      <Link
        to={`/category/${cat.id}`}
        className="group flex flex-col p-6 rounded-3xl glass-dark border border-white/5 hover:bg-white/5 hover:border-white/10 hover:-translate-y-1.5 transition-all text-left relative overflow-hidden h-full"
      >
        <div 
          className="absolute top-0 right-0 w-24 h-24 blur-[30px] rounded-full pointer-events-none opacity-20 group-hover:opacity-40 transition-opacity duration-300" 
          style={{ background: cat.color }} 
        />
        {cat.tag && (
          <span
            className="absolute top-3 right-3 text-[10px] uppercase tracking-widest font-black px-2.5 py-1 rounded-md text-white shadow-lg backdrop-blur-md"
            style={{ background: cat.color + 'dd' }}
          >
            {cat.tag}
          </span>
        )}
        <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform duration-300 ease-out shadow-inner relative z-10">
          {cat.emoji}
        </div>
        <div className="relative z-10 mt-auto">
          <p className="text-sm font-black text-white leading-tight mb-1 group-hover:text-[var(--color-brand-orange)] transition-colors">
            {cat.name}
          </p>
          <p className="text-xs font-bold uppercase tracking-widest opacity-60" style={{ color: cat.color }}>{cat.parent}</p>
        </div>
      </Link>
    </motion.div>
  );
});
