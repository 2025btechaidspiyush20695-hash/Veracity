import React from "react";

/**
 * Reusable skeleton loading component with shimmer animation.
 * Variants: text, card, image, avatar, product-card
 */

const shimmerStyle = {
  background: "linear-gradient(90deg, rgba(255,255,255,0.03) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.03) 75%)",
  backgroundSize: "200% 100%",
  animation: "shimmer 1.5s infinite ease-in-out",
};

export function Skeleton({ variant = "text", width, height, className = "", count = 1 }) {
  const baseClass = "rounded-lg";

  const variants = {
    text: { width: width || "100%", height: height || "14px", borderRadius: "8px" },
    title: { width: width || "60%", height: height || "24px", borderRadius: "10px" },
    card: { width: width || "100%", height: height || "200px", borderRadius: "20px" },
    image: { width: width || "100%", height: height || "200px", borderRadius: "16px" },
    avatar: { width: width || "48px", height: height || "48px", borderRadius: "50%" },
    button: { width: width || "120px", height: height || "44px", borderRadius: "12px" },
    "product-card": { width: width || "100%", height: height || "320px", borderRadius: "24px" },
  };

  const style = { ...shimmerStyle, ...variants[variant] };

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`${baseClass} ${className}`} style={style} />
      ))}
    </>
  );
}

/** Full product card skeleton */
export function ProductCardSkeleton() {
  return (
    <div className="glass-dark rounded-3xl p-4 border border-white/5 space-y-3">
      <Skeleton variant="image" height="180px" />
      <Skeleton variant="text" width="75%" />
      <Skeleton variant="text" width="50%" />
      <div className="flex justify-between items-center pt-2">
        <Skeleton variant="text" width="30%" height="20px" />
        <Skeleton variant="button" width="80px" height="36px" />
      </div>
    </div>
  );
}

/** Full page loading skeleton */
export function PageSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--color-surface-darker)] flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 border-3 border-white/10 border-t-[var(--color-brand-orange)] rounded-full animate-spin mx-auto" />
        <p className="text-gray-500 font-bold text-sm animate-pulse">Loading...</p>
      </div>
    </div>
  );
}

/** Order card skeleton */
export function OrderSkeleton() {
  return (
    <div className="glass-dark rounded-2xl p-6 border border-white/5 space-y-4">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <Skeleton variant="text" width="160px" height="20px" />
          <Skeleton variant="text" width="200px" />
        </div>
        <Skeleton variant="button" width="100px" height="36px" />
      </div>
    </div>
  );
}

/** Inject shimmer keyframes into document head */
if (typeof document !== "undefined") {
  const styleEl = document.getElementById("skeleton-shimmer");
  if (!styleEl) {
    const s = document.createElement("style");
    s.id = "skeleton-shimmer";
    s.textContent = `@keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }`;
    document.head.appendChild(s);
  }
}
