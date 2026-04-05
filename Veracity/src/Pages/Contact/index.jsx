import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMail, FiMapPin, FiPhone, FiCheckCircle, FiLoader } from 'react-icons/fi';

export default function Contact() {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("idle"); // idle, submitting, success
  
  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) return;
    
    setStatus("submitting");
    
    // Simulate API call
    setTimeout(() => {
      setStatus("success");
      setFormData({ name: "", email: "", message: "" });
      
      // Reset success state after 5 seconds
      setTimeout(() => setStatus("idle"), 5000);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[var(--color-surface-darker)] text-white py-16 px-4 sm:px-8 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-blue-500/10 blur-[100px] rounded-full pointer-events-none" />
      
      <div className="max-w-7xl mx-auto relative z-10">
         <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-16 mt-8">
          <h1 className="text-5xl md:text-6xl font-black text-white tracking-tight mb-4">Let's Connect.</h1>
          <p className="text-xl text-gray-400 font-medium">We're here to elevate your experience. Reach out anytime.</p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-24">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="space-y-6">
            <div className="glass-dark p-8 rounded-3xl border border-white/5 flex items-start gap-6 group hover:bg-white/5 transition-colors">
              <div className="w-14 h-14 rounded-2xl bg-white/5 text-[var(--color-brand-orange)] flex justify-center items-center text-2xl shrink-0 group-hover:scale-110 transition-transform"><FiMail/></div>
              <div>
                <h3 className="text-xl font-black mb-1 text-white">Email Us</h3>
                <p className="text-gray-400 font-medium">support@veracity.com<br/>concierge@veracity.com</p>
              </div>
            </div>
            <div className="glass-dark p-8 rounded-3xl border border-white/5 flex items-start gap-6 group hover:bg-white/5 transition-colors">
              <div className="w-14 h-14 rounded-2xl bg-white/5 text-[var(--color-brand-orange)] flex justify-center items-center text-2xl shrink-0 group-hover:scale-110 transition-transform"><FiPhone/></div>
              <div>
                <h3 className="text-xl font-black mb-1 text-white">Call Us</h3>
                <p className="text-gray-400 font-medium">+1 (800) 123-4567<br/>Mon-Fri, 9am - 8pm EST</p>
              </div>
            </div>
            <div className="glass-dark p-8 rounded-3xl border border-white/5 flex items-start gap-6 group hover:bg-white/5 transition-colors">
              <div className="w-14 h-14 rounded-2xl bg-white/5 text-[var(--color-brand-orange)] flex justify-center items-center text-2xl shrink-0 group-hover:scale-110 transition-transform"><FiMapPin/></div>
              <div>
                <h3 className="text-xl font-black mb-1 text-white">Headquarters</h3>
                <p className="text-gray-400 font-medium">One World Trade Center<br/>Suite 4500, New York, NY 10007</p>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="glass-dark p-8 sm:p-10 rounded-[2rem] border border-white/10 relative overflow-hidden h-[450px] flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {status === "success" ? (
                <motion.div 
                  key="success"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex flex-col items-center justify-center text-center h-full space-y-4"
                >
                  <motion.div 
                    initial={{ scale: 0 }} 
                    animate={{ scale: 1 }} 
                    transition={{ type: "spring", damping: 10, stiffness: 100, delay: 0.1 }}
                    className="w-20 h-20 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mb-2"
                  >
                    <FiCheckCircle size={40} />
                  </motion.div>
                  <h3 className="text-2xl font-black text-white">Message Sent!</h3>
                  <p className="text-gray-400 max-w-xs mx-auto">Thank you for reaching out. Our concierge team will get back to you within 24 hours.</p>
                </motion.div>
              ) : (
                <motion.div 
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col"
                >
                  <h2 className="text-2xl font-black mb-6 text-white text-center sm:text-left">Send a Message</h2>
                  <form className="space-y-4 relative z-10 flex-1" onSubmit={handleSubmit}>
                    <input 
                      type="text" 
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your Name" 
                      className="w-full px-5 py-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-[var(--color-brand-orange)] transition-colors" 
                    />
                    <input 
                      type="email" 
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Your Email" 
                      className="w-full px-5 py-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-[var(--color-brand-orange)] transition-colors" 
                    />
                    <textarea 
                      name="message"
                      required
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="How can we help?" 
                      rows="4" 
                      className="w-full px-5 py-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-[var(--color-brand-orange)] transition-colors resize-none mb-2" 
                    />
                    <button 
                      type="submit"
                      disabled={status === "submitting"}
                      className="w-full py-4 rounded-xl font-black text-lg text-white shadow-[0_0_20px_rgba(255,107,53,0.3)] transition-transform hover:scale-[1.02] disabled:opacity-75 flex justify-center items-center gap-2 disabled:hover:scale-100" 
                      style={{ background: "linear-gradient(135deg, #ff6b35, #f7455d)" }}
                    >
                      {status === "submitting" ? (
                        <><FiLoader className="animate-spin" /> Sending...</>
                      ) : (
                        "Send Message"
                      )}
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
