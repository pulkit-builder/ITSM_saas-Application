import React from 'react';

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, string> = {
    Active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    Paid: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    Assigned: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
    'Pending Password Setup': 'bg-amber-50 text-amber-700 ring-amber-600/20',
    Requested: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    Open: 'bg-sky-50 text-sky-700 ring-sky-600/20',
    'Work in Progress': 'bg-violet-50 text-violet-700 ring-violet-600/20',
    Done: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    Offboarded: 'bg-rose-50 text-rose-700 ring-rose-600/20',
    Returned: 'bg-slate-100 text-slate-600 ring-slate-500/20',
    Failed: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  };

  const cls = styles[status] || 'bg-indigo-50 text-indigo-700 ring-indigo-600/20';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${cls}`}
    >
      {status}
    </span>
  );
};

export const SeverityBadge: React.FC<{ severity: string }> = ({ severity }) => {
  const styles: Record<string, string> = {
    Critical: 'bg-rose-50 text-rose-700 ring-rose-600/20',
    High: 'bg-orange-50 text-orange-700 ring-orange-600/20',
    Medium: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    Low: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  };
  const cls = styles[severity] || 'bg-slate-100 text-slate-700 ring-slate-500/20';
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${cls}`}
    >
      {severity}
    </span>
  );
};
