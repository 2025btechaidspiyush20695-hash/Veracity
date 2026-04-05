import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import HomeSlider from "../../components/HomeSlider";
import HomeCatSlider from "../../components/HomeCatSlider";
import { FiZap, FiTruck, FiRefreshCw, FiShield, FiArrowRight, FiGift, FiAward, FiUsers, FiSearch } from "react-icons/fi";
import { useShop } from "../../context/ShopContext";
import ProductCard from "../../components/ui/ProductCard";
import Button from "../../components/ui/Button";

const MOODS = [
  { id: "study", label: "Study Mode", emoji: "📚", gradient: "from-pink-500/20 to-rose-500/5", border: "border-pink-500/20" },
  { id: "hostel", label: "Hostel Life", emoji: "🛏️", gradient: "from-indigo-500/20 to-blue-500/5", border: "border-indigo-500/20" },
  { id: "commute", label: "Commute", emoji: "🚲", gradient: "from-emerald-500/20 to-teal-500/5", border: "border-emerald-500/20" },
  { id: "eco", label: "Eco Friendly", emoji: "🌿", gradient: "from-green-500/20 to-lime-500/5", border: "border-green-500/20" },
  { id: "tech", label: "Tech Geeks", emoji: "💻", gradient: "from-orange-500/20 to-amber-500/5", border: "border-orange-500/20" },
  { id: "treat", label: "Treat Yourself", emoji: "✨", gradient: "from-purple-500/20 to-fuchsia-500/5", border: "border-purple-500/20" },
];

