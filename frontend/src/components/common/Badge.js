import React from 'react';

const Badge = ({ children, variant = 'default', size = 'md', className = '' }) => {
  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs font-medium',
    lg: 'px-3 py-1.5 text-sm font-medium'
  };

  const variantStyles = {
    default: 'bg-slate-800 text-slate-300 border border-slate-700',
    primary: 'bg-blue-500/10 text-blue-400 border border-blue-500/30',
    cyan: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30',
    emerald: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
    amber: 'bg-amber-500/10 text-amber-400 border border-amber-500/30',
    rose: 'bg-rose-500/10 text-rose-400 border border-rose-500/30',
    purple: 'bg-purple-500/10 text-purple-400 border border-purple-500/30',
    
    // Status mapping helpers
    scheduled: 'bg-blue-500/10 text-blue-400 border border-blue-500/30',
    'in-progress': 'bg-amber-500/10 text-amber-400 border border-amber-500/30',
    completed: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
    cancelled: 'bg-rose-500/10 text-rose-400 border border-rose-500/30',
    active: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
    discontinued: 'bg-slate-700/50 text-slate-400 border border-slate-600',
    
    // Role mapping
    admin: 'bg-purple-500/10 text-purple-400 border border-purple-500/30',
    doctor: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30',
    patient: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
  };

  const selectedVariant = variantStyles[variant.toLowerCase()] || variantStyles.default;

  return (
    <span
      className={`inline-flex items-center justify-center gap-1.5 rounded-full capitalize whitespace-nowrap ${sizeStyles[size]} ${selectedVariant} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {children}
    </span>
  );
};

export default Badge;
