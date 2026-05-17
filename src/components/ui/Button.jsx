import React from 'react';
import { cn } from '../../lib/utils';
import { motion } from 'framer-motion';

export function Button({ children, className, variant = 'primary', size = 'default', ...props }) {
  const baseStyles = "inline-flex items-center justify-center rounded-xl font-medium transition-all duration-300 focus:outline-none disabled:opacity-50 disabled:pointer-events-none";
  
  const variants = {
    primary: "bg-brand-500 text-white hover:bg-brand-400 shadow-[0_0_15px_rgba(16,200,104,0.4)] hover:shadow-[0_0_25px_rgba(16,200,104,0.6)]",
    secondary: "bg-white/10 text-white hover:bg-white/20 border border-white/5",
    outline: "border border-brand-500 text-brand-400 hover:bg-brand-500/10",
    ghost: "text-white/70 hover:text-white hover:bg-white/5"
  };

  const sizes = {
    sm: "h-9 px-4 text-sm",
    default: "h-11 px-6",
    lg: "h-14 px-8 text-lg"
  };

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </motion.button>
  );
}
