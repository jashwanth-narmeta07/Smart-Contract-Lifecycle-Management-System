import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { contractAPI } from '../../services/api';
import ContractTable from '../../components/shared/ContractTable';
import toast from 'react-hot-toast';

const STATUSES = ['', 'draft', 'review', 'active', 'expired'];

export default function ManagerContracts() {
  const [contracts, setContracts] = useState([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    contractAPI.getAll({ status: status || undefined, search: search || undefined })
      .then(r => setContracts(r.data.contracts))
      .catch(() => toast.error('Failed to load'));
  }, [status, search]);

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Team Contracts</h1>
        <Link to="/contracts/new" className="btn-primary">＋ New Contract</Link>
      </div>
      <div className="flex gap-3 flex-wrap">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…" className="input max-w-xs text-sm" />
        <select value={status} onChange={e => setStatus(e.target.value)} className="input max-w-xs text-sm">
          {STATUSES.map(s => <option key={s} value={s}>{s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All statuses'}</option>)}
        </select>
      </div>
      <ContractTable contracts={contracts} />
    </div>
  );
}
