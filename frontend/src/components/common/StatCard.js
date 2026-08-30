import React from 'react';

const StatCard = ({ title, value, subtitle, icon: Icon, color = 'blue', trend = null, className = '' }) => {
  const colorSchemes = {
    blue: {
      border: 'border-blue-500/20',
      iconBg: 'bg-blue-500/10 text-blue-400',
      glow: 'group-hover:border-blue-500/40'
    },
    cyan: {
      border: 'border-cyan-500/20',
      iconBg: 'bg-cyan-500/10 text-cyan-400',
      glow: 'group-hover:border-cyan-500/40'
    },
    emerald: {
      border: 'border-emerald-500/20',
      iconBg: 'bg-emerald-500/10 text-emerald-400',
      glow: 'group-hover:border-emerald-500/40'
    },
    purple: {
      border: 'border-purple-500/20',
      iconBg: 'bg-purple-500/10 text-purple-400',
      glow: 'group-hover:border-purple-500/40'
    },
    amber: {
      border: 'border-amber-500/20',
      iconBg: 'bg-amber-500/10 text-amber-400',
      glow: 'group-hover:border-amber-500/40'
    },
    rose: {
      border: 'border-rose-500/20',
      iconBg: 'bg-rose-500/10 text-rose-400',
      glow: 'group-hover:border-rose-500/40'
    }
  };

  const scheme = colorSchemes[color] || colorSchemes.blue;

  return (
    <div
      className={`group relative p-6 rounded-2xl bg-slate-900/70 border ${scheme.border} ${scheme.glow} backdrop-blur-xl shadow-lg transition-all duration-300 hover:translate-y-[-2px] ${className}`}
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">{title}</p>
          <h3 className="text-3xl font-extrabold text-white tracking-tight">{value}</h3>
          {subtitle && <p className="text-xs text-slate-400 mt-1.5">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`p-3.5 rounded-xl ${scheme.iconBg} flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>

      {trend && (
        <div className="mt-4 pt-3 border-t border-slate-800 flex items-center gap-2 text-xs font-medium text-slate-400">
          <span className={trend.isPositive ? 'text-emerald-400' : 'text-rose-400'}>
            {trend.isPositive ? '↑' : '↓'} {trend.value}
          </span>
          <span>{trend.label}</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
