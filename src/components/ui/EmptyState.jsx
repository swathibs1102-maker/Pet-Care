import React from 'react';

export default function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="bg-white rounded-2xl border border-cream-300/80 p-10 text-center shadow-soft">
      {Icon && (
        <div className="w-14 h-14 mx-auto rounded-2xl bg-sage-50 border border-sage-200 flex items-center justify-center text-sage-600 mb-4">
          <Icon className="w-7 h-7" />
        </div>
      )}
      <h3 className="text-base font-bold text-sage-900">{title}</h3>
      <p className="text-sm text-slate-500 max-w-md mx-auto mt-1.5">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-sm font-semibold transition-colors shadow-sm"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
