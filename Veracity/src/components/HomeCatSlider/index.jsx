import React, { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { Link } from "react-router-dom";

import fashionImg from '../../assets/fashion.jpg';
import techImg from '../../assets/tech.png';
import homeAppliancesImg from '../../assets/homeappliances.jpg';
import furnitureImg from '../../assets/furniture.jpg';
import beautyImg from '../../assets/beauty.jpg';
import watchImg from '../../assets/watch.png';
import saleImg from '../../assets/sale.png';
import stationaryImg from '../../assets/stationary.png';

const categories = [
  { title: "Books", img: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=600", link: "/search/books" },
  { title: "Notes", img: "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&q=80&w=600", link: "/search/notes" },
  { title: "Electronics", img: "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&q=80&w=600", link: "/search/electronics" },
  { title: "Stationery", img: "https://images.unsplash.com/photo-1550989460-0adf9ea622e2?auto=format&fit=crop&q=80&w=600", link: "/search/stationery" },
  { title: "Hostel Needs", img: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&q=80&w=600", link: "/search/hostel-essentials" },
  { title: "Cycles", img: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&q=80&w=600", link: "/search/cycles" },
  { title: "Accessories", img: "https://images.unsplash.com/photo-1523206489230-c012c64b2b48?auto=format&fit=crop&q=80&w=600", link: "/search/accessories" },
];

export default function HomeCatSlider() {
  const swiperRef = useRef(null);

  return (
    <section className="py-6 px-4 md:px-6 lg:px-8 border-b border-[#232f3e] bg-[#0f1111]" aria-label="shop categories">
      <div className="max-w-[1600px] mx-auto relative group flex items-center gap-4">
        <Swiper
          modules={[Navigation, Autoplay]}
          onSwiper={(swiper) => (swiperRef.current = swiper)}
          slidesPerView={3.5}
          loop={false}
          spaceBetween={16}
          navigation={false} 
          autoplay={{ delay: 3500, disableOnInteraction: false }}
          breakpoints={{
            480: { slidesPerView: 4.5, spaceBetween: 16 },
            640: { slidesPerView: 5.5, spaceBetween: 20 },
            768: { slidesPerView: 6.5, spaceBetween: 24 },
            1024: { slidesPerView: 7.5, spaceBetween: 24 },
            1280: { slidesPerView: 9.5, spaceBetween: 24 },
          }}
          className="w-full"
        >
          {categories.map((item, index) => (
            <SwiperSlide key={index}>
              <Link to={item.link} className="flex flex-col items-center gap-3 group/item touch-manipulation pt-2 pb-2">
                <div className="w-[72px] h-[72px] sm:w-[84px] sm:h-[84px] lg:w-[110px] lg:h-[110px] rounded-full overflow-hidden border-[3px] border-transparent group-hover/item:border-[var(--color-brand-orange)] transition-all bg-[#232f3e] shadow-sm group-hover/item:shadow-[0_4px_15px_rgba(255,107,53,0.15)]">
                  <img src={item.img} alt={item.title} className="w-full h-full object-cover group-hover/item:scale-105 transition-transform duration-300" loading="lazy" />
                </div>
                <h3 className="text-[12px] sm:text-[14px] font-bold text-gray-300 group-hover/item:text-white transition-colors tracking-tight text-center">
                  {item.title}
                </h3>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};