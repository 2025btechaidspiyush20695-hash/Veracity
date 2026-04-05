import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch, FiPackage, FiRefreshCw, FiCreditCard, FiShield,
  FiMessageSquare, FiPhone, FiMail, FiChevronDown, FiChevronUp,
  FiTruck, FiUser, FiStar, FiSettings
} from "react-icons/fi";

const TOPICS = [
  { icon: <FiPackage />, label: "Orders & Tracking" },
  { icon: <FiRefreshCw />, label: "Returns & Refunds" },
  { icon: <FiCreditCard />, label: "Payments & Billing" },
  { icon: <FiTruck />, label: "Delivery Issues" },
  { icon: <FiUser />, label: "Account & Profile" },
  { icon: <FiShield />, label: "Security & Privacy" },
  { icon: <FiStar />, label: "Rewards & Points" },
  { icon: <FiSettings />, label: "App & Technical" },
];

const FAQS = [
  {
    q: "How do I track my order?",
    a: "Go to 'Order Tracking' in the top navigation bar, enter your Order ID and email address. You'll see real-time updates including dispatch, in-transit, and delivery status. You can also find order details in My Orders under your account profile."
  },
  {
    q: "What is the return policy?",
    a: "We offer a 30-day hassle-free return policy for most products. Items must be unused, in original packaging with all tags intact. Some categories like perishables, personal care, and digital downloads are non-returnable. Initiate a return from My Orders → Select Order → Return/Replace."
  },
  {
    q: "How long does delivery take?",
    a: "Standard delivery takes 2-5 business days. Express delivery (same-day or next-day) is available in select cities for orders placed before 12 PM. Check delivery estimates on the product page before ordering."
  },
  {
    q: "What payment methods are accepted?",
    a: "We accept UPI (GPay, PhonePe, Paytm), all major debit/credit cards, net banking, EMI (0% for 3/6/9 months on orders above ₹3,000), Buy Now Pay Later (Simpl, LazyPay), and Cash on Delivery up to ₹10,000."
  },
  {
    q: "How do I cancel an order?",
    a: "You can cancel an order within 30 minutes of placing it from My Orders → Select Order → Cancel. After 30 minutes, cancellation depends on the fulfilment stage. If the item has already shipped, initiate a return once delivered."
  },
  {
    q: "How does the rewards program work?",
    a: "Earn 1 ShopPoint per ₹10 spent. Bonus points for reviews, referrals, and eco-friendly purchases. 100 ShopPoints = ₹1 discount on future orders. Points expire after 12 months from the date earned."
  },
  {
    q: "Is my payment information secure?",
    a: "Yes. We use 256-bit SSL encryption and are PCI-DSS compliant. We never store your full card details. All transactions are processed through certified payment gateways with 3D Secure authentication."
  },
  {
    q: "How do I contact seller support?",
    a: "To report a seller issue, go to the product page → Seller Name → Contact Seller. For dispute resolution, contact our support team directly. We mediate and resolve most seller disputes within 5 business days."
  },
];

