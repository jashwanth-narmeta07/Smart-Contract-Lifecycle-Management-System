import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { contractAPI } from '../../services/api';
import StatCard from '../../components/shared/StatCard';
import ContractTable from '../../components/shared/ContractTable';
import toast from 'react-hot-toast';

const stages = ['Draft', 'Review', 'Approval', 'Active', 'Renewal', 'Expired'];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    contractAPI.getStats().then(r => setStats(r.data.stats)).catch(() => toast.error('Failed to load stats'));
    contractAPI.getAll({ limit: 5 }).then(r => setRecent(r.data.contracts)).catch(() => {});
  }, []);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Admin Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Full system overview</p>
        </div>
        <Link to="/contracts/new" className="btn-primary">＋ New Contract</Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Contracts" value={stats?.total} delta="System-wide" />
        <StatCard label="Active" value={stats?.active} delta="Currently running" />
        <StatCard label="Pending Review" value={stats?.pendingReview} delta={stats?.pendingReview > 5 ? 'Action needed' : 'On track'} deltaType={stats?.pendingReview > 5 ? 'warn' : 'good'} />
        <StatCard label="Expiring in 30d" value={stats?.expiringSoon} delta="Needs renewal check" deltaType="warn" />
      </div>

      {/* Lifecycle */}
      <div className="card p-4">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Contract Lifecycle</p>
        <div className="flex items-center gap-0 overflow-x-auto">
          {stages.map((s, i) => (
            <React.Fragment key={s}>
              <div className={`flex-shrink-0 text-center px-3 py-2 rounded-lg text-xs font-medium ${
                i === 2 ? 'bg-indigo-100 text-indigo-700' : i < 2 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {s}
              </div>
              {i < stages.length - 1 && <div className="flex-1 h-px bg-gray-200 mx-1 min-w-4" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Recent contracts */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-700">Recent Contracts</h2>
          <Link to="/admin/contracts" className="text-xs text-indigo-600 hover:underline">View all →</Link>
        </div>
        <ContractTable contracts={recent} showDelete={false} />
      </div>
    </div>
  );
}
