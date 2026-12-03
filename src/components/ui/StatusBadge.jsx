import React from 'react';

const STATUS_STYLES = {
  Active: 'bg-sage-100 text-sage-800 border-sage-200',
  Inactive: 'bg-slate-100 text-slate-600 border-slate-200',
  Pending: 'bg-amberwarm-100 text-amberwarm-600 border-amber-200',
  Confirmed: 'bg-sky-50 text-sky-700 border-sky-200',
  Completed: 'bg-sage-100 text-sage-800 border-sage-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  Approved: 'bg-sky-50 text-sky-700 border-sky-200',
  Ordered: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Received: 'bg-sage-100 text-sage-800 border-sage-200',
  'Low Stock': 'bg-amberwarm-100 text-amberwarm-600 border-amber-200',
  'Out of Stock': 'bg-rose-50 text-rose-700 border-rose-200',
  'In Stock': 'bg-sage-100 text-sage-800 border-sage-200',
};

export default function StatusBadge({ status }) {
  const style =
    STATUS_STYLES[status] || 'bg-cream-100 text-slate-700 border-cream-300';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {status}
    </span>
  );
}
