import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { contractAPI } from '../../services/api';
import StatCard from '../../components/shared/StatCard';
import ContractTable from '../../components/shared/ContractTable';
import toast from 'react-hot-toast';

export default function ManagerDashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [needApproval, setNeedApproval] = useState([]);

  useEffect(() => {
    contractAPI.getStats().then(r => setStats(r.data.stats)).catch(() => {});
    contractAPI.getAll({ limit: 5 }).then(r => setRecent(r.data.contracts)).catch(() => {});
    contractAPI.getAll({ status: 'review', limit: 5 }).then(r => setNeedApproval(r.data.contracts)).catch(() => {});
  }, []);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Manager Dashboard</h1>
          <p className="text-sm text-gray-500">Department overview</p>
        </div>
        <Link to="/contracts/new" className="btn-primary">＋ New Contract</Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Team Contracts" value={stats?.total} />
        <StatCard label="Active" value={stats?.active} delta="Running" />
        <StatCard label="Awaiting Approval" value={stats?.pendingReview} deltaType="warn" delta="Needs action" />
        <StatCard label="Expiring in 30d" value={stats?.expiringSoon} deltaType="warn" delta="Review needed" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-700">Recent Contracts</h2>
            <Link to="/manager/contracts" className="text-xs text-indigo-600 hover:underline">View all →</Link>
          </div>
          <ContractTable contracts={recent} />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Needs Approval</h2>
          {needApproval.length === 0
            ? <div className="card p-6 text-center text-gray-400 text-sm">No pending approvals</div>
            : needApproval.map(c => (
              <div key={c._id} className="card p-3 mb-2">
                <p className="text-sm font-medium text-gray-900">{c.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{c.parties?.[0]}</p>
                <div className="flex gap-2 mt-2">
                  <Link to={`/contracts/${c._id}`} className="text-xs text-indigo-600 hover:underline">Review →</Link>
                </div>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
}