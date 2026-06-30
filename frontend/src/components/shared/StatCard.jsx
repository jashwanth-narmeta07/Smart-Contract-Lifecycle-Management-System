import React from 'react';

export default function StatCard({ label, value, delta, deltaType = 'good' }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-gray-900">{value ?? '—'}</p>
      {delta && (
        <p className={`mt-1 text-xs ${deltaType === 'warn' ? 'text-amber-600' : 'text-green-600'}`}>
          {delta}
        </p>
      )}
    </div>
  );
}
