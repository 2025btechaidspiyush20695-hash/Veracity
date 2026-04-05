import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, EffectFade } from "swiper/modules";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

import saleImg from '../../assets/sale.png';
import techImg from '../../assets/tech.png';
import fashionImg from '../../assets/fashion.jpg';

const slides = [
  { img: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=2070", title: "Buy, Sell & Save\nWithin Your City", link: "/categories", cta: "Start Buying" },
  { img: "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?q=80&w=2080", title: "Upgrade Your\nTech & Gadgets", link: "/category/electronics", cta: "Explore Tech" },
  { img: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?q=80&w=2069", title: "Hostel & Study\nEssentials", link: "/category/hostel-essentials", cta: "List an Item" }
];

export default function HomeSlider() {
  return (
    <div className="w-full px-4 md:px-6 lg:px-8 pt-28 pb-4">
      <div className="rounded-[2.5rem] overflow-hidden relative shadow-2xl h-[450px] md:h-[600px] lg:h-[700px] border border-white/10 group">
        <Swiper
          modules={[Autoplay, Pagination, EffectFade]}
          spaceBetween={0}
          slidesPerView={1}
          effect="fade"
          loop={true}
          autoplay={{ delay: 5500, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          className="w-full h-full"
        >
          {slides.map((slide, index) => (
            <SwiperSlide key={index}>
              <div className="relative w-full h-full">
                <div className="absolute inset-0">
                  <img src={slide.img} alt="banner" className="w-full h-full object-cover scale-105 group-hover:scale-100 transition-transform duration-[8000ms] ease-out" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface-darker)] via-black/40 to-transparent mix-blend-multiply" />
                <div className="absolute inset-0 bg-black/20" />
                
                <div className="absolute inset-0 flex flex-col justify-end pb-20 md:pb-32 px-8 lg:px-16 max-w-7xl mx-auto z-10">
                  <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} viewport={{ once: true }}>
                    <span className="inline-block py-1.5 px-3 rounded-md bg-white/10 backdrop-blur-sm border border-white/20 text-white text-xs font-bold tracking-widest uppercase mb-4 shadow-xl">
                      Premium Marketplace
                    </span>
                    <h2 className="text-5xl md:text-7xl font-black text-white leading-[1.1] tracking-tight mb-8 drop-shadow-2xl whitespace-pre-line">
                      {slide.title}
                    </h2>
                    <Link to={slide.link} className="inline-flex items-center gap-2 bg-[var(--color-brand-orange)] hover:bg-orange-500 text-white px-8 py-4 rounded-xl font-bold transition-all hover:scale-105 active:scale-95 shadow-[0_10px_30px_rgba(255,107,53,0.3)] group/btn">
                      {slide.cta} <FiArrowRight className="group-hover/btn:translate-x-1 transition-transform" />
                    </Link>
                  </motion.div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
};