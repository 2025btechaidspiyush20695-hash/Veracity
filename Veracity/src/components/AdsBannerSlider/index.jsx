import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";  
import { Navigation } from "swiper/modules";  
import "swiper/css";  
import "swiper/css/navigation"; 
import BannerBox from "../BannerBox";

const AdsBannerSlider = (props) => { // Added 'props' here
    return (
        <>
            <div className="py-5 w-full">
                <Swiper
                    // Added a fallback (3) in case props.items is undefined
                    slidesPerView={props.items || 3} 
                    spaceBetween={10}
                    navigation={true}
                    modules={[Navigation]}
                    className="mySwiper"
                >
                    <SwiperSlide>
                        <BannerBox img={"https://rukminim2.flixcart.com/fk-p-flap/1570/350/image/72e6940f16ef3419.png?q=80"} link={'/'}/>
                    </SwiperSlide>
                    <SwiperSlide>
                        <BannerBox img={"https://rukminim2.flixcart.com/fk-p-flap/700/340/image/9a26cef43f132454.png?q=60"} link={'/'}/>
                    </SwiperSlide>
                    {/* Add more SwiperSlides here as needed */}
                </Swiper>
            </div>
        </>
    );
};

export default AdsBannerSlider;