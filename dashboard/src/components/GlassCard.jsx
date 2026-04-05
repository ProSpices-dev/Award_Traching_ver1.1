import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const GlassCard = ({ children, className }) => {
  return (
    <div className={twMerge(
      'glass-card rounded-2xl p-6 transition-all duration-300',
      className
    )}>
      {children}
    </div>
  );
};

export default GlassCard;
