import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiRefreshCw, FiPackage, FiTruck, FiCheckCircle, FiAlertCircle,
  FiChevronDown, FiClock, FiShield, FiMessageSquare, FiPhone, FiMail,
  FiArrowRight, FiXCircle, FiDollarSign
} from "react-icons/fi";

const STEPS = [
  {
    icon: <FiPackage />,
    title: "1. Initiate Request",
    desc: "Go to My Orders → Select the item → Click 'Return' or 'Exchange'. Choose your reason and preferred resolution."
  },
  {
    icon: <FiTruck />,
    title: "2. Schedule Pickup",
    desc: "Our logistics partner will contact you within 24 hours to schedule a free doorstep pickup at your convenience."
  },
  {
    icon: <FiCheckCircle />,
    title: "3. Quality Check",
    desc: "Once we receive the item, our team inspects it within 1–2 business days to verify eligibility."
  },
  {
    icon: <FiDollarSign />,
    title: "4. Refund / Replacement",
    desc: "Approved returns get refunded in 5–7 business days. Exchanges ship within 3–5 business days."
  },
];

const ELIGIBLE = [
  "Product received is damaged or defective",
  "Wrong item delivered (different size, color, or model)",
  "Product is missing parts or accessories",
  "Item is materially different from listing description",
  "Sealed item still in original, unopened packaging",
  "Request submitted within 30 days of delivery",
];

const NOT_ELIGIBLE = [
  "Items used, worn, washed, or altered after delivery",
  "Products with removed tags, labels, or packaging",
  "Perishable goods (food, flowers, plants)",
  "Digital downloads, software licenses, or gift cards",
  "Undergarments, swimwear, and personal hygiene products",
  "Customized or personalized items made to order",
  "Items returned after the 30-day return window",
];

const FAQS = [
  {
    q: "How long do I have to return a product?",
    a: "You have 30 days from the date of delivery to initiate a return. After 30 days, we cannot offer a refund or exchange. Some categories like electronics have a shorter 10-day return window — check the product page for specifics."
  },
  {
    q: "Do I have to pay for return shipping?",
    a: "No! All returns and exchanges on Veracity include free pickup from your doorstep. Our logistics partner will collect the item at a time convenient for you. No shipping labels or packing needed — we handle everything."
  },
  {
    q: "How long does the refund take?",
    a: "Once we receive and verify your returned item, refunds are processed within 5–7 business days. UPI and wallet refunds are near-instant. Credit/debit card refunds may take an additional 3–5 business days depending on your bank."
  },
  {
    q: "Can I exchange for a different product?",
    a: "You can exchange for the same product in a different size or color (subject to availability). If you want a completely different product, we recommend returning the original for a refund and placing a new order."
  },
  {
    q: "What if my product arrives damaged?",
    a: "Report damaged items within 48 hours of delivery with photos. We'll immediately arrange a free replacement or full refund — no need to return the damaged item in most cases. Use the 'Report Damage' button in My Orders."
  },
  {
    q: "Can I cancel a return request?",
    a: "Yes, you can cancel a return request anytime before the pickup is completed. Go to My Orders → Select the return → Click 'Cancel Return Request'. Once the item is picked up, cancellation is no longer possible."
  },
];

const REFUND_METHODS = [
  { method: "Original Payment (UPI/Card)", timeline: "5–7 business days", icon: <FiDollarSign /> },
  { method: "Veracity Wallet Credits", timeline: "Instant", icon: <FiCheckCircle /> },
  { method: "Bank Transfer", timeline: "7–10 business days", icon: <FiClock /> },
];

export default function ReturnsExchangesPage() {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div className="min-h-screen bg-[var(--color-surface-darker)] text-white relative pt-20 pb-20">
      {/* Background Glows */}
      <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-emerald-500/8 blur-[180px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-[var(--color-brand-orange)]/8 blur-[150px] rounded-full pointer-events-none" />

      {/* Hero */}
      <div className="pt-20 pb-16 px-4 text-center relative z-10 border-b border-white/5 bg-black/40">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 px-4 py-2 rounded-full text-emerald-400 text-xs font-black uppercase tracking-widest border border-emerald-500/20 mb-6">
            <FiRefreshCw size={14} /> Returns & Exchanges
          </div>
          <h1 className="text-5xl md:text-6xl font-black text-white mb-6 tracking-tight">
            Hassle-Free Returns
          </h1>
          <p className="text-gray-400 text-lg mb-4 max-w-2xl mx-auto">
            Changed your mind? No worries. Veracity offers a <span className="text-white font-bold">30-day return policy</span> with free doorstep pickup, no questions asked.
          </p>
        </motion.div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-16 relative z-10">

        {/* How It Works */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="mb-20">
          <h2 className="text-2xl font-black text-white mb-10 flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400"><FiRefreshCw size={16} /></span>
            How It Works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.1 }}
                className="relative glass-dark rounded-3xl p-8 border border-white/5 hover:bg-white/5 hover:border-white/20 transition-all group text-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-3xl text-emerald-400 mx-auto mb-6 border border-emerald-500/20 group-hover:scale-110 transition-transform">
                  {s.icon}
                </div>
                <h3 className="text-lg font-black text-white mb-3">{s.title}</h3>
                <p className="text-sm text-gray-400 font-medium leading-relaxed">{s.desc}</p>
                {i < STEPS.length - 1 && (
                  <div className="hidden lg:flex absolute top-1/2 -right-3 transform -translate-y-1/2 text-gray-600">
                    <FiArrowRight size={20} />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Eligibility */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mb-20">
          <h2 className="text-2xl font-black text-white mb-10 flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400"><FiShield size={16} /></span>
            Eligibility Criteria
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Eligible */}
            <div className="glass-dark rounded-3xl p-8 border border-emerald-500/20">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <FiCheckCircle size={20} />
                </div>
                <h3 className="text-xl font-black text-emerald-400">Eligible for Return</h3>
              </div>
              <ul className="space-y-4">
                {ELIGIBLE.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-gray-300 font-medium">
                    <FiCheckCircle className="text-emerald-400 mt-0.5 shrink-0" size={16} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Not Eligible */}
            <div className="glass-dark rounded-3xl p-8 border border-red-500/20">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center text-red-400">
                  <FiXCircle size={20} />
                </div>
                <h3 className="text-xl font-black text-red-400">Not Eligible</h3>
              </div>
              <ul className="space-y-4">
                {NOT_ELIGIBLE.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-gray-300 font-medium">
                    <FiXCircle className="text-red-400 mt-0.5 shrink-0" size={16} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Refund Timeline */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="mb-20">
          <h2 className="text-2xl font-black text-white mb-10 flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400"><FiClock size={16} /></span>
            Refund Timeline
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {REFUND_METHODS.map((r) => (
              <div key={r.method} className="glass-dark rounded-3xl p-8 border border-white/5 hover:bg-white/5 transition-all text-center group">
                <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-2xl text-emerald-400 mx-auto mb-5 group-hover:scale-110 group-hover:bg-emerald-500/20 transition-all">
                  {r.icon}
                </div>
                <h3 className="text-lg font-black text-white mb-2">{r.method}</h3>
                <p className="text-sm font-bold text-emerald-400">{r.timeline}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* FAQs */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mb-20">
          <h2 className="text-2xl font-black text-white mb-8 flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400"><FiMessageSquare size={16} /></span>
            Frequently Asked Questions
          </h2>
          <div className="grid gap-4">
            {FAQS.map((faq, i) => (
              <div key={i} className={`glass-dark rounded-2xl border transition-all overflow-hidden ${openFaq === i ? 'border-emerald-500/50 bg-white/5' : 'border-white/5 hover:border-white/20 hover:bg-white/[0.02]'}`}>
                <button
                  className="w-full flex items-center justify-between p-6 text-left"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span className="font-bold text-white text-lg">{faq.q}</span>
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform shrink-0 ml-4 ${openFaq === i ? 'bg-emerald-500/20 text-emerald-400 rotate-180' : 'bg-white/5 text-gray-400'}`}>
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
        </motion.div>

        {/* CTA / Contact Support */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <h2 className="text-3xl font-black text-white mb-8">Need More Help?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              {
                icon: <FiMessageSquare size={28} />,
                title: "Live Chat",
                desc: "Get instant help from our returns specialist team.",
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
                title: "Email",
                desc: "returns@veracity.com — we reply within 24 hours.",
                action: "Send Email",
                link: "/contact"
              },
            ].map((c) => (
              <div key={c.title} className="glass-dark rounded-3xl p-8 border border-white/5 text-center flex flex-col items-center group hover:bg-white/5 transition-colors">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-emerald-800/5 text-emerald-400 flex items-center justify-center mb-6 border border-emerald-500/20 group-hover:scale-110 transition-transform shadow-lg shadow-emerald-500/10">
                  {c.icon}
                </div>
                <h3 className="text-xl font-black text-white mb-3">{c.title}</h3>
                <p className="text-sm text-gray-400 mb-8 font-medium flex-1">{c.desc}</p>
                <Link
                  to={c.link}
                  className="w-full py-3.5 rounded-xl text-white text-sm font-bold transition-all border border-white/10 hover:bg-white/10 bg-white/5 block"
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
