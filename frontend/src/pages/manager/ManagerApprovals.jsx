import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { contractAPI } from '../../services/api';
import { formatDate, capitalize } from '../../utils/helpers';

export default function ManagerApprovals() {
  const [contracts, setContracts] = useState([]);
  const [comment, setComment] = useState({});

  const load = () =>
    contractAPI.getAll({ status: 'review' })
      .then(r => setContracts(r.data.contracts))
      .catch(() => toast.error('Failed to load'));

  useEffect(() => { load(); }, []);

  const approve = async (id) => {
    try {
      await contractAPI.approve(id, { comment: comment[id] || '' });
      toast.success('Contract approved — now active');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Action failed'); }
  };

  const requestChanges = async (id) => {
    try {
      await contractAPI.requestChanges(id, { comment: comment[id]?.trim() || 'Changes requested by manager' });
      toast.success('Changes requested — sent back to employee');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Action failed'); }
  };

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Review Queue</h1>
        <p className="text-sm text-gray-500 mt-0.5">Contracts submitted by employees, awaiting your decision</p>
      </div>

      {contracts.length === 0 && (
        <div className="card p-12 text-center text-gray-400 text-sm">No contracts awaiting review.</div>
      )}

      {contracts.map(c => (
        <div key={c._id} className="card p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-semibold text-gray-900">{c.title}</h2>
              <p className="text-sm text-gray-500 mt-0.5">{capitalize(c.type)} · {c.parties?.[0]} · Ends {formatDate(c.endDate)}</p>
              <p className="text-xs text-gray-400 mt-1">Submitted by {c.createdBy?.name}</p>
            </div>
            <span className="badge-pending">In Review</span>
          </div>
          <div>
            <label className="label">Comment <span className="text-gray-400 font-normal">(optional)</span></label>
            <textarea rows={2} className="input text-sm" placeholder="Add a comment…"
              value={comment[c._id] || ''} onChange={e => setComment({ ...comment, [c._id]: e.target.value })} />
          </div>
          <div className="flex gap-3">
            <button onClick={() => approve(c._id)} className="btn-primary">✓ Approve</button>
            <button onClick={() => requestChanges(c._id)} className="btn-danger">↺ Request Changes</button>
          </div>
        </div>
      ))}
    </div>
  );
}