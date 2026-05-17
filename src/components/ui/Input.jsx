import React from 'react';
import { cn } from '../../lib/utils';

export function Input({ className, icon: Icon, ...props }) {
  return (
    <div className="relative w-full group">
      {Icon && (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-brand-400 transition-colors">
          <Icon size={20} />
        </div>
      )}
      <input
        className={cn(
          "w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white placeholder:text-white/30 focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/50 transition-all",
          Icon && "pl-12",
          className
        )}
        {...props}
      />
    </div>
  );
}
