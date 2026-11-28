import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  const baseClasses =
    'relative inline-flex items-center justify-center font-semibold select-none transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50';

  const sizeClasses = {
    xs: 'h-8 px-2.5 text-xs rounded-lg gap-1.5',
    sm: 'h-9 px-3 text-xs rounded-xl gap-2',
    md: 'h-10 px-4 text-sm rounded-xl gap-2',
    lg: 'h-12 px-5 text-base rounded-2xl gap-2.5',
  }[size] || 'h-10 px-4 text-sm rounded-xl gap-2';

  const variantClasses = {
    primary:
      'bg-brand text-white shadow-sm hover:bg-brand-hover focus-visible:ring-blue-500',
    secondary:
      'border border-border bg-white text-ink shadow-sm hover:bg-slate-50 hover:border-slate-300 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100 dark:hover:bg-slate-800/80 focus-visible:ring-slate-400',
    outline:
      'border border-brand/30 text-brand bg-transparent hover:bg-brand/5 dark:border-blue-500/30 dark:hover:bg-blue-500/10 focus-visible:ring-blue-400',
    ghost:
      'bg-transparent text-muted hover:text-ink hover:bg-slate-100 dark:hover:bg-slate-800/80 focus-visible:ring-slate-400',
    danger:
      'bg-danger text-white shadow-sm hover:bg-red-700 focus-visible:ring-red-500',
    soft:
      'bg-blue-50 text-brand hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-900/50',
    coral:
      'bg-[#FF8A65] text-white hover:bg-[#FF7043] shadow-sm focus-visible:ring-orange-400',
  }[variant] || 'bg-brand text-white hover:bg-brand-hover';

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${baseClasses} ${sizeClasses} ${variantClasses} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="animate-spin shrink-0" size={size === 'xs' ? 14 : size === 'lg' ? 20 : 16} />
      ) : Icon && iconPosition === 'left' ? (
        <Icon size={size === 'xs' ? 14 : size === 'lg' ? 20 : 16} className="shrink-0" />
      ) : null}

      <span>{children}</span>

      {!loading && Icon && iconPosition === 'right' && (
        <Icon size={size === 'xs' ? 14 : size === 'lg' ? 20 : 16} className="shrink-0" />
      )}
    </button>
  );
}
