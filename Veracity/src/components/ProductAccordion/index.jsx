import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiChevronDown } from "react-icons/fi";

export default function ProductAccordion({ sections = [] }) {
  const [open, setOpen] = useState(null);

  if (!sections || sections.length === 0) {
    return null;
  }

  return (
    <div className="glass-dark border border-white/5 rounded-[2rem] overflow-hidden">
      {sections.map((s, i) => (
        <div key={i} className="border-b border-white/5 last:border-0">
          <button 
            onClick={() => setOpen(open === i ? null : i)} 
            className="w-full text-left p-6 font-bold text-lg text-white flex justify-between items-center transition-colors hover:bg-white/5"
          >
            <span>{s.title}</span>
            <motion.div
              animate={{ rotate: open === i ? 180 : 0 }}
              transition={{ duration: 0.3 }}
            >
              <FiChevronDown className="text-gray-400" />
            </motion.div>
          </button>

          <AnimatePresence>
            {open === i && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="px-6 pb-6 text-gray-400 leading-relaxed text-sm">
                  {s.content}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}