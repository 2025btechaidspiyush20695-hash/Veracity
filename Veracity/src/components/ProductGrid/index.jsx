import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { FiGrid, FiList, FiHeart, FiShoppingCart, FiStar, FiX } from "react-icons/fi";
import { IoMdGitCompare } from "react-icons/io";
import { useShop } from "../../context/ShopContext";
import SharedSidebar from "../SharedSidebar";

const SORT_OPTIONS = [
  { label: "Relevance", value: "relevance" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Rating", value: "rating" },
  { label: "Most Reviews", value: "reviews" },
];

export default function ProductGrid({ products = [], title = "", breadcrumb = [] }) {
  const { addToCart, toggleWishlist, isWishlisted, toggleCompare, isInCompare } = useShop();
  const [sort, setSort] = useState("relevance");
  const [view, setView] = useState("grid");
  const [filters, setFilters] = useState({ priceMin: "", priceMax: "", rating: 0, brands: [], inStock: false, discount: 0 });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page, setPage] = useState(1);
  const PER_PAGE = 16;

  const brands = [...new Set(products.map((p) => p.brand).filter(Boolean))];

  const filtered = useMemo(() => {
    let r = [...products];
    if (filters.priceMin !== "") r = r.filter((p) => p.price >= Number(filters.priceMin));
    if (filters.priceMax !== "") r = r.filter((p) => p.price <= Number(filters.priceMax));
    if (filters.rating > 0) r = r.filter((p) => p.rating >= filters.rating);
    if (filters.brands.length > 0) r = r.filter((p) => filters.brands.includes(p.brand));
    if (filters.inStock) r = r.filter((p) => p.stock > 0);
    if (filters.discount > 0) r = r.filter((p) => {
      if (!p.originalPrice) return false;
      const d = ((p.originalPrice - p.price) / p.originalPrice) * 100;
      return d >= filters.discount;
    });
    if (sort === "price_asc") r.sort((a, b) => a.price - b.price);
    if (sort === "price_desc") r.sort((a, b) => b.price - a.price);
    if (sort === "rating") r.sort((a, b) => b.rating - a.rating);
    if (sort === "reviews") r.sort((a, b) => (b.reviewsCount || 0) - (a.reviewsCount || 0));
    return r;
  }, [products, filters, sort]);

  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalPages = Math.ceil(filtered.length / PER_PAGE);

  return (
    <div className="flex gap-6">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-60 flex-shrink-0">
        <SharedSidebar filters={filters} setFilters={setFilters} brands={brands} />
      </aside>

      {/* Content */}
      <div className="flex-1">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 bg-white rounded-2xl px-4 py-3 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700"
            >
              Filters {filters.brands.length + (filters.rating > 0 ? 1 : 0) > 0 && (
                <span className="bg-orange-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {filters.brands.length + (filters.rating > 0 ? 1 : 0)}
                </span>
              )}
            </button>
            <p className="text-sm text-gray-500 font-medium">
              <strong className="text-gray-900">{filtered.length}</strong> products
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 border border-gray-200 rounded-xl p-1">
              {[["grid", <FiGrid size={15} />], ["list", <FiList size={15} />]].map(([v, icon]) => (
                <button key={v} onClick={() => setView(v)}
                  className={`p-1.5 rounded-lg transition ${view === v ? "bg-orange-100 text-orange-500" : "text-gray-400 hover:text-gray-600"}`}>
                  {icon}
                </button>
              ))}
            </div>
            <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}
              className="text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-orange-400 text-gray-700">
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        {/* Active filter chips */}
        {(filters.brands.length > 0 || filters.rating > 0 || filters.priceMin || filters.priceMax) && (
          <div className="flex flex-wrap gap-2 mb-4">
            {filters.brands.map((b) => (
              <span key={b} className="flex items-center gap-1 text-xs bg-orange-100 text-orange-600 font-semibold px-3 py-1.5 rounded-full">
                {b}
                <button onClick={() => setFilters(p => ({ ...p, brands: p.brands.filter(x => x !== b) }))}>
                  <FiX size={11} />
                </button>
              </span>
            ))}
            {filters.rating > 0 && (
              <span className="flex items-center gap-1 text-xs bg-yellow-100 text-yellow-700 font-semibold px-3 py-1.5 rounded-full">
                {filters.rating}★+
                <button onClick={() => setFilters(p => ({ ...p, rating: 0 }))}><FiX size={11} /></button>
              </span>
            )}
            {(filters.priceMin || filters.priceMax) && (
              <span className="flex items-center gap-1 text-xs bg-blue-100 text-blue-700 font-semibold px-3 py-1.5 rounded-full">
                ₹{filters.priceMin || 0} – ₹{filters.priceMax || "any"}
                <button onClick={() => setFilters(p => ({ ...p, priceMin: "", priceMax: "" }))}><FiX size={11} /></button>
              </span>
            )}
          </div>
        )}

        {/* Grid/List */}
        {paginated.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-lg font-bold mb-2">No products match your filters</p>
            <button onClick={() => setFilters({ priceMin: "", priceMax: "", rating: 0, brands: [], inStock: false, discount: 0 })}
              className="text-orange-500 font-semibold text-sm hover:underline">
              Clear all filters
            </button>
          </div>
        ) : (
          <div className={`grid gap-4 ${
            view === "grid" ? "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"
          }`}>
            {paginated.map((product) =>
              view === "grid" ? (
                <GridCard key={product.id} product={product}
                  onCart={() => addToCart(product)}
                  onWishlist={() => toggleWishlist(product)}
                  onCompare={() => toggleCompare(product)}
                  wishlisted={isWishlisted(product.id)}
                  inCompare={isInCompare(product.id)}
                />
              ) : (
                <ListCard key={product.id} product={product}
                  onCart={() => addToCart(product)}
                  onWishlist={() => toggleWishlist(product)}
                  wishlisted={isWishlisted(product.id)}
                />
              )
            )}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
              className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition">
              ← Prev
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
              return (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-10 h-10 rounded-xl text-sm font-bold transition ${
                    p === page ? "text-white shadow-md" : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                  style={p === page ? { background: "linear-gradient(135deg, #ff6b35, #f7455d)" } : {}}
                >
                  {p}
                </button>
              );
            })}
            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}
              className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition">
              Next →
            </button>
          </div>
        )}
      </div>

      {/* Mobile sidebar drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-72 bg-white p-5 overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <span className="font-black text-gray-900 text-lg">Filters</span>
              <button onClick={() => setSidebarOpen(false)} className="text-gray-400 hover:text-gray-600"><FiX size={20} /></button>
            </div>
            <SharedSidebar filters={filters} setFilters={setFilters} brands={brands} />
          </div>
        </div>
      )}
    </div>
  );
}

export function GridCard({ product, onCart, onWishlist, onCompare, wishlisted, inCompare }) {
  const img = product.images?.[0] || product.image || "https://via.placeholder.com/300";
  const disc = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
      <div className="relative">
        <Link to={`/product/${product.id}`}>
          <img src={img} alt={product.title}
            className="w-full h-48 object-cover bg-gray-100 group-hover:scale-105 transition-transform duration-500" />
        </Link>
        {disc >= 5 && (
          <span className="absolute top-3 left-3 text-white text-xs font-black px-2.5 py-1 rounded-xl shadow"
            style={{ background: "linear-gradient(135deg, #ff6b35, #f7455d)" }}>
            -{disc}%
          </span>
        )}
        <button onClick={onWishlist}
          className={`absolute top-3 right-3 w-9 h-9 rounded-2xl shadow-md flex items-center justify-center transition-all ${
            wishlisted ? "bg-red-500 text-white" : "bg-white text-gray-400 hover:text-red-400"
          }`}>
          <FiHeart size={15} />
        </button>
      </div>
      <div className="p-4">
        {product.brand && <p className="text-[11px] text-orange-400 font-bold uppercase tracking-wider mb-1">{product.brand}</p>}
        <Link to={`/product/${product.id}`}>
          <h3 className="text-xs font-bold text-gray-900 mb-2 line-clamp-2 hover:text-orange-500 transition leading-snug min-h-8">{product.title}</h3>
        </Link>
        <div className="flex items-center gap-1 mb-2">
          <FiStar size={10} className="text-yellow-400 fill-current" />
          <span className="text-xs font-bold text-gray-700">{product.rating}</span>
          <span className="text-xs text-gray-400">({product.reviewsCount || 0})</span>
        </div>
        <div className="flex items-center gap-2 mb-3">
          <span className="font-black text-gray-900 text-sm">₹{Number(product.price).toLocaleString()}</span>
          {product.originalPrice && (
            <span className="text-xs text-gray-400 line-through">₹{Number(product.originalPrice).toLocaleString()}</span>
          )}
        </div>
        <div className="flex gap-2">
          <button onClick={onCart}
            className="flex-1 py-2.5 rounded-xl text-white text-xs font-bold flex items-center justify-center gap-1.5 transition hover:opacity-90 active:scale-95"
            style={{ background: "linear-gradient(135deg, #ff6b35, #f7455d)" }}>
            <FiShoppingCart size={12} /> Add to Cart
          </button>
          {onCompare && (
            <button onClick={onCompare} title="Compare"
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition border-2 flex-shrink-0 ${
                inCompare ? "bg-orange-100 border-orange-400 text-orange-500" : "border-gray-200 text-gray-400 hover:border-orange-200"
              }`}>
              <IoMdGitCompare size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function ListCard({ product, onCart, onWishlist, wishlisted }) {
  const img = product.images?.[0] || product.image || "https://via.placeholder.com/300";
  const disc = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;
  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-all flex gap-4 p-4">
      <Link to={`/product/${product.id}`} className="flex-shrink-0">
        <img src={img} alt={product.title} className="w-36 h-36 object-cover rounded-2xl bg-gray-100" />
      </Link>
      <div className="flex-1 min-w-0">
        {product.brand && <p className="text-[11px] text-orange-400 font-bold uppercase tracking-wider mb-1">{product.brand}</p>}
        <Link to={`/product/${product.id}`}>
          <h3 className="font-bold text-gray-900 text-sm mb-2 hover:text-orange-500 transition">{product.title}</h3>
        </Link>
        <div className="flex items-center gap-1 mb-2">
          <FiStar size={11} className="text-yellow-400" />
          <span className="text-xs font-bold">{product.rating}</span>
          <span className="text-xs text-gray-400">({product.reviewsCount} reviews)</span>
        </div>
        <div className="flex items-center gap-3 mb-3">
          <span className="font-black text-gray-900">₹{Number(product.price).toLocaleString()}</span>
          {product.originalPrice && (
            <span className="text-sm text-gray-400 line-through">₹{Number(product.originalPrice).toLocaleString()}</span>
          )}
          {disc >= 5 && <span className="text-xs font-bold text-green-600">{disc}% off</span>}
        </div>
        <div className="flex gap-2">
          <button onClick={onCart}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-xs font-bold transition hover:opacity-90"
            style={{ background: "linear-gradient(135deg, #ff6b35, #f7455d)" }}>
            <FiShoppingCart size={12} /> Add to Cart
          </button>
          <button onClick={onWishlist}
            className={`p-2.5 rounded-xl border-2 transition ${
              wishlisted ? "bg-red-50 border-red-300 text-red-500" : "border-gray-200 text-gray-400 hover:border-red-200"
            }`}>
            <FiHeart size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
