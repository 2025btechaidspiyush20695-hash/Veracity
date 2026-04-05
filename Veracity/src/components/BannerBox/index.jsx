import React from "react";
import { Link } from 'react-router-dom';

const BannerBox = (props) => {
    return (
        <>
            {/* Used props.link so the link actually goes to the destination provided */}
            <Link to={props.link || "/"}>
                <div className="box bannerBox">
                    <img src={props.img} className=" transition-all group-hover:scale-105" style={{height:'5cm', width:'40cm', marginTop:'0.5cm',marginBottom:'0.5cm'}} alt="Banner" />
                </div>
            </Link>
           
        </>
    );
}

export default BannerBox;