import React from 'react';

export default function Badge({
  children,
  tone = 'neutral',
  variant = 'subtle',
  size = 'md',
  dot = false,
  className = '',
}) {
  const tones = {
    neutral: {
      subtle: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
      solid: 'bg-slate-700 text-white',
      outline: 'border border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-300',
      dot: 'bg-slate-500',
    },
    success: {
      subtle: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400',
      solid: 'bg-emerald-600 text-white',
      outline: 'border border-emerald-300 text-emerald-700 dark:border-emerald-800 dark:text-emerald-400',
      dot: 'bg-emerald-500',
    },
    warning: {
      subtle: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400',
      solid: 'bg-amber-500 text-white',
      outline: 'border border-amber-300 text-amber-700 dark:border-amber-800 dark:text-amber-400',
      dot: 'bg-amber-500',
    },
    danger: {
      subtle: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400',
      solid: 'bg-rose-600 text-white',
      outline: 'border border-rose-300 text-rose-700 dark:border-rose-800 dark:text-rose-400',
      dot: 'bg-rose-500',
    },
    brand: {
      subtle: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400',
      solid: 'bg-blue-600 text-white',
      outline: 'border border-blue-300 text-blue-700 dark:border-blue-800 dark:text-blue-400',
      dot: 'bg-blue-500',
    },
    coral: {
      subtle: 'bg-orange-50 text-[#FF7043] dark:bg-orange-950/40 dark:text-[#FF8A65]',
      solid: 'bg-[#FF8A65] text-white',
      outline: 'border border-[#FF8A65]/40 text-[#FF7043]',
      dot: 'bg-[#FF8A65]',
    },
    chocolate: {
      subtle: 'bg-[#4A3B32]/10 text-[#4A3B32] dark:bg-[#4A3B32]/40 dark:text-[#D9CDC4]',
      solid: 'bg-[#4A3B32] text-white',
      outline: 'border border-[#4A3B32]/30 text-[#4A3B32]',
      dot: 'bg-[#4A3B32]',
    },
  }[tone] || tones.neutral;

  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
  }[size] || 'text-xs px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold rounded-full select-none ${tones[variant] || tones.subtle} ${sizeClasses} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${tones.dot}`} />}
      {children}
    </span>
  );
}