const BANNERS = [
  { label: "Book Exchange", title: "Old Editions\nNew Minds", cta: "Shop Books", link: "/search/books", gradient: "linear-gradient(135deg,#ff6b35,#f7455d)", img: "https://images.unsplash.com/photo-1491841550275-ad7854e35ca6?w=600" },
  { label: "Tech Deals", title: "Up to 60% Off\nGadgets", cta: "Explore Tech", link: "/search/electronics", gradient: "linear-gradient(135deg,#6366f1,#a855f7)", img: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600" },
  { label: "Hostel Needs", title: "Furnish Your\nDorm Room", cta: "Shop Essentials", link: "/search/hostel-essentials", gradient: "linear-gradient(135deg,#ec4899,#f43f5e)", img: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600" },
];

// City data for dynamic search
const CITY_LIST = [
  "New Delhi", "Mumbai", "Bangalore", "Pune", "Hyderabad",
  "Chennai", "Kolkata", "Ahmedabad", "Jaipur", "Surat",
  "Chandigarh", "Lucknow", "Indore", "Bhopal", "Patna",
  "Kochi", "Thiruvananthapuram", "Nagpur", "Vadodara",
  "Gurugram", "Noida", "Faridabad", "Ghaziabad",
  "Dehradun", "Guwahati", "Bhubaneswar", "Ranchi",
];

export default function Home() {
  const [activeTab, setActiveTab] = useState("All Items");
  const { addToCart, toggleWishlist, isWishlisted, user, globalProducts: products } = useShop(); 
  const navigate = useNavigate();
  
  // Local Meetup State
  const [cityQuery, setCityQuery] = useState("");
  const [cityResults, setCityResults] = useState(null);
  const [citySearched, setCitySearched] = useState(false);

  const tabs = ["All Items", "Books", "Electronics", "Hostel Essentials"];

  const CATEGORY_MAP = {
    "Books": ["books", "notes", "course-materials", "fiction-novels", "test-prep-solved-papers", "non-fiction", "engineering-notes", "medical-biology", "commerce-finance", "arts-humanities"],
    "Electronics": ["electronics", "laptops", "mobiles", "general", "laptops-tablets", "headphones-audio", "scientific-calculators", "storage-pendrives"],
    "Hostel Essentials": ["hostel-essentials", "stationery", "mattresses-bedding", "kettles-room-heaters", "storage-laundry", "cleaning-supplies", "registers-notebooks", "pens-pencils-markers", "art-architecture-supplies", "files-folders"]
  };

  const KEYWORDS_MAP = {
    "Books": ["book", "note", "novel", "prep", "paper", "fiction", "course", "study", "exam", "syllabus", "textbook"],
    "Electronics": ["electronic", "laptop", "mobile", "phone", "headphone", "audio", "calculator", "pendrive", "drive", "storage", "gadget", "watch", "tech", "earbud", "smart", "tablet", "mouse", "keyboard"],
    "Hostel Essentials": ["essential", "stationery", "mattress", "bed", "kettle", "heater", "laundry", "clean", "register", "notebook", "pen", "pencil", "marker", "folder", "bottle", "bucket", "hostel", "dorm", "room", "bag", "backpack"]
  };

  const campusProducts = user && user.university 
    ? products.filter(p => !p.university || p.university === user.university)
    : products;

  const tabFiltered = activeTab === "All Items" 
    ? campusProducts 
    : campusProducts.filter((p) => {
        const catSlug = p.category?.slug?.toLowerCase() || p.category?.name?.toLowerCase() || "";
        const nameDesc = `${p.name || ''} ${p.description || ''}`.toLowerCase();
        
        if (CATEGORY_MAP[activeTab]?.includes(catSlug)) return true;
        
        return KEYWORDS_MAP[activeTab]?.some(k => nameDesc.includes(k));
      });

  const handleCitySearch = () => {
    if (!cityQuery.trim()) return;
    const queryLower = cityQuery.toLowerCase();
    
    // Filter products matching seller's actual geographic location
    const matchedProducts = products.filter(p => {
      if (!p.createdBy) return false;
      const vendor = p.createdBy;
      
      // Check seller state
      if (vendor.sellerState && vendor.sellerState.toLowerCase().includes(queryLower)) {
        return true;
      }
      
      // Check vendor addresses
      if (vendor.addresses && Array.isArray(vendor.addresses)) {
        return vendor.addresses.some(addr => 
          addr.city && addr.city.toLowerCase().includes(queryLower)
        );
      }
      
      return false;
    });

    // Count unique seller IDs among the matched products
    const uniqueSellers = new Set(matchedProducts.map(p => p.createdBy._id || p.createdBy.id)).size;

    setCityResults({
      city: cityQuery.charAt(0).toUpperCase() + cityQuery.slice(1),
      sellers: uniqueSellers,
      listings: matchedProducts, // No longer random or capped to 6 artificially here
    });
    setCitySearched(true);
  };

  return (
    <div className="bg-[var(--color-surface-darker)] min-h-screen text-white">
      <div className="w-full relative z-0"><HomeSlider /></div>
      <div className="border-b border-white/5"><HomeCatSlider /></div>

      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <motion.div 
              initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="inline-flex items-center gap-2 bg-[var(--color-brand-orange)]/10 text-[var(--color-brand-orange)] text-xs font-black px-4 py-2 rounded-full mb-6 uppercase tracking-[0.2em] border border-[var(--color-brand-orange)]/20"
            >
              <FiZap size={14} /> AI-Powered Curations
            </motion.div>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight text-gradient">Student Essentials</h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">Discover curated collections handpicked for quality and authenticity.</p>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 lg:gap-6">
            {MOODS.map((mood, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}>
                <Link to={`/mood/${mood.id}`} className={`group flex flex-col items-center gap-4 p-8 rounded-[2rem] border ${mood.border} bg-gradient-to-b ${mood.gradient} hover:shadow-[0_0_30px_rgba(255,255,255,0.05)] transition-all hover:-translate-y-2 text-center backdrop-blur-sm relative overflow-hidden`}>
                  <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span className="text-5xl group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500 relative z-10">{mood.emoji}</span>
                  <p className="text-sm font-bold text-white relative z-10">{mood.label}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {BANNERS.map((b, i) => (
            <motion.div key={b.label} initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.2 }} viewport={{ once: true }}>
              <Link to={b.link} className="relative overflow-hidden rounded-[2rem] group cursor-pointer block h-[300px] shadow-2xl">
                <img src={b.img} alt={b.label} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out" />
                <div className="absolute inset-0 opacity-80 mix-blend-multiply" style={{ background: b.gradient }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                
                <div className="relative p-8 flex flex-col justify-end h-full z-10">
                  <span className="text-xs font-black text-white/70 uppercase tracking-[0.3em] mb-3">{b.label}</span>
                  <h3 className="text-2xl md:text-3xl font-black text-white leading-tight mb-6 whitespace-pre-line">{b.title}</h3>
                  <div className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-bold px-6 py-3 rounded-xl transition backdrop-blur-md w-fit group-hover:pr-4">
                    {b.cta} <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="py-16 px-4 border-y border-white/5 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            {[
              { icon: <FiTruck />, title: "Premium Delivery", sub: "Fast and reliable shipping" },
              { icon: <FiRefreshCw />, title: "Zero Hassle", sub: "Easy local meetups available" },
              { icon: <FiShield />, title: "Verified Sellers", sub: "100% authentic products" },
              { icon: <FiAward />, title: "Curated Selection", sub: "Only the best quality" },
            ].map((v, i) => (
              <motion.div key={v.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }} className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-[var(--color-brand-orange)] to-[var(--color-brand-red)] text-white text-2xl shadow-lg shadow-orange-500/20">
                  {v.icon}
                </div>
                <div>
                  <p className="text-base font-bold text-white mb-1">{v.title}</p>
                  <p className="text-sm text-gray-400">{v.sub}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <h2 className="text-4xl font-black text-white tracking-tight mb-2">Trending Now</h2>
              <p className="text-gray-400 text-lg">Curated selections from our most desired collections.</p>
            </div>
            <div className="flex gap-2 flex-wrap pb-1">
              {tabs.map((t) => (
                <button 
                  key={t} 
                  onClick={() => setActiveTab(t)} 
                  className={`px-6 py-2.5 rounded-full text-sm font-bold transition-all ${activeTab === t ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.2)]" : "bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 lg:gap-6">
            {tabFiltered.slice(0, 10).map((p) => (
              <ProductCard 
                key={p.id} 
                product={p} 
                onAddToCart={() => addToCart(p, 1)} 
                onToggleWishlist={() => toggleWishlist(p)} 
                isWishlisted={isWishlisted(p.id)} 
              />
            ))}
          </div>
          
          <div className="text-center mt-16">
            <Link to="/ProductListing" className="inline-block">
              <Button variant="outline" className="px-10 py-4 text-base">
                Explore Full Collection 
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-24 px-4 relative overflow-hidden bg-[#0a0a0a] border-y border-white/5">
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-brand-orange)]/10 to-transparent" />
        <div className="absolute -top-[20rem] -right-[20rem] w-[50rem] h-[50rem] bg-[var(--color-brand-red)]/10 rounded-full blur-[120px]" />
        
        <div className="max-w-7xl mx-auto relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <motion.div initial={{ opacity:0, x:-20 }} whileInView={{ opacity:1, x:0 }} viewport={{ once:true }}>
                <span className="inline-flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-xs font-black px-4 py-2 rounded-full mb-8 uppercase tracking-[0.2em]">
                  <FiAward size={14} /> The Inner Circle
                </span>
                <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-6 leading-[1.1] tracking-tight text-white">
                  Unlock <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-600">Premium</span> Rewards.
                </h2>
                <p className="text-gray-400 mb-10 text-lg sm:text-xl max-w-lg leading-relaxed">
                  Join the elite tier of shoppers. Earn points on every purchase, access exclusive drops, and enjoy invitation-only events.
                </p>
                <Link to={user ? "/rewards" : "/login"}>
                  <Button variant="primary" className="gap-2 text-lg px-8 py-4">
                    <FiGift /> {user ? "View Your Rewards" : "Claim Your Status"}
                  </Button>
                </Link>
              </motion.div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 lg:gap-6">
              {[{ e: "💎", t: "Elite Multipliers", s: "2x points on everything" }, 
                { e: "🚀", t: "Priority Access", s: "Shop drops 24h early" }, 
                { e: "🎭", t: "VIP Events", s: "Exclusive invites" }, 
                { e: "✨", t: "Concierge", s: "24/7 priority support" }
              ].map((c, i) => (
                <motion.div key={c.t} initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} transition={{ delay: i*0.1 }} viewport={{ once:true }} className="glass-dark rounded-[2rem] p-6 sm:p-8 hover:bg-white/[0.02] transition-colors border border-white/5">
                  <span className="text-4xl mb-4 block drop-shadow-lg">{c.e}</span>
                  <p className="font-black text-white text-lg mb-2">{c.t}</p>
                  <p className="text-gray-400 text-sm">{c.s}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Local Meetup Section */}
      <section className="py-20 px-4 relative overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="glass rounded-[3rem] p-10 md:p-16 border border-white/10 relative overflow-hidden">
            
            <div className="flex flex-col md:flex-row items-start justify-between gap-12 relative z-10">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-[var(--color-brand-orange)] text-xs font-black mb-6 uppercase tracking-[0.2em]">
                  🤝 Local Exchange
                </div>
                <h2 className="text-4xl font-black text-white mb-4 tracking-tight">Need it <span className="text-[var(--color-brand-orange)]">delivered today?</span></h2>
                <p className="text-gray-400 text-lg mb-8">Meet verified local sellers in your city for safe and immediate exchanges. No shipping required.</p>
                
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1 max-w-sm">
                    <input 
                      value={cityQuery}
                      onChange={(e) => setCityQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleCitySearch()}
                      placeholder="Enter City or Neighborhood" 
                      className="w-full px-6 py-4 bg-black/40 border border-white/10 rounded-2xl text-white focus:outline-none focus:border-[var(--color-brand-orange)] transition-colors pr-12" 
                    />
                    {cityQuery && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <FiSearch size={18} className="text-gray-500" />
                      </div>
                    )}
                  </div>
                  <Button variant="primary" onClick={handleCitySearch}>
                    <FiUsers className="mr-2" /> Find Matches
                  </Button>
                </div>

                {/* City Suggestions */}
                {cityQuery && !citySearched && (
                  <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap gap-2 mt-4">
                    {CITY_LIST.filter(c => c.toLowerCase().includes(cityQuery.toLowerCase())).slice(0, 5).map(c => (
                      <button key={c} onClick={() => { setCityQuery(c); }} className="text-xs px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition-all">
                        {c}
                      </button>
                    ))}
                  </motion.div>
                )}
              </div>
              
              {!citySearched && (
                <div className="flex-shrink-0 grid grid-cols-2 gap-4 text-center w-full md:w-auto">
                  {[{ n: "50+", l: "Cities" }, { n: "0hr", l: "Instant Meetup" }, { n: "10k+", l: "Sellers" }, { n: "Zero", l: "Delivery Fees" }].map((s) => (
                    <div key={s.l} className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
                      <div className="text-2xl font-black text-white mb-1">{s.n}</div>
                      <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">{s.l}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Dynamic Results */}
            <AnimatePresence>
              {citySearched && cityResults && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0, y: -20 }}
                  className="mt-10 pt-10 border-t border-white/10 relative z-10"
                >
                  <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
                    <div>
                      <h3 className="text-2xl font-black text-white">
                        📍 {cityResults.city}
                      </h3>
                      <p className="text-gray-400 text-sm mt-1">
                        <span className="text-green-400 font-bold">{cityResults.sellers} active sellers</span> near this location
                      </p>
                    </div>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => navigate('/ProductListing')}
                        className="text-sm px-5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white font-bold hover:bg-white/10 transition-all"
                      >
                        View All Listings
                      </button>
                      <button 
                        onClick={() => { setCitySearched(false); setCityResults(null); setCityQuery(""); }}
                        className="text-sm px-5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-400 font-bold hover:bg-white/10 transition-all"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {cityResults.listings.map((p) => (
                      <motion.div 
                        key={p.id} 
                        initial={{ opacity: 0, scale: 0.9 }} 
                        animate={{ opacity: 1, scale: 1 }} 
                        transition={{ delay: Math.random() * 0.3 }}
                        onClick={() => navigate(`/product/${p.id}`)}
                        className="cursor-pointer bg-white/5 border border-white/10 rounded-2xl p-3 hover:bg-white/10 hover:border-white/20 transition-all group"
                      >
                        <div className="aspect-square rounded-xl overflow-hidden mb-3 bg-black/20">
                          <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        </div>
                        <p className="text-sm font-bold text-white truncate">{p.name}</p>
                        <p className="text-xs text-[var(--color-brand-orange)] font-black mt-1">₹{p.price}</p>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            
          </div>
        </div>
      </section>
    </div>
  );
}

