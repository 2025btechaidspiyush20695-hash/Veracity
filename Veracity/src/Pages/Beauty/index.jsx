import React from "react";
import { Link } from "react-router-dom";
import ProductGrid from "../../components/ProductGrid";
import { useShop } from "../../context/ShopContext";

const SUB_CATS = [
  { id: "skincare", label: "Skincare", emoji: "✨" },
  { id: "makeup", label: "Makeup", emoji: "💄" },
  { id: "haircare", label: "Hair Care", emoji: "💇" },
  { id: "fragrances", label: "Fragrances", emoji: "🌸" },
  { id: "mens-grooming", label: "Men's Grooming", emoji: "🪒" },
  { id: "natural-beauty", label: "Natural & Organic", emoji: "🌱" },
];

export default function Beauty() {
  const { globalProducts: products } = useShop();
  const beautyProducts = products.filter((p) => {
    const cat = p.category?.slug?.toLowerCase() || (typeof p.category === 'string' ? p.category.toLowerCase() : "");
    return cat === "beauty";
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="py-10 px-4 relative overflow-hidden" style={{ background: "linear-gradient(135deg, #ec4899 0%, #f43f5e 50%, #f97316 100%)" }}>
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize: "32px 32px" }} />
        <div className="max-w-7xl mx-auto relative">
          <div className="flex items-center gap-2 text-white/70 text-xs font-medium mb-4">
            <Link to="/" className="hover:text-white transition">Home</Link><span>/</span>
            <span className="text-white">Beauty</span>
          </div>
          <div className="flex items-center gap-4 mb-6">
            <span className="text-5xl">💄</span>
            <div>
              <h1 className="text-4xl font-black text-white">Beauty & Personal Care</h1>
              <p className="text-white/70 mt-1">Skincare, Makeup, Hair Care, Fragrances & more</p>
            </div>
          </div>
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
      <div className="max-w-7xl mx-auto px-4 py-8">
        <ProductGrid products={beautyProducts.length > 0 ? beautyProducts : products.slice(0, 20)} title="Beauty" />
      </div>
    </div>
  );
}
