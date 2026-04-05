import React from 'react';
import { motion } from 'framer-motion';

export default function Button({
  children,
  variant = 'primary', // primary, secondary, outline, ghost
  className = '',
  whileHover = { scale: 1.02, y: -2 },
  whileTap = { scale: 0.98 },
  ...props
}) {
  const baseStyles = "inline-flex items-center justify-center font-bold transition-all shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-gradient-to-r from-[var(--color-brand-orange)] to-[var(--color-brand-red)] text-white hover:shadow-[0_0_20px_rgba(255,107,53,0.4)] px-6 py-3 clay",
    secondary: "glass text-white hover:bg-white/10 px-6 py-3 rounded-2xl",
    outline: "border-2 border-white/20 text-white hover:border-white/40 hover:bg-white/5 px-6 py-3 rounded-2xl",
    ghost: "text-gray-400 hover:text-white hover:bg-white/10 px-4 py-2 rounded-xl",
  };

  return (
    <motion.button
      whileHover={props.disabled ? {} : whileHover}
      whileTap={props.disabled ? {} : whileTap}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
