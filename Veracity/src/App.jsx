import React, { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import "./App.css";
import { ShopProvider } from "./context/ShopContext";
import { PageSkeleton } from "./components/ui/Skeleton";
import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";
import SEO from "./components/SEO";

import Header from "./components/Header";
import Footer from "./components/Footer";
import ChatBot from "./components/ChatBot";
import CookieConsent from "./components/CookieConsent";
import LoginPopup from "./components/LoginPopup";
import SearchModal from "./components/SearchModal";

// Lazy-loaded pages — only loaded when user navigates to them
const Home = lazy(() => import("./Pages/Home"));
const ProductListing = lazy(() => import("./Pages/ProductListing"));
const ProductDetails = lazy(() => import("./Pages/ProductDetails"));
const LoginPage = lazy(() => import("./Pages/Login"));
const CartPage = lazy(() => import("./Pages/Cart"));
const WishlistPage = lazy(() => import("./Pages/Wishlist"));
const ComparePage = lazy(() => import("./Pages/Compare"));
const HelpCenterPage = lazy(() => import("./Pages/HelpCenter"));
const OrderTrackingPage = lazy(() => import("./Pages/OrderTracking"));
const PaymentPage = lazy(() => import("./Pages/Payment"));
const CategoriesPage = lazy(() => import("./Pages/Categories"));
const CategoryListingPage = lazy(() => import("./Pages/CategoryListing"));
const MoodPage = lazy(() => import("./Pages/Mood"));
const SharedWishlistPage = lazy(() => import("./Pages/SharedWishlist"));
const Account = lazy(() => import("./Pages/Account"));
const Contact = lazy(() => import("./Pages/Contact"));
const About = lazy(() => import("./Pages/About"));
const FAQ = lazy(() => import("./Pages/FAQ"));
const ResetPasswordPage = lazy(() => import("./Pages/ResetPassword"));
const RewardsPage = lazy(() => import("./Pages/Rewards"));
const SellLanding = lazy(() => import("./Pages/SellLanding"));
const SellerRegistration = lazy(() => import("./Pages/SellerRegistration"));
const SellerDashboard = lazy(() => import("./Pages/SellerDashboard"));
const ReturnsExchangesPage = lazy(() => import("./Pages/ReturnsExchanges"));

const NotFound = () => <div className="min-h-screen bg-[var(--color-surface-darker)] flex flex-col gap-4 items-center justify-center text-white p-4 text-center">
  <h1 className="text-8xl font-black text-[var(--color-brand-orange)] drop-shadow-lg">404</h1>
  <p className="text-2xl font-bold">Page Not Found</p>
  <p className="text-gray-400">The page you are looking for might have been removed or is temporarily unavailable.</p>
</div>;

function App() {
  return (
    <HelmetProvider>
      <ShopProvider>
        <BrowserRouter>
          <SEO />
          <Header />
          <main className="min-h-[80vh] pt-28 pb-10">
            <Suspense fallback={<PageSkeleton />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
                <Route path="/register" element={<GuestRoute><LoginPage /></GuestRoute>} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                <Route path="/shared-wishlist" element={<SharedWishlistPage />} />
                <Route path="/compare" element={<ComparePage />} />
                <Route path="/help-center" element={<HelpCenterPage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/category/:categoryId" element={<CategoryListingPage />} />
                <Route path="/sell" element={<SellLanding />} />
                <Route path="/seller/register" element={<SellerRegistration />} />
                <Route path="/mood/:id" element={<MoodPage />} />
                <Route path="/search/:query" element={<CategoryListingPage />} />
                <Route path="/ProductListing" element={<ProductListing />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/about" element={<About />} />
                <Route path="/faq" element={<FAQ />} />
                <Route path="/returns-exchanges" element={<ReturnsExchangesPage />} />
                <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

                {/* Protected Routes — require authentication */}
                <Route path="/payment" element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} />
                <Route path="/order-tracking" element={<ProtectedRoute><OrderTrackingPage /></ProtectedRoute>} />
                <Route path="/account/*" element={<ProtectedRoute><Account /></ProtectedRoute>} />
                <Route path="/rewards" element={<ProtectedRoute><RewardsPage /></ProtectedRoute>} />
                <Route path="/seller/dashboard/*" element={<ProtectedRoute><SellerDashboard /></ProtectedRoute>} />

                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
          <CookieConsent />
          <LoginPopup />
          <SearchModal />
          <ChatBot />
        </BrowserRouter>
      </ShopProvider>
    </HelmetProvider>
  );
}

// Register PWA Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => { });
  });
}

export default App;
