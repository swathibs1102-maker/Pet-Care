import React from 'react';

export function FormField({ label, required, error, hint, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
          {label}
          {required && <span className="text-rose-500 ml-1">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
      {error && <p className="text-xs text-rose-600 font-medium mt-1">{error}</p>}
    </div>
  );
}

export const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sage-400/50 focus:border-sage-400 transition-colors';

export const selectClass =
  'w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sage-400/50 focus:border-sage-400 transition-colors';
