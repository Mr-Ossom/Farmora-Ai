import React from 'react';
import { cn } from '../../lib/utils';

export function GlassCard({ children, className, hoverEffect = false }) {
  return (
    <div
      className={cn(
        "glass rounded-2xl p-6 transition-all duration-300",
        hoverEffect && "hover:border-brand-500/30 hover:shadow-[0_8px_30px_rgba(16,200,104,0.15)] hover:-translate-y-1",
        className
      )}
    >
      {children}
    </div>
  );
}
