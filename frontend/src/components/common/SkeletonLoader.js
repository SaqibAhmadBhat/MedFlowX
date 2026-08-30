import React from 'react';

export const SkeletonCard = () => (
  <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 animate-pulse">
    <div className="flex items-center justify-between mb-4">
      <div className="h-4 bg-slate-800 rounded w-1/3" />
      <div className="w-10 h-10 bg-slate-800 rounded-xl" />
    </div>
    <div className="h-8 bg-slate-800 rounded w-1/2 mb-2" />
    <div className="h-3 bg-slate-800/60 rounded w-2/3" />
  </div>
);

export const SkeletonTable = ({ rows = 4 }) => (
  <div className="w-full bg-slate-900/40 border border-slate-800 rounded-2xl p-4 animate-pulse">
    <div className="h-10 bg-slate-800/80 rounded-lg mb-4" />
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-12 bg-slate-800/40 rounded-lg" />
      ))}
    </div>
  </div>
);

export const SkeletonLine = ({ className = 'h-4 w-full' }) => (
  <div className={`bg-slate-800 rounded animate-pulse ${className}`} />
);

const SkeletonLoader = {
  Card: SkeletonCard,
  Table: SkeletonTable,
  Line: SkeletonLine
};

export default SkeletonLoader;
