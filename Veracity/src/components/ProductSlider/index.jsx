import React, { useMemo } from "react";
import PropTypes from "prop-types";

import "swiper/css";
import "swiper/css/navigation";
import { Navigation, A11y } from "swiper/modules";
import Productitems from "../Productitems";

import AdsBannerSlider from "../../components/AdsBannerSlider";
import { useShop } from "../../context/ShopContext";

const ProductSlider = () => {
  const { globalProducts: productsData } = useShop();

  const displayList = productsData;

  const swiperBreakpoints = {
    320: { slidesPerView: 1.2, spaceBetween: 8 },
    480: { slidesPerView: 2.2, spaceBetween: 10 },
    640: { slidesPerView: 3.2, spaceBetween: 12 },
    900: { slidesPerView: 4.2, spaceBetween: 14 },
    1100: { slidesPerView: 5, spaceBetween: 16 },
    1280: { slidesPerView: 6, spaceBetween: 16 }
  };

 const Row = ({products}) => (
  <div
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
      gap: "16px",
      paddingBottom: "12px"
    }}
  >
    {products.map((product) => (
      <Productitems
      
        key={product.id}
        id={product.id}
        image={product.images[0]}
        title={product.title}
        price={product.price}
        rating={product.rating}
        reviews={product.reviewsCount}
        brand={product.brand}
        delivery={product.delivery}
        sponsored={product.sponsored}
        alt={`${product.brand} product image`}
      />
    ))}
  </div>
);

const popularProducts = productsData.filter((p) => p.popular).length > 0 ? productsData.filter((p) => p.popular) : productsData.slice(0, 8);
const topdealsProducts = productsData.filter((p) => p.topdeals).length > 0 ? productsData.filter((p) => p.topdeals) : productsData.slice(-8);
const trendyProducts = productsData.filter((p) => p.trendy).length > 0 ? productsData.filter((p) => p.trendy) : productsData.filter(p => !p.popular).slice(0, 8);
const suggestedProducts = productsData.filter((p) => p.suggested).length > 0 ? productsData.filter((p) => p.suggested) : productsData.slice(0, 10).sort(() => 0.5 - Math.random());

console.log("popularProducts", popularProducts);
console.log("topdealsProducts", topdealsProducts);
console.log("trendyProducts", trendyProducts);
console.log("suggestedProducts", suggestedProducts);


  return (
    <div
      style={{
        background: "#fff",
        width: "calc(100% - 4cm)",   // important fix
        marginLeft: "2cm",
        marginRight: "2cm",
        paddingTop: "10px",
        paddingBottom: "10px"
      }}
    >
      
      {/* Row 1 */}
      <div style={{ marginBottom: 12 }}>
        <Row rowKey="row1" products={popularProducts}/>
        <AdsBannerSlider items={1} />
      </div>
       
      {/* Top Deals */}
       <div style={{ minWidth: 260, textAlign: "left", marginLeft:'-2cm'}}>
             <h2 style={{ fontSize: 20, fontWeight: 600 , marginLeft:'2cm' }}>Top Deals</h2>
             <p style={{ fontSize: 14, color: "#333" ,marginLeft:'2cm'}}>
              Score the lowest prices on Veracity
             </p>
           </div>

      {/* Row 2 */}
      <div style={{ marginBottom: 12 }}>
        <Row rowKey="row2" products={topdealsProducts}/>
      </div>

      {/* Top Trendy */}
      
       <div style={{ minWidth: 260, textAlign: "left" , marginLeft:'-2cm'}}>
             <h2 style={{ fontSize: 20, fontWeight: 600 , marginLeft:'2cm' }}>Top Trendy</h2>
             <p style={{ fontSize: 14, color: "#333" ,marginLeft:'2cm'}}>
              Handpicked styles and must-have picks this season — curated to keep
          you ahead of the trends.
             </p>
           </div>
      {/* Row 3 */}
      <div>
        <Row rowKey="row3" products={trendyProducts}/>
      </div>
      <AdsBannerSlider items={1} />
      {/* Suggested items */}
      
       <div style={{ minWidth: 260, textAlign: "left" , marginLeft:'-2cm'}}>
             <h2 style={{ fontSize: 20, fontWeight: 600 , marginLeft:'2cm' }}>Suggested Items</h2>
             <p style={{ fontSize: 14, color: "#333" ,marginLeft:'2cm'}}>
              Suggest the best items for you
             </p>
           </div>
      {/* Row 4 */}
      <div>
        <Row rowKey="row4" products={suggestedProducts}/>
      </div>
      
    </div>
  );
};

ProductSlider.propTypes = {};

export default ProductSlider;