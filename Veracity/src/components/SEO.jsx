import React from "react";
import { Helmet } from "react-helmet-async";

/**
 * Reusable SEO component for setting page-level meta tags.
 * Usage: <SEO title="Cart" description="Review your shopping cart" />
 */
export default function SEO({ 
  title = "Veracity", 
  description = "Where style meets authenticity. Premium curated marketplace for fashion, electronics & more",
  keywords = "",
  image = "",
  url = ""
}) {
  const fullTitle = title === "Veracity" ? title : `${title} | Veracity`;
  
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      
      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      {url && <meta property="og:url" content={url} />}
      {image && <meta property="og:image" content={image} />}
      
      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      {image && <meta name="twitter:image" content={image} />}
    </Helmet>
  );
}
