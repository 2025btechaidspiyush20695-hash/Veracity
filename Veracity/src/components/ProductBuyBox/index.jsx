import React, { useMemo, useState } from "react"; 
import PropTypes from "prop-types"; 
import RatingStars from "../RatingStars"; 
import QuantitySelector from "../QuantitySelector"; 
import { Heart, Truck, ShieldCheck, Tag, ShoppingCart } from "lucide-react";

export default function ProductBuyBox({ 
  product, 
  onAddToCart, 
  onBuyNow, 
  onToggleWishlist 
}) 
{ const [selectedColor, setSelectedColor] = 
  useState(product?.colors?.[0] ?? null); 
  
const [quantity, setQuantity] = useState(1);

const isOutOfStock = product?.stock === 0;

const discountPercent = useMemo(() => { 
  if (!product?.originalPrice) 
    return null; const diff = product.originalPrice - product.price; 
  return Math.round((diff / product.originalPrice) * 100); }, [product]);

const handleAddToCart = () => { if (isOutOfStock) return; 
  onAddToCart?.({ productId: product.id, quantity, selectedColor }); };

const handleBuyNow = () => { if (isOutOfStock) return; 
  onBuyNow?.({ productId: product.id, quantity, selectedColor }); };

const handleWishlist = () => { 
  onToggleWishlist?.(product.id); 
};

return ( 

<aside className="bg-white p-6 border rounded-2xl sticky top-24 shadow-lg w-full max-w-md">

{/* Title & Rating */}
  <h1 className="text-2xl font-semibold leading-tight text-gray-900">{product.title}</h1>

  <div className="flex items-center gap-3 mt-3">
    <RatingStars rating={product.rating} />
    <span className="text-sm text-gray-500">{product.reviewCount ?? 0} reviews</span>
  </div>

  {/* Price block */}
  <div className="mt-5 flex items-end gap-4">
    <div>
      <div className="text-3xl font-bold text-gray-900">₹{product.price}</div>
      {product.originalPrice && (
        <div className="flex items-center gap-2 mt-1 text-sm">
          <span className="text-gray-400 line-through">₹{product.originalPrice}</span>
          {discountPercent !== null && (
            <span className="bg-green-100 text-green-700 text-xs font-medium px-2 py-0.5 rounded">{discountPercent}% OFF</span>
          )}
        </div>
      )}
    </div>

    {product.tagline && (
      <div className="ml-auto flex items-center gap-2 text-sm text-gray-500">
        <Tag size={16} />
        <span>{product.tagline}</span>
      </div>
    )}
  </div>

  {/* Stock / Badge */}
  <div className="mt-4 flex items-center gap-3 text-sm">
    <div className={`px-2 py-1 rounded-md text-sm font-medium ${isOutOfStock ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
      {isOutOfStock ? 'Out of stock' : `In stock • ${product.stock ?? 'Many'}`}
    </div>

    <div className="flex items-center gap-2 text-gray-500">
      <ShieldCheck size={16} />
      <span>Secure checkout</span>
    </div>
  </div>

  {/* Variants - Color (keyboard accessible) */}
  {product.colors?.length > 0 && (
    <div className="mt-6">
      <h3 className="font-medium mb-2 text-gray-700">Color</h3>

      <div role="radiogroup" aria-label="Choose color" className="flex gap-2 flex-wrap">
        {product.colors.map((color) => {
          const active = selectedColor === color;
          return (
            <button
              key={color}
              role="radio"
              aria-checked={active}
              onClick={() => setSelectedColor(color)}
              className={`px-3 py-1 rounded-lg border transition focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-300 text-sm ${
                active ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-800 hover:border-gray-400'
              }`}
            >
              {color}
            </button>
          );
        })}
      </div>
    </div>
  )}

  {/* Quantity selector (controlled) */}
  <div className="mt-6">
    <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
    <QuantitySelector value={quantity} onChange={(q) => setQuantity(q)} max={product.stock ?? 10} />
  </div>

  {/* Primary actions */}
  <div className="mt-6 grid gap-3">
    <button
      onClick={handleAddToCart}
      disabled={isOutOfStock}
      className={`w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg font-semibold transition ${isOutOfStock ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-orange-500 hover:bg-orange-600 text-white'}`}
      aria-disabled={isOutOfStock}
    >
      <ShoppingCart size={16} /> Add to cart
    </button>

    <button
      onClick={handleBuyNow}
      disabled={isOutOfStock}
      className={`w-full py-3 rounded-lg font-semibold transition ${isOutOfStock ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 text-white'}`}
    >
      Buy now
    </button>

    <button
      onClick={handleWishlist}
      className="w-full border py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-50"
    >
      <Heart size={18} /> Add to wishlist
    </button>
  </div>

  {/* Delivery & trust */}
  <div className="mt-6 pt-4 border-t text-sm text-gray-600 space-y-2">
    <div className="flex items-center gap-2">
      <Truck size={16} />
      <span>Free delivery in 3–5 days</span>
    </div>

    <div className="flex items-center gap-2">
      <ShieldCheck size={16} />
      <span>7-day easy returns</span>
    </div>
  </div>

</aside>

); }

ProductBuyBox.propTypes = { 
  product: PropTypes.shape({ 
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired, 
    title: PropTypes.string.isRequired, 
    price: PropTypes.number.isRequired, 
    originalPrice: PropTypes.number, 
    rating: PropTypes.number, 
    reviewCount: PropTypes.number, 
    colors: PropTypes.arrayOf(PropTypes.string), 
    stock: PropTypes.number, tagline: PropTypes.string, }).isRequired, 
    onAddToCart: PropTypes.func, onBuyNow: PropTypes.func, 
    onToggleWishlist: PropTypes.func, 
  };