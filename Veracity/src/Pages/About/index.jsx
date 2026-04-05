import React from 'react';
import { motion } from 'framer-motion';

export default function About() {
  return (
    <div className="min-h-screen bg-[var(--color-surface-darker)] text-white py-16 px-4 sm:px-8 overflow-hidden relative">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[var(--color-brand-orange)]/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-purple-500/10 blur-[120px] rounded-full pointer-events-none" />
      
      <div className="max-w-4xl mx-auto relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16 mt-8">
          <span className="inline-block glass text-[var(--color-brand-orange)] text-sm font-black px-4 py-1.5 rounded-full mb-6 tracking-widest border border-white/10 shadow-[0_0_15px_rgba(255,107,53,0.15)] uppercase">Our Story</span>
          <h1 className="text-5xl md:text-7xl font-black text-white leading-tight tracking-tight drop-shadow-lg mb-6">Redefining the <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-brand-orange)] to-pink-500">Digital Runways.</span></h1>
          <p className="text-xl text-gray-400 font-medium leading-relaxed max-w-2xl mx-auto">Veracity was founded on a simple principle: shopping online should feel just as premium, personal, and exciting as walking into an elite luxury boutique.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-12 mt-20">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="glass-dark p-10 rounded-[2rem] border border-white/5 block hover:bg-white/5 transition-colors">
            <h2 className="text-3xl font-black mb-4">Our Vision</h2>
            <p className="text-gray-400 leading-relaxed font-medium text-lg">We believe the future of retail is dynamic, highly personalized, and frictionless. By blending cutting-edge technology with high-end editorial design, we've created a platform that doesn't just sell products—it curates lifestyles.</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="glass-dark p-10 rounded-[2rem] border border-white/5 block hover:bg-white/5 transition-colors">
            <h2 className="text-3xl font-black mb-4">The Veracity Promise</h2>
            <p className="text-gray-400 leading-relaxed font-medium text-lg">Uncompromising quality. Intelligent curation. Unmatched speed. We rigorously vet every brand and partner on our platform to ensure that when you shop with Veracity, you're experiencing the absolute pinnacle of global retail.</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
