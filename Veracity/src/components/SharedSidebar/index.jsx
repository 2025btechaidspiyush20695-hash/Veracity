import React, { useState } from "react";
import { FiSliders, FiChevronDown, FiChevronUp, FiX } from "react-icons/fi";

function Section({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-100 pb-5 mb-5 last:border-0 last:mb-0 last:pb-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between mb-3 group"
      >
        <span className="text-sm font-bold text-gray-800 group-hover:text-orange-500 transition">{title}</span>
        <span className="text-gray-400">{open ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}</span>
      </button>
      {open && <div>{children}</div>}
    </div>
  );
}

export default function SharedSidebar({ filters, setFilters, brands = [], priceRange = [0, 50000] }) {
  const clearAll = () =>
    setFilters({ priceMin: "", priceMax: "", rating: 0, brands: [], inStock: false, discount: 0 });

  const toggleBrand = (b) =>
    setFilters((p) => ({
      ...p,
      brands: p.brands.includes(b) ? p.brands.filter((x) => x !== b) : [...p.brands, b],
    }));

  const activeCount = [
    filters.priceMin || filters.priceMax ? 1 : 0,
    filters.rating > 0 ? 1 : 0,
    filters.brands.length,
    filters.inStock ? 1 : 0,
    filters.discount > 0 ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  return (
    <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 sticky top-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-black text-gray-900 flex items-center gap-2 text-base">
          <FiSliders className="text-orange-400" /> Filters
          {activeCount > 0 && (
            <span className="text-xs font-black text-white px-2 py-0.5 rounded-full"
              style={{ background: "linear-gradient(135deg, #ff6b35, #f7455d)" }}>
              {activeCount}
            </span>
          )}
        </h3>
        {activeCount > 0 && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1 text-xs text-orange-500 font-semibold hover:underline"
          >
            <FiX size={11} /> Clear All
          </button>
        )}
      </div>

      {/* Price Range */}
      <Section title="Price Range">
        <div className="space-y-2">
          {[[0, 500], [500, 1000], [1000, 3000], [3000, 10000], [10000, 50000]].map(([min, max]) => (
            <label key={`${min}-${max}`} className="flex items-center gap-2 cursor-pointer text-sm text-gray-600 hover:text-orange-500 transition">
              <input
                type="radio"
                name="priceRange"
                checked={
                  String(filters.priceMin) === String(min) &&
                  String(filters.priceMax) === String(max)
                }
                onChange={() => setFilters((p) => ({ ...p, priceMin: min, priceMax: max }))}
                className="w-4 h-4 accent-orange-500"
              />
              ₹{min.toLocaleString()} – ₹{max.toLocaleString()}
            </label>
          ))}
          <div className="pt-2 flex gap-2">
            <input
              type="number"
              placeholder="Min ₹"
              value={filters.priceMin}
              onChange={(e) => setFilters((p) => ({ ...p, priceMin: e.target.value }))}
              className="flex-1 px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-orange-400 transition"
            />
            <input
              type="number"
              placeholder="Max ₹"
              value={filters.priceMax}
              onChange={(e) => setFilters((p) => ({ ...p, priceMax: e.target.value }))}
              className="flex-1 px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-orange-400 transition"
            />
          </div>
        </div>
      </Section>

      {/* Customer Rating */}
      <Section title="Customer Rating">
        <div className="space-y-2">
          {[4, 3, 2].map((r) => (
            <label key={r} className="flex items-center gap-2 cursor-pointer text-sm">
              <input
                type="radio"
                name="rating"
                checked={filters.rating === r}
                onChange={() => setFilters((p) => ({ ...p, rating: r }))}
                className="w-4 h-4 accent-orange-500"
              />
              <span className="text-yellow-400">{"★".repeat(r)}{"☆".repeat(5 - r)}</span>
              <span className="text-gray-500 text-xs">& above</span>
            </label>
          ))}
          {filters.rating > 0 && (
            <button
              onClick={() => setFilters((p) => ({ ...p, rating: 0 }))}
              className="text-xs text-red-400 hover:underline"
            >
              Clear rating filter
            </button>
          )}
        </div>
      </Section>

      {/* Discount */}
      <Section title="Discount">
        <div className="space-y-2">
          {[10, 20, 30, 50].map((d) => (
            <label key={d} className="flex items-center gap-2 cursor-pointer text-sm text-gray-600">
              <input
                type="radio"
                name="discount"
                checked={filters.discount === d}
                onChange={() => setFilters((p) => ({ ...p, discount: d }))}
                className="w-4 h-4 accent-orange-500"
              />
              {d}% or more
            </label>
          ))}
          {filters.discount > 0 && (
            <button
              onClick={() => setFilters((p) => ({ ...p, discount: 0 }))}
              className="text-xs text-red-400 hover:underline"
            >
              Clear discount filter
            </button>
          )}
        </div>
      </Section>

      {/* Brand */}
      {brands.length > 0 && (
        <Section title="Brand">
          <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
            {brands.map((b) => (
              <label key={b} className="flex items-center gap-2 cursor-pointer text-sm text-gray-600 hover:text-orange-500 transition">
                <input
                  type="checkbox"
                  checked={filters.brands.includes(b)}
                  onChange={() => toggleBrand(b)}
                  className="w-4 h-4 rounded accent-orange-500"
                />
                {b}
              </label>
            ))}
          </div>
        </Section>
      )}

      {/* Availability */}
      <Section title="Availability" defaultOpen={false}>
        <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-600">
          <input
            type="checkbox"
            checked={filters.inStock}
            onChange={(e) => setFilters((p) => ({ ...p, inStock: e.target.checked }))}
            className="w-4 h-4 rounded accent-orange-500"
          />
          In Stock only
        </label>
      </Section>
    </div>
  );
}
