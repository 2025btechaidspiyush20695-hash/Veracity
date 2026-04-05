import React, { memo } from "react";
import { Link } from "react-router-dom";
import { FiHeart, FiShoppingCart, FiStar, FiEye } from "react-icons/fi";
import { IoMdGitCompare } from "react-icons/io";
import { useShop } from "../../context/ShopContext";

const Productitems = ({ id, image, images, brand, title, price, originalPrice, rating, reviews, delivery, sponsored, alt }) => {
  const { addToCart, toggleWishlist, isWishlisted, toggleCompare, isInCompare } = useShop();

  const imgSrc = image || (Array.isArray(images) && images.length ? images[0] : null) || "https://via.placeholder.com/300";
  const productObj = { id, images: images || [imgSrc], brand, title, price: Number(price), originalPrice: Number(originalPrice), rating, reviewsCount: reviews, delivery };
  const disc = originalPrice ? Math.round(((Number(originalPrice) - Number(price)) / Number(originalPrice)) * 100) : 0;
  const wishlisted = isWishlisted(id);
  const inCompare = isInCompare(id);

  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group relative">
      {sponsored && <span className="absolute top-2 left-2 z-10 text-[10px] font-bold bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">Sponsored</span>}

      <div className="relative overflow-hidden">
        <Link to={`/product/${id}`}>
          <img src={imgSrc} alt={alt || title} loading="lazy"
            className="w-full h-44 object-cover bg-gray-100 group-hover:scale-105 transition-transform duration-500" />
        </Link>
        {disc >= 5 && (
          <span className="absolute top-3 left-3 text-white text-xs font-black px-2.5 py-1 rounded-xl shadow"
            style={{ background: "linear-gradient(135deg, #ff6b35, #f7455d)" }}>-{disc}%</span>
        )}
        {/* Hover action bar */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 translate-x-10 group-hover:translate-x-0 transition-transform duration-300">
          <button onClick={() => toggleWishlist(productObj)}
            className={`w-8 h-8 rounded-xl shadow-md flex items-center justify-center transition-all ${wishlisted ? "bg-red-500 text-white" : "bg-white text-gray-400 hover:text-red-500"}`}>
            <FiHeart size={13} />
          </button>
          <button onClick={() => toggleCompare(productObj)}
            className={`w-8 h-8 rounded-xl shadow-md flex items-center justify-center transition-all ${inCompare ? "bg-indigo-500 text-white" : "bg-white text-gray-400 hover:text-indigo-500"}`}>
            <IoMdGitCompare size={13} />
          </button>
          <Link to={`/product/${id}`}
            className="w-8 h-8 rounded-xl shadow-md bg-white text-gray-400 hover:text-orange-500 flex items-center justify-center transition-all">
            <FiEye size={13} />
          </Link>
        </div>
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
        {delivery && <p className="text-xs text-green-600 font-medium mb-3">{delivery}</p>}
        <button onClick={() => addToCart(productObj)}
          className="w-full py-2.5 rounded-2xl text-white text-xs font-bold flex items-center justify-center gap-1.5 transition hover:opacity-90 active:scale-95"
          style={{ background: "linear-gradient(135deg, #ff6b35, #f7455d)" }}>
          <FiShoppingCart size={12} /> Add to Cart
        </button>
      </div>
    </div>
  );
};

export default memo(Productitems);
