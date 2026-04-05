import { useState } from "react";
import { motion } from "framer-motion";

export default function ImageGallery({ images }) {
  const [active, setActive] = useState(images[0]);
  const [zoomStyle, setZoomStyle] = useState({});

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.target.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;

    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: "scale(2.5)",
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({
      transform: "scale(1)",
    });
  };

  return (
    <div className="flex flex-col-reverse sm:flex-row gap-4 sm:gap-6 h-full">
      {/* Thumbnails */}
      <div className="flex flex-col gap-4 sticky top-14 self-start">
        <div className="flex flex-col gap-4 max-h-[550px] overflow-y-auto pr-2 custom-scrollbar shrink-0">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(img)}
              className={`w-20 h-20 rounded-2xl overflow-hidden cursor-pointer border-2 transition-all duration-300 ${active === img ? 'border-(--color-brand-orange) scale-105 shadow-lg' : 'border-white/5 opacity-50 hover:opacity-100'}`}
            >
              <img src={img.startsWith('/uploads') ? `http://localhost:5000${img}` : img} className="w-full h-full object-contain drop-shadow-lg" />
            </button>
          ))}
        </div>
      </div>

      {/* Main Image with Zoom */}
      <div className="flex-1 relative group bg-white/5 rounded-4xl border border-white/10 overflow-hidden shadow-2xl">
        <div className="absolute inset-0 bg-linear-to-tr from-(--color-brand-orange)/5 to-transparent pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/5 blur-[100px] rounded-full pointer-events-none" />
        <motion.div
          key={active}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="overflow-hidden rounded-2xl cursor-zoom-in relative z-10 w-full flex items-center justify-center h-full"
        >
          <img
            src={active.startsWith('/uploads') ? `http://localhost:5000${active}` : active}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={zoomStyle}
            className="w-full max-h-[500px] object-contain transition-transform duration-200 ease-out drop-shadow-2xl"
          />
        </motion.div>
      </div>
    </div>
  );
}