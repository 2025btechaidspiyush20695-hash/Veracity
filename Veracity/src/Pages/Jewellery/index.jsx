import React from "react";
import { Link } from "react-router-dom";
import ProductGrid from "../../components/ProductGrid";
import { useShop } from "../../context/ShopContext";

const SUB_CATS = [
  { id: "jewellery", label: "Necklaces", emoji: "📿" },
  { id: "jewellery", label: "Earrings", emoji: "💎" },
  { id: "jewellery", label: "Rings", emoji: "💍" },
  { id: "jewellery", label: "Bangles", emoji: "🪬" },
  { id: "jewellery", label: "Bridal Sets", emoji: "👑" },
];

export default function Jewellery() {
  const { globalProducts: products } = useShop();
  const jewelleryProducts = products.filter((p) => {
    const cat = p.category?.slug?.toLowerCase() || (typeof p.category === 'string' ? p.category.toLowerCase() : "");
    return cat === "jewellery";
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="py-10 px-4 relative overflow-hidden" style={{ background: "linear-gradient(135deg, #92400e 0%, #d97706 50%, #fbbf24 100%)" }}>
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize: "32px 32px" }} />
        <div className="max-w-7xl mx-auto relative">
          <div className="flex items-center gap-2 text-white/70 text-xs font-medium mb-4">
            <Link to="/" className="hover:text-white transition">Home</Link><span>/</span>
            <span className="text-white">Jewellery</span>
          </div>
          <div className="flex items-center gap-4 mb-6">
            <span className="text-5xl">💎</span>
            <div>
              <h1 className="text-4xl font-black text-white">Jewellery and Accessories</h1>
              <p className="text-white/70 mt-1">Gold, Silver, Diamonds, Bridal and Fashion Jewellery</p>
            </div>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {SUB_CATS.map((c, i) => (
              <Link key={i} to={`/category/${c.id}`}
                className="flex-shrink-0 flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white text-sm font-semibold px-4 py-2 rounded-2xl transition backdrop-blur-sm">
                <span>{c.emoji}</span> {c.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <ProductGrid products={jewelleryProducts.length > 0 ? jewelleryProducts : products.slice(0, 20)} title="Jewellery" />
      </div>
    </div>
  );
}