export default function HelpCenterPage() {
  const [search, setSearch] = useState("");
  const [openFaq, setOpenFaq] = useState(null);

  const filtered = FAQS.filter(
    (f) =>
      f.q.toLowerCase().includes(search.toLowerCase()) ||
      f.a.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[var(--color-surface-darker)] text-white relative pt-20 pb-20">
      {/* Background Glows */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[var(--color-brand-orange)]/10 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-[var(--color-brand-red)]/10 blur-[150px] rounded-full pointer-events-none" />

      {/* Hero */}
      <div className="pt-20 pb-16 px-4 text-center relative z-10 border-b border-white/5 bg-black/40">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-[var(--color-brand-orange)]/10 px-4 py-2 rounded-full text-[var(--color-brand-orange)] text-xs font-black uppercase tracking-widest border border-[var(--color-brand-orange)]/20 mb-6">
            <FiShield size={14} /> Knowledge Base
          </div>
          <h1 className="text-5xl md:text-6xl font-black text-white mb-6 tracking-tight">How can we help?</h1>
          <p className="text-gray-400 text-lg mb-10">
            Search our premium knowledge base or browse categories below. Our concierge team is here 24/7.
          </p>
          
          <div className="relative max-w-2xl mx-auto">
            <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
              <FiSearch className="text-gray-500 size-6" />
            </div>
            <input
              type="text"
              placeholder="Search for orders, returns, payments..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-16 pr-8 py-5 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:border-[var(--color-brand-orange)] transition-all font-medium text-lg shadow-2xl backdrop-blur-md"
            />
          </div>
        </motion.div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-16 relative z-10">
        {/* Topic cards */}
        {!search && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="mb-20">
            <h2 className="text-2xl font-black text-white mb-8 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-[var(--color-brand-orange)]/20 flex items-center justify-center text-[var(--color-brand-orange)]"><FiPackage size={16} /></span>
              Browse by Topic
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {TOPICS.map((t, i) => (
                <motion.button
                  key={t.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + (i * 0.05) }}
                  className="flex flex-col items-center justify-center gap-4 p-6 glass-dark rounded-3xl border border-white/5 hover:bg-white/5 hover:border-white/20 transition-all group"
                >
                  <div className="w-14 h-14 rounded-2xl bg-white/5 flex flex-col items-center justify-center text-2xl text-white group-hover:scale-110 group-hover:bg-[var(--color-brand-orange)]/20 group-hover:text-[var(--color-brand-orange)] transition-all">
                    {t.icon}
                  </div>
                  <span className="text-sm font-bold text-gray-300 group-hover:text-white transition-colors">{t.label}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {/* FAQ */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mb-20">
          <h2 className="text-2xl font-black text-white mb-8 flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-[var(--color-brand-orange)]/20 flex items-center justify-center text-[var(--color-brand-orange)]"><FiMessageSquare size={16} /></span>
            {search ? "Search Results" : "Frequently Asked Questions"}
          </h2>
          
          {filtered.length === 0 ? (
             <div className="text-center py-16 glass-dark rounded-3xl border border-white/5">
                <FiSearch size={48} className="mx-auto mb-4 text-gray-500" />
                <h3 className="text-xl font-bold text-white mb-2">No results found</h3>
                <p className="text-gray-400">We couldn't find any help topics matching "{search}". Try another keyword or contact support.</p>
             </div>
          ) : (
            <div className="grid gap-4">
              {filtered.map((faq, i) => (
                <div key={i} className={`glass-dark rounded-2xl border transition-all overflow-hidden ${openFaq === i ? 'border-[var(--color-brand-orange)]/50 bg-white/5' : 'border-white/5 hover:border-white/20 hover:bg-white/[0.02]'}`}>
                  <button
                    className="w-full flex items-center justify-between p-6 text-left"
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  >
                    <span className="font-bold text-white text-lg">{faq.q}</span>
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform shrink-0 ml-4 ${openFaq === i ? 'bg-[var(--color-brand-orange)]/20 text-[var(--color-brand-orange)] rotate-180' : 'bg-white/5 text-gray-400'}`}>
                      <FiChevronDown />
                    </span>
                  </button>
                  <AnimatePresence>
                    {openFaq === i && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="px-6 pb-6 text-gray-400 leading-relaxed font-medium">
                        <div className="pt-4 border-t border-white/5">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Contact */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <div className="inline-flex items-center gap-2 bg-[var(--color-brand-orange)]/10 px-4 py-2 rounded-full text-[var(--color-brand-orange)] text-xs font-black uppercase tracking-widest border border-[var(--color-brand-orange)]/20 mb-6">
            <FiPhone size={14} /> Concierge
          </div>
          <h2 className="text-3xl font-black text-white mb-8">Still need help?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              {
                icon: <FiMessageSquare size={28} />,
                title: "Live Chat",
                desc: "Available 24/7. Average reply time: 2 minutes.",
                action: "Start Chat",
                link: "/contact"
              },
              {
                icon: <FiPhone size={28} />,
                title: "Call Us",
                desc: "Mon–Sat, 9 AM – 9 PM. 1800-123-4567 (toll-free).",
                action: "Call Now",
                link: "/contact"
              },
              {
                icon: <FiMail size={28} />,
                title: "Email Support",
                desc: "We reply within 24 hours on business days.",
                action: "Send Email",
                link: "/contact"
              },
            ].map((c) => (
              <div key={c.title} className="glass-dark rounded-3xl p-8 border border-white/5 text-center flex flex-col items-center group hover:bg-white/5 transition-colors">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--color-brand-orange)]/20 to-[var(--color-brand-red)]/5 text-[var(--color-brand-orange)] flex items-center justify-center mb-6 border border-[var(--color-brand-orange)]/20 group-hover:scale-110 transition-transform shadow-lg shadow-[var(--color-brand-orange)]/10">
                  {c.icon}
                </div>
                <h3 className="text-xl font-black text-white mb-3">{c.title}</h3>
                <p className="text-sm text-gray-400 mb-8 font-medium flex-1">{c.desc}</p>
                <Link
                  to={c.link}
                  className="w-full py-3.5 rounded-xl text-white text-sm font-bold transition-all border border-white/10 hover:bg-white/10 bg-white/5"
                >
                  {c.action}
                </Link>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
