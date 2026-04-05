import React, { memo } from "react";
import { Link } from "react-router-dom";
import { FiHeart, FiShoppingCart, FiStar } from "react-icons/fi";
import { useShop } from "../../context/ShopContext";

const ProductCarousel = ({ id, image, images, brand, title, price, originalPrice, rating, reviews, delivery, sponsored, alt }) => {
  const { addToCart, toggleWishlist, isWishlisted } = useShop();
  const imgSrc = image || (Array.isArray(images) && images.length ? images[0] : null) || "https://via.placeholder.com/300";
  const productObj = { id, images: images || [imgSrc], brand, title, price: Number(price), originalPrice: Number(originalPrice), rating, reviewsCount: reviews };
  const disc = originalPrice ? Math.round(((Number(originalPrice) - Number(price)) / Number(originalPrice)) * 100) : 0;
  const wishlisted = isWishlisted(id);

  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
      <div className="relative overflow-hidden">
        <Link to={`/product/${id}`}>
          <img src={imgSrc} alt={alt || title} loading="lazy"
            className="w-full h-44 object-cover bg-gray-100 group-hover:scale-105 transition-transform duration-500" />
        </Link>
        {disc >= 5 && (
          <span className="absolute top-3 left-3 text-white text-xs font-black px-2.5 py-1 rounded-xl"
            style={{ background: "linear-gradient(135deg, #ff6b35, #f7455d)" }}>-{disc}%</span>
        )}
        <button onClick={(e) => { e.preventDefault(); toggleWishlist(productObj); }}
          className={`absolute top-3 right-3 w-8 h-8 rounded-2xl shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all ${wishlisted ? "bg-red-500 text-white opacity-100" : "bg-white text-gray-400 hover:text-red-500"}`}>
          <FiHeart size={13} />
        </button>
      </div>
      <div className="p-4">
        {brand && <p className="text-[11px] text-orange-400 font-bold uppercase tracking-wider mb-1">{brand}</p>}
        <Link to={`/product/${id}`}>
          <h3 className="text-xs font-bold text-gray-900 mb-2 line-clamp-2 hover:text-orange-500 transition leading-snug min-h-8">{title}</h3>
        </Link>
        {rating != null && (
          <div className="flex items-center gap-1 mb-2">
            <FiStar size={10} className="text-yellow-400 fill-current" />
            <span className="text-xs font-bold text-gray-700">{rating}</span>
            {reviews && <span className="text-xs text-gray-400">({reviews})</span>}
          </div>
        )}
        <div className="flex items-center gap-2 mb-3">
          <span className="font-black text-gray-900 text-sm">₹{Number(price).toLocaleString()}</span>
          {originalPrice && <span className="text-xs text-gray-400 line-through">₹{Number(originalPrice).toLocaleString()}</span>}
        </div>
        <button onClick={() => addToCart(productObj)}
          className="w-full py-2.5 rounded-2xl text-white text-xs font-bold flex items-center justify-center gap-1.5 transition hover:opacity-90 active:scale-95"
          style={{ background: "linear-gradient(135deg, #ff6b35, #f7455d)" }}>
          <FiShoppingCart size={12} /> Add to Cart
        </button>
      </div>
    </div>
  );
};

export default memo(ProductCarousel);
