import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiCheckCircle, FiLayout, FiTrendingUp, FiShoppingBag, FiBarChart2 } from 'react-icons/fi';

const SellLanding = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const features = [
    {
      icon: <FiLayout size={24} />,
      title: "Set up storefront",
      desc: "Showcase your brand and capabilities online - no design or coding required."
    },
    {
      icon: <FiShoppingBag size={24} />,
      title: "Post products",
      desc: "Optimize your product listings for SEO with posting suggestions based on site data."
    },
    {
      icon: <FiTrendingUp size={24} />,
      title: "Get traffic",
      desc: "Increasing awareness and conversions with our marketing tools and targeted campaigns."
    },
    {
      icon: <FiBarChart2 size={24} />,
      title: "Analyze data",
      desc: "Visualize your store's metrics and historical data, with intelligent suggestions."
    }
  ];

  return (
    <div className="w-full relative min-h-screen">
      {/* Background elements */}
      <div className="absolute top-0 left-0 w-full h-[60vh] bg-gradient-to-b from-[var(--color-brand-orange)]/10 via-black/5 to-transparent pointer-events-none" />
      <div className="absolute top-10 left-1/4 w-96 h-96 bg-[var(--color-brand-orange)]/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-40 right-1/4 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 relative z-10">
        <div className="glass-dark border border-white/10 rounded-[2.5rem] overflow-hidden flex flex-col md:flex-row relative shadow-2xl">
          {/* Subtle grid pattern background */}
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] pointer-events-none" />
          
          <div className="flex-1 p-10 lg:p-16 flex flex-col justify-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white leading-tight mb-6">
                Start your global <br />
                business journey with <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-brand-orange)] to-orange-400">Veracity Selling</span>
              </h1>
              <p className="text-gray-400 text-lg mb-10 max-w-xl leading-relaxed">
                Veracity is the premium marketplace that connects your business to thousands of active buyers on campus and beyond. Create your seller account today and expose your products to a massive audience.
              </p>
              
              <Link to="/seller/register" className="inline-flex items-center gap-3 bg-[var(--color-brand-orange)] hover:bg-orange-500 hover:scale-105 active:scale-95 transition-all text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-[0_10px_30px_rgba(255,107,53,0.3)] group">
                Become a seller now
                <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
          </div>
          
          <div className="flex-1 min-h-[400px] relative hidden md:block">
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-brand-orange)]/5 to-transparent/10 p-8 flex items-center justify-center">
              <motion.img 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                src="https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&q=80&w=1000" 
                alt="Business dashboard concept" 
                className="w-full h-auto rounded-2xl shadow-2xl border border-white/20 transform rotate-[-2deg] hover:rotate-0 transition-transform duration-500"
              />
            </div>
          </div>
        </div>

        {/* Benefits/Tools Section */}
        <div className="mt-24 mb-16">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <h2 className="text-3xl font-black text-white mb-2 text-center">Grow your margins with a suite of tools</h2>
            <p className="text-gray-400 text-center mb-12 max-w-2xl mx-auto">Built exclusively for Veracity Sellers to streamline your entire sales operation.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((item, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="glass border border-white/5 bg-white/5 p-8 rounded-3xl hover:bg-white/10 hover:border-[var(--color-brand-orange)]/30 transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-white/5 text-gray-300 flex items-center justify-center mb-6 group-hover:bg-[var(--color-brand-orange)] group-hover:text-white transition-colors shadow-lg">
                  {item.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{item.title}</h3>
                <p className="text-sm text-gray-400 mb-6 leading-relaxed">
                  {item.desc}
                </p>
                <button className="text-sm font-bold text-[var(--color-brand-orange)] flex items-center gap-1 group-hover:gap-3 transition-all">
                  Learn more <FiArrowRight size={14} />
                </button>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Social Proof / Stats */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="my-20 glass-dark border border-white/10 rounded-3xl p-10 md:p-16 flex flex-col items-center text-center relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[var(--color-brand-orange)] to-transparent opacity-50" />
          <h2 className="text-3xl md:text-5xl font-black text-white mb-6">Ready to reach new customers?</h2>
          <p className="text-gray-400 max-w-2xl mx-auto mb-10 text-lg">Join hundreds of other successful sellers who have scaled their campus and local businesses using the Veracity platform.</p>
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
             <Link to="/seller/register" className="bg-[var(--color-brand-orange)] hover:bg-orange-500 text-white px-8 py-4 rounded-2xl font-bold text-center transition-all hover:scale-105 active:scale-95 shadow-lg">
                Create Seller Account
             </Link>
             <button className="bg-white/10 hover:bg-white/20 text-white border border-white/10 px-8 py-4 rounded-2xl font-bold text-center transition-all shadow-lg backdrop-blur-md">
                Talk to Sales
             </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default SellLanding;
