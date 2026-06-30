import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { contractAPI } from '../../services/api';
import { formatDate, statusBadgeClass, capitalize, daysUntil } from '../../utils/helpers';

export default function EmployeeDashboard() {
  const [contracts, setContracts] = useState([]);

  useEffect(() => {
    contractAPI.getAll({ limit: 10 }).then(r => setContracts(r.data.contracts)).catch(() => {});
  }, []);

  const expiring = contracts.filter(c => {
    const d = daysUntil(c.endDate);
    return d !== null && d <= 30 && d >= 0 && c.status === 'active';
  });

  const needsAttention = contracts.filter(c => c.status === 'draft' && c.reviewComment);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">My Dashboard</h1>
          <p className="text-sm text-gray-500">Contracts you've created or are assigned to</p>
        </div>
        <div className="flex gap-2">
          <Link to="/contracts/new" className="btn-primary">＋ New Contract</Link>
          <Link to="/employee/contracts" className="btn-secondary">View all →</Link>
        </div>
      </div>

      {needsAttention.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <p className="text-sm font-semibold text-amber-800 mb-2">↺ Changes requested</p>
          {needsAttention.map(c => (
            <Link key={c._id} to={`/contracts/${c._id}/edit`} className="flex items-center justify-between py-1 block">
              <span className="text-sm text-amber-700">{c.title}</span>
              <span className="text-xs text-amber-600 font-medium hover:underline">Edit →</span>
            </Link>
          ))}
        </div>
      )}

      {expiring.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <p className="text-sm font-semibold text-amber-800 mb-2">⚠ Contracts expiring soon</p>
          {expiring.map(c => (
            <div key={c._id} className="flex items-center justify-between py-1">
              <span className="text-sm text-amber-700">{c.title}</span>
              <span className="text-xs text-amber-600 font-medium">{daysUntil(c.endDate)} days left</span>
            </div>
          ))}
        </div>
      )}

      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Your Contracts</h2>
        {contracts.length === 0
          ? <div className="card p-10 text-center text-gray-400 text-sm">No contracts yet. Create your first one to get started.</div>
          : <div className="space-y-3">
              {contracts.map(c => (
                <Link key={c._id} to={`/contracts/${c._id}`}
                  className="card p-4 flex items-center justify-between hover:shadow-md transition-shadow block">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{c.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{capitalize(c.type)} · {c.parties?.[0]} · Ends {formatDate(c.endDate)}</p>
                  </div>
                  <span className={statusBadgeClass(c.status)}>{capitalize(c.status)}</span>
                </Link>
              ))}
            </div>
        }
      </div>

      <div className="card p-4 bg-gray-50">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Your access level</p>
        <p className="text-sm text-gray-600">
          As an employee you can create new contracts, edit them while in draft, and submit them for review.
          A manager or admin will approve them or send them back with comments for changes.
        </p>
      </div>
    </div>
  );
}
