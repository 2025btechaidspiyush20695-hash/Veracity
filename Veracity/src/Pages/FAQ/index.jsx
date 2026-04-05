import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronDown } from 'react-icons/fi';

const faqs = [
  { q: "How fast is your premium delivery?", a: "For eligible items and locations, we offer guaranteed same-day and next-day delivery. Standard express delivery takes 2-3 business days globally." },
  { q: "What is your return policy?", a: "We offer a white-glove 30-day return experience. Items must be unworn, in their original packaging, with all tags attached. Returns are always free for members." },
  { q: "Do you ship internationally?", a: "Yes, Veracity ships to over 150 countries worldwide. International shipping rates and delivery times are calculated at checkout, inclusive of all expected duties and taxes." },
  { q: "How do I become a Veracity Member?", a: "Membership is currently by invitation or requires a minimum annual spend. However, simply creating an account unlocks baseline perks like wishlisting and exclusive drop alerts." },
  { q: "Are all products authentic?", a: "Absolutely. We source all our items directly from brands or authorized premium distributors. Every item on Veracity is 100% authentic, guaranteed." },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="min-h-screen bg-[var(--color-surface-darker)] text-white py-16 px-4 sm:px-8 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[var(--color-brand-orange)]/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-3xl mx-auto relative z-10 pt-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <h1 className="text-5xl font-black text-white tracking-tight mb-4">Frequently Asked Questions.</h1>
          <p className="text-xl text-gray-400 font-medium">Everything you need to know about the Veracity experience.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="glass-dark border border-white/5 rounded-2xl overflow-hidden hover:border-white/10 transition-colors">
              <button 
                onClick={() => setOpenIndex(index === openIndex ? -1 : index)}
                className="w-full flex items-center justify-between p-6 text-left"
              >
                <span className="font-bold text-lg">{faq.q}</span>
                <FiChevronDown className={`shrink-0 text-[var(--color-brand-orange)] transition-transform duration-300 ${index === openIndex ? 'rotate-180' : ''}`} size={24} />
              </button>
              <AnimatePresence>
                {index === openIndex && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }} 
                    animate={{ height: "auto", opacity: 1 }} 
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <div className="px-6 pb-6 text-gray-400 font-medium leading-relaxed mt-[-8px]">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
