import React, { useState } from 'react';

const MOCK_NOTIFICATIONS = [
  { id: 1, read: false, body: 'TechCore Partners NDA is now in review. Your manager will approve shortly.', time: '2 hours ago' },
  { id: 2, read: false, body: 'DataVault Processing Agreement expires in 60 days. Contact your manager to initiate renewal.', time: 'Yesterday' },
  { id: 3, read: true,  body: 'Meridian consulting retainer has been updated. A new draft is available.', time: '3 days ago' },
  { id: 4, read: true,  body: 'BlueStar marketing contract was approved and is now active.', time: '1 week ago' },
];

export default function EmployeeNotifications() {
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  const markAllRead = () => setNotifications(n => n.map(x => ({ ...x, read: true })));

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Notifications</h1>
        <button onClick={markAllRead} className="btn-secondary text-sm">Mark all read</button>
      </div>

      <div className="card divide-y divide-gray-100">
        {notifications.map(n => (
          <div key={n.id} className={`flex gap-3 p-4 ${!n.read ? 'bg-indigo-50' : ''}`}>
            <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${n.read ? 'bg-gray-300' : 'bg-indigo-500'}`} />
            <div>
              <p className="text-sm text-gray-900">{n.body}</p>
              <p className="text-xs text-gray-400 mt-1">{n.time}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Notification preferences</h2>
        <div className="space-y-3">
          {[
            ['Contract status changes', true],
            ['Expiry reminders (30 days)', true],
            ['Approval updates', true],
            ['Document uploads', false],
          ].map(([label, enabled]) => (
            <div key={label} className="flex items-center justify-between">
              <span className="text-sm text-gray-600">{label}</span>
              <span className={enabled ? 'badge-active' : 'badge-draft'}>{enabled ? 'Enabled' : 'Disabled'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
