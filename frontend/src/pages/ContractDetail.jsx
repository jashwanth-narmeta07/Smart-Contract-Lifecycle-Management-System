import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { contractAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDate, statusBadgeClass, capitalize } from '../utils/helpers';

export default function ContractDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewComment, setReviewComment] = useState('');

  const load = () => {
    contractAPI.getById(id)
      .then(r => setContract(r.data.contract))
      .catch(() => toast.error('Contract not found'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const action = async (fn, msg) => {
    try { await fn(); toast.success(msg); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Action failed'); }
  };

  const handleApprove = () =>
    action(() => contractAPI.approve(id, { comment: reviewComment }), 'Contract approved — now active');

  const handleRequestChanges = () => {
    action(() => contractAPI.requestChanges(id, { comment: reviewComment.trim() || 'Changes requested by manager' }), 'Changes requested — sent back to employee');
  };

  if (loading) return <div className="p-8 text-gray-400 text-sm">Loading…</div>;
  if (!contract) return <div className="p-8 text-gray-400 text-sm">Contract not found.</div>;

  const isOwner = contract.createdBy?._id === user._id;
  const isReviewer = user.role === 'admin' || user.role === 'manager';
  const canEditMeta = isOwner || isReviewer;

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-5">
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">
        <button onClick={() => navigate(-1)} className="hover:text-gray-600">← Back</button>
      </div>

      {/* Contract details */}
      <div className="card p-6">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">{contract.title}</h1>
            <p className="text-sm text-gray-500 mt-0.5">{capitalize(contract.type)} · {contract.department}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={statusBadgeClass(contract.status)}>{capitalize(contract.status)}</span>
            {canEditMeta && contract.status === 'draft' && (
              <Link to={`/contracts/${id}/edit`} className="btn-secondary text-sm">Edit</Link>
            )}
            {isReviewer && contract.status !== 'draft' && (
              <Link to={`/contracts/${id}/edit`} className="btn-secondary text-sm">Edit</Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-gray-500">Counterparty</span><p className="font-medium">{contract.parties?.join(', ')}</p></div>
          <div><span className="text-gray-500">Department</span><p className="font-medium">{contract.department}</p></div>
          <div><span className="text-gray-500">Start date</span><p className="font-medium">{formatDate(contract.startDate)}</p></div>
          <div><span className="text-gray-500">End date</span><p className="font-medium">{formatDate(contract.endDate)}</p></div>
          <div><span className="text-gray-500">Created by</span><p className="font-medium">{contract.createdBy?.name}</p></div>
          <div><span className="text-gray-500">Value</span><p className="font-medium">{contract.value ? `$${contract.value.toLocaleString()}` : '—'}</p></div>
        </div>

        {contract.description && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Description</p>
            <p className="text-sm text-gray-700">{contract.description}</p>
          </div>
        )}

        {contract.documentPath && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <a href={`/${contract.documentPath}`} target="_blank" rel="noreferrer" className="btn-secondary text-sm">
              ⬇ Download document
            </a>
          </div>
        )}
      </div>

      {/* Review history */}
      {contract.reviewedBy && (
        <div className="card p-5">
          <p className="text-sm font-semibold text-gray-700 mb-2">Last review</p>
          <p className="text-sm text-gray-600">
            {contract.status === 'active' ? 'Approved' : 'Changes requested'} by{' '}
            <span className="font-medium">{contract.reviewedBy?.name}</span>
            {contract.reviewedAt && <> on {formatDate(contract.reviewedAt)}</>}
          </p>
          {contract.reviewComment && (
            <p className="text-sm text-gray-500 mt-1 italic">"{contract.reviewComment}"</p>
          )}
        </div>
      )}

      {/* Employee action: submit for review */}
      {isOwner && contract.status === 'draft' && (
        <div className="card p-5">
          <p className="text-sm font-semibold text-gray-700 mb-3">Ready to send this for review?</p>
          <button
            onClick={() => action(() => contractAPI.submitForReview(id), 'Submitted for review')}
            className="btn-primary text-sm"
          >
            Submit for review →
          </button>
        </div>
      )}

      {/* Manager/Admin review action */}
      {isReviewer && contract.status === 'review' && (
        <div className="card p-5 space-y-3">
          <p className="text-sm font-semibold text-gray-700">Review this contract</p>
          <div>
            <label className="label">Comment <span className="text-gray-400 font-normal">(optional)</span></label>
            <textarea
              rows={3}
              className="input text-sm"
              placeholder="Add a comment…"
              value={reviewComment}
              onChange={e => setReviewComment(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
            <button onClick={handleApprove} className="btn-primary">✓ Approve</button>
            <button onClick={handleRequestChanges} className="btn-danger">↺ Request Changes</button>
          </div>
        </div>
      )}
    </div>
  );
}