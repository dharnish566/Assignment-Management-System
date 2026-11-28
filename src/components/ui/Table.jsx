import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Table({
  columns = [],
  rows = [],
  emptyMessage = 'No records found.',
  isLoading = false,
  onRowClick,
  className = '',
}) {
  return (
    <div className={`w-full overflow-x-auto rounded-2xl border border-border/70 bg-white dark:bg-slate-900/60 shadow-sm ${className}`}>
      <table className="w-full text-left text-sm border-collapse">
        <thead className="bg-slate-50/80 dark:bg-slate-800/60 border-b border-border/80 text-[11px] font-bold uppercase tracking-wider text-muted dark:text-slate-400">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                style={{ width: column.width }}
                className={`px-5 py-3.5 whitespace-nowrap ${
                  column.align === 'right'
                    ? 'text-right'
                    : column.align === 'center'
                    ? 'text-center'
                    : 'text-left'
                } ${column.className || ''}`}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60 dark:divide-slate-800/80">
          {isLoading ? (
            <tr>
              <td colSpan={columns.length} className="px-5 py-12 text-center text-muted">
                <div className="flex flex-col items-center justify-center gap-2">
                  <Loader2 className="animate-spin text-brand" size={24} />
                  <span className="text-xs">Loading data...</span>
                </div>
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-5 py-10 text-center text-xs text-muted dark:text-slate-400"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, idx) => (
              <tr
                key={row.id ?? idx}
                onClick={() => onRowClick && onRowClick(row)}
                className={`transition-colors duration-150 ${
                  onRowClick
                    ? 'cursor-pointer hover:bg-blue-50/40 dark:hover:bg-slate-800/50'
                    : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/40'
                }`}
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`px-5 py-3.5 text-ink dark:text-slate-200 text-sm align-middle ${
                      column.align === 'right'
                        ? 'text-right'
                        : column.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                    } ${column.className || ''}`}
                  >
                    {column.render ? column.render(row, idx) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
