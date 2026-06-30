import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { contractAPI } from '../../services/api';
import ContractTable from '../../components/shared/ContractTable';

const STATUSES = ['', 'draft', 'review', 'active', 'expired'];

export default function AdminContracts() {
  const [contracts, setContracts] = useState([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [total, setTotal] = useState(0);

  const load = () => {
    contractAPI.getAll({ status: status || undefined, search: search || undefined })
      .then(r => { setContracts(r.data.contracts); setTotal(r.data.total); })
      .catch(() => toast.error('Failed to load contracts'));
  };

  useEffect(() => { load(); }, [status, search]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this contract?')) return;
    try {
      await contractAPI.delete(id);
      toast.success('Contract deleted');
      load();
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">All Contracts</h1>
          <p className="text-sm text-gray-500">{total} total</p>
        </div>
        <div className="flex gap-2">
          <Link to="/contracts/new" className="btn-primary">＋ New Contract</Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by title or party…" className="input max-w-xs text-sm" />
        <select value={status} onChange={e => setStatus(e.target.value)} className="input max-w-xs text-sm">
          {STATUSES.map(s => <option key={s} value={s}>{s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All statuses'}</option>)}
        </select>
      </div>

      <ContractTable contracts={contracts} onDelete={handleDelete} showDelete={true} />
    </div>
  );
}