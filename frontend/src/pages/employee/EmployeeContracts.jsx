import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { contractAPI } from '../../services/api';
import { formatDate, statusBadgeClass, capitalize } from '../../utils/helpers';

export default function EmployeeContracts() {
  const [contracts, setContracts] = useState([]);
  const [search, setSearch] = useState('');

  const load = () => {
    contractAPI.getAll({ search: search || undefined })
      .then(r => setContracts(r.data.contracts))
      .catch(() => {});
  };

  useEffect(() => { load(); }, [search]);

  const submitForReview = async (id) => {
    try {
      await contractAPI.submitForReview(id);
      toast.success('Submitted for review');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit');
    }
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">My Contracts</h1>
        <Link to="/contracts/new" className="btn-primary">＋ New Contract</Link>
      </div>
      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search contracts…" className="input max-w-xs text-sm" />
      {contracts.length === 0
        ? <div className="card p-10 text-center text-gray-400 text-sm">No contracts yet. Create your first one above.</div>
        : <div className="space-y-3">
            {contracts.map(c => (
              <div key={c._id} className="card p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{c.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{capitalize(c.type)} · {c.parties?.[0]} · Ends {formatDate(c.endDate)}</p>
                  {c.status === 'draft' && c.reviewComment && (
                    <p className="text-xs text-amber-600 mt-1">↺ Changes requested: {c.reviewComment}</p>
                  )}
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className={statusBadgeClass(c.status)}>{capitalize(c.status)}</span>
                  {c.status === 'draft' && (
                    <button onClick={() => submitForReview(c._id)} className="text-xs btn-primary py-1 px-3">
                      Submit for review →
                    </button>
                  )}
                  {c.status === 'draft' && (
                    <Link to={`/contracts/${c._id}/edit`} className="text-xs text-gray-500 hover:underline">Edit</Link>
                  )}
                  <Link to={`/contracts/${c._id}`} className="text-xs text-indigo-600 hover:underline">View →</Link>
                  {c.documentPath && (
                    <a href={`/${c.documentPath}`} target="_blank" rel="noreferrer" className="text-xs text-gray-500 hover:underline">⬇ Download</a>
                  )}
                </div>
              </div>
            ))}
          </div>
      }
    </div>
  );
}