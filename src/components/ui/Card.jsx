import React from 'react';

export default function Card({
  title,
  subtitle,
  action,
  icon: Icon,
  children,
  className = '',
  headerClassName = '',
  bodyClassName = '',
  hover = false,
  rounded = '3xl',
  ...props
}) {
  const roundedClass = {
    '2xl': 'rounded-2xl',
    '3xl': 'rounded-[26px]',
    '4xl': 'rounded-[32px]',
    default: 'rounded-card',
  }[rounded] || 'rounded-[26px]';

  const hoverClass = hover
    ? 'transition-all duration-200 hover:shadow-card-hover hover:border-slate-300 dark:hover:border-slate-700'
    : '';

  const hasHeader = title || subtitle || action || Icon;

  return (
    <section
      className={`border border-border/80 bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm shadow-card ${roundedClass} ${hoverClass} ${className}`}
      {...props}
    >
      {hasHeader && (
        <header
          className={`flex items-center justify-between border-b border-border/60 px-6 py-4.5 ${headerClassName}`}
        >
          <div className="flex items-center gap-3 min-w-0">
            {Icon && (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand dark:bg-blue-950/50 dark:text-blue-400">
                <Icon size={18} />
              </span>
            )}
            <div className="min-w-0">
              {title && (
                <h3 className="text-base font-bold text-ink dark:text-slate-100 truncate">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="mt-0.5 text-xs text-muted dark:text-slate-400 truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          {action && <div className="shrink-0 ml-3">{action}</div>}
        </header>
      )}
      <div className={`p-6 ${bodyClassName}`}>{children}</div>
    </section>
  );
}
