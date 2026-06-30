import React from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDate, statusBadgeClass, capitalize } from '../../utils/helpers';

export default function ContractTable({ contracts = [], onDelete, showDelete = false }) {
  const navigate = useNavigate();

  if (!contracts.length) {
    return (
      <div className="card p-12 text-center text-gray-400 text-sm">
        No contracts found.
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {['Contract', 'Type', 'Counterparty', 'End Date', 'Status', ''].map(h => (
              <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {contracts.map(c => (
            <tr key={c._id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => navigate(`/contracts/${c._id}`)}>
              <td className="px-4 py-3">
                <p className="text-sm font-medium text-gray-900">{c.title}</p>
                <p className="text-xs text-gray-400">{c.department}</p>
              </td>
              <td className="px-4 py-3 text-xs text-gray-500">{capitalize(c.type)}</td>
              <td className="px-4 py-3 text-xs text-gray-600">{c.parties?.[0]}</td>
              <td className="px-4 py-3 text-xs text-gray-600">{formatDate(c.endDate)}</td>
              <td className="px-4 py-3">
                <span className={statusBadgeClass(c.status)}>{capitalize(c.status)}</span>
              </td>
              <td className="px-4 py-3 text-right" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-end gap-2">
                  <button onClick={() => navigate(`/contracts/${c._id}/edit`)}
                    className="text-xs text-indigo-600 hover:underline">Edit</button>
                  {showDelete && onDelete && (
                    <button onClick={() => onDelete(c._id)}
                      className="text-xs text-red-500 hover:underline">Delete</button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
