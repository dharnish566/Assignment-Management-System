import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import Button from './Button.jsx';
import Card from './Card.jsx';
import Badge from './Badge.jsx';
import Table from './Table.jsx';
import ConfirmationDialog from './ConfirmationDialog.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export { Button, Card, Badge, Table, ConfirmationDialog, ThemeToggle };

export function Modal({ open, title, onClose, children }) {
  useEffect(() => {
    const close = (event) => event.key === 'Escape' && onClose();
    if (open) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', close);
      return () => {
        document.body.style.overflow = 'unset';
        window.removeEventListener('keydown', close);
      };
    }
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-lg rounded-[24px] border border-border/80 bg-white dark:bg-slate-900 p-6 shadow-2xl transition-all"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="modal-title" className="text-lg font-bold text-ink dark:text-white">
            {title}
          </h2>
          <button
            className="flex h-8 w-8 items-center justify-center rounded-xl text-muted hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

export function Pagination({ page, totalPages, onChange }) {
  return (
    <div className="flex items-center justify-between border-t border-border/70 dark:border-slate-800 px-5 py-3.5 text-xs text-muted dark:text-slate-400">
      <span>Page {page} of {totalPages}</span>
      <div className="flex gap-2">
        <button
          className="secondary-button h-8 px-2.5 rounded-lg"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          className="secondary-button h-8 px-2.5 rounded-lg"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = 'Search...' }) {
  return (
    <input
      className="field max-w-xs"
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
    />
  );
}

export function FilterBar({ children }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {children}
    </div>
  );
}

export function DateDisplay({ value }) {
  return (
    <time dateTime={value}>
      {new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value))}
    </time>
  );
}

// Backwards-compatible legacy exports
export function Input({ label, error, required, ...props }) {
  return (
    <label className="block text-sm font-medium text-ink dark:text-slate-200">
      {label}
      {required && <span className="ml-1 text-danger" aria-hidden="true">*</span>}
      <input
        className={`field mt-2 ${error ? 'border-danger dark:border-rose-500' : ''}`}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error && <span className="mt-1 block text-xs font-normal text-danger dark:text-rose-400">{error}</span>}
    </label>
  );
}

export function Textarea({ label, error, required, ...props }) {
  return (
    <label className="block text-sm font-medium text-ink dark:text-slate-200">
      {label}
      {required && <span className="ml-1 text-danger" aria-hidden="true">*</span>}
      <textarea
        className={`field mt-2 h-auto min-h-28 py-3 ${error ? 'border-danger dark:border-rose-500' : ''}`}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error && <span className="mt-1 block text-xs font-normal text-danger dark:text-rose-400">{error}</span>}
    </label>
  );
}

export function Select({ label, children, ...props }) {
  return (
    <label className="block text-sm font-medium text-ink dark:text-slate-200">
      {label}
      <select className="field mt-2" {...props}>
        {children}
      </select>
    </label>
  );
}

export function FormField({ label, hint, required, children }) {
  return (
    <div>
      <div className="mb-2 text-sm font-medium text-ink dark:text-slate-200">
        {label}
        {required && <span className="ml-1 text-danger" aria-hidden="true">*</span>}
      </div>
      {children}
      {hint && <p className="mt-1 text-xs text-muted dark:text-slate-400">{hint}</p>}
    </div>
  );
}

export function ProgressBar({ value = 0, label }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div>
      {label && (
        <div className="mb-2 flex justify-between text-xs font-medium text-muted dark:text-slate-400">
          <span>{label}</span>
          <span className="font-semibold text-ink dark:text-slate-200">{clamped}%</span>
        </div>
      )}
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="px-6 py-12 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-muted">
        <span className="text-xl">📭</span>
      </div>
      <h3 className="mt-3 text-base font-bold text-ink dark:text-slate-100">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-muted dark:text-slate-400">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'Please try again or contact support if the problem continues.',
  action,
}) {
  return (
    <div className="px-6 py-12 text-center">
      <h3 className="text-base font-bold text-danger dark:text-rose-400">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted dark:text-slate-400">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function LoadingSkeleton({ className = 'h-20' }) {
  return (
    <div
      className={`animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800/60 ${className}`}
      aria-label="Loading"
    />
  );
}

export function Tabs({ items, active, onChange }) {
  return (
    <div className="flex gap-2 overflow-x-auto border-b border-border/80 dark:border-slate-800" role="tablist">
      {items.map((item) => (
        <button
          key={item.value}
          role="tab"
          aria-selected={active === item.value}
          onClick={() => onChange(item.value)}
          className={`whitespace-nowrap px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all border-b-2 ${
            active === item.value
              ? 'border-brand text-brand dark:border-blue-400 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/30'
              : 'border-transparent text-muted hover:text-ink dark:hover:text-slate-200'
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
