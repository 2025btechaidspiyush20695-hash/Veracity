import React from "react";
import { Link } from "react-router-dom";
import ProductGrid from "../../components/ProductGrid";
import { FiZap } from "react-icons/fi";
import { useShop } from "../../context/ShopContext";

const SUB_CATS = [
  { id: "mobiles", label: "Mobiles", emoji: "📱" },
  { id: "laptops", label: "Laptops", emoji: "💻" },
  { id: "tv-audio", label: "TV & Audio", emoji: "📺" },
  { id: "gaming", label: "Gaming", emoji: "🎮" },
  { id: "wearables", label: "Wearables", emoji: "⌚" },
  { id: "cameras", label: "Cameras", emoji: "📷" },
  { id: "smart-home", label: "Smart Home", emoji: "🏠" },
  { id: "home-appliances", label: "Appliances", emoji: "🧺" },
];

export default function Electronics() {
  const { globalProducts: products } = useShop();
  const electronicsProducts = products.filter((p) => {
    const cat = p.category?.slug?.toLowerCase() || (typeof p.category === 'string' ? p.category.toLowerCase() : "");
    return cat === "electronics";
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="py-10 px-4 relative overflow-hidden" style={{ background: "linear-gradient(135deg, #6366f1 0%, #a855f7 60%, #ec4899 100%)" }}>
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize: "32px 32px" }} />
        <div className="max-w-7xl mx-auto relative">
          <div className="flex items-center gap-2 text-white/70 text-xs font-medium mb-4">
            <Link to="/" className="hover:text-white transition">Home</Link><span>/</span>
            <span className="text-white">Electronics</span>
          </div>
          <div className="flex items-center gap-4 mb-6">
            <span className="text-5xl">💻</span>
            <div>
              <h1 className="text-4xl font-black text-white">Electronics</h1>
              <p className="text-white/70 mt-1">Mobiles, Laptops, TVs, Gaming & more</p>
            </div>
          </div>
          {/* Sub-category pills */}
          <div className="flex gap-3 overflow-x-auto pb-2">
            {SUB_CATS.map((c) => (
              <Link key={c.id} to={`/category/${c.id}`}
                className="flex-shrink-0 flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white text-sm font-semibold px-4 py-2 rounded-2xl transition backdrop-blur-sm">
                <span>{c.emoji}</span> {c.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <ProductGrid products={electronicsProducts.length > 0 ? electronicsProducts : products.slice(0, 20)} title="Electronics" />
      </div>
    </div>
  );
}
