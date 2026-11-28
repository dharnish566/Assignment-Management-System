import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({
  label,
  value,
  detail,
  trend,
  trendDirection = 'up',
  icon: Icon,
  tone = 'forest',
  className = '',
}) {
  const tones = {
    forest: {
      bg: 'bg-emerald-50 dark:bg-emerald-950/40',
      text: 'text-[#164e3f] dark:text-emerald-400',
    },
    brand: {
      bg: 'bg-emerald-50 dark:bg-emerald-950/40',
      text: 'text-[#164e3f] dark:text-emerald-400',
    },
    success: {
      bg: 'bg-emerald-50 dark:bg-emerald-950/40',
      text: 'text-emerald-600 dark:text-emerald-400',
    },
    warning: {
      bg: 'bg-amber-50 dark:bg-amber-950/40',
      text: 'text-amber-600 dark:text-amber-400',
    },
    danger: {
      bg: 'bg-rose-50 dark:bg-rose-950/40',
      text: 'text-rose-600 dark:text-rose-400',
    },
  }[tone] || {
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    text: 'text-[#164e3f] dark:text-emerald-400',
  };

  return (
    <div
      className={`group relative overflow-hidden rounded-[22px] border border-[#e4ebe7] dark:border-[#1a332c] bg-white dark:bg-[#12211d] p-5 sm:p-6 shadow-sm transition-all duration-200 hover:shadow-card-hover hover:border-emerald-700/20 dark:hover:border-emerald-500/20 ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs sm:text-sm font-semibold text-[#52796f] dark:text-[#83a598] truncate">
          {label}
        </span>
        {Icon && (
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${tones.bg} ${tones.text} transition-transform duration-200 group-hover:scale-105`}
          >
            <Icon size={18} className="stroke-[2.2]" />
          </span>
        )}
      </div>

      <div className="mt-3.5 flex items-baseline justify-between gap-2">
        <span className="text-2xl sm:text-3xl font-black tracking-tight text-[#0f2922] dark:text-white">
          {value}
        </span>
        {trend && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              trendDirection === 'down'
                ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400'
                : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
            }`}
          >
            {trendDirection === 'down' ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
            {trend}
          </span>
        )}
      </div>

      {detail && (
        <p className="mt-1.5 text-xs font-medium text-[#52796f] dark:text-[#83a598] truncate">
          {detail}
        </p>
      )}
    </div>
  );
}
