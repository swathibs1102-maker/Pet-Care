import React from 'react';
import { Plus, Search } from 'lucide-react';

export default function PageHeader({
  title,
  description,
  icon: Icon,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters,
  primaryActionLabel,
  onPrimaryAction,
  secondaryActions,
}) {
  return (
    <div className="space-y-4 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3.5">
          {Icon && (
            <div className="w-11 h-11 rounded-2xl bg-sage-100 border border-sage-200 flex items-center justify-center text-sage-700 shrink-0">
              <Icon className="w-5 h-5" />
            </div>
          )}
          <div>
            <h1 className="text-2xl font-extrabold text-sage-900 tracking-tight">{title}</h1>
            {description && <p className="text-sm text-slate-500 mt-0.5">{description}</p>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {secondaryActions}
          {primaryActionLabel && onPrimaryAction && (
            <button
              type="button"
              onClick={onPrimaryAction}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              {primaryActionLabel}
            </button>
          )}
        </div>
      </div>

      {(onSearchChange || filters) && (
        <div className="flex flex-col md:flex-row md:items-center gap-3 bg-white p-3.5 rounded-2xl border border-cream-300/80 shadow-soft">
          {onSearchChange && (
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-cream-50 border border-cream-300 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sage-400/50 focus:border-sage-400"
              />
            </div>
          )}
          {filters && <div className="flex flex-wrap items-center gap-2.5">{filters}</div>}
        </div>
      )}
    </div>
  );
}
