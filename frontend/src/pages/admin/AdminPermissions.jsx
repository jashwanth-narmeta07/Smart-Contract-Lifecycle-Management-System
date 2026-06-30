import React from 'react';

const permissions = [
  {
    role: 'Admin', color: 'purple', icon: '🛡',
    sub: 'Full system access',
    sections: [
      { title: 'Contracts', items: [
        [true,  'Create, edit, delete all contracts'],
        [true,  'Approve or request changes on any contract'],
        [true,  'View all departments'],
        [true,  'Export and archive contracts'],
      ]},
      { title: 'Users', items: [
        [true,  'Invite, edit, and remove users'],
        [true,  'Assign and change roles'],
        [true,  'Configure permissions'],
      ]},
      { title: 'System', items: [
        [true,  'Access audit logs'],
        [true,  'Manage reminder settings'],
        [true,  'Full system settings'],
      ]},
    ],
  },
  {
    role: 'Manager', color: 'blue', icon: '💼',
    sub: 'Department-level access',
    sections: [
      { title: 'Contracts', items: [
        [true,  'Create and edit contracts'],
        [true,  'Approve or request changes on department contracts'],
        [true,  'View own department only'],
        [false, 'Delete or archive contracts'],
      ]},
      { title: 'Users', items: [
        [true,  'View team members'],
        [false, 'Invite, edit, or remove users'],
        [false, 'Change roles'],
      ]},
      { title: 'Reports', items: [
        [true,  'Department reports'],
        [true,  'Expiry calendar'],
        [false, 'System-wide analytics'],
      ]},
    ],
  },
  {
    role: 'Employee', color: 'green', icon: '👤',
    sub: 'Own contracts only',
    sections: [
      { title: 'Contracts', items: [
        [true,  'Create new contracts'],
        [true,  'Edit own contracts while in draft'],
        [true,  'Submit own contracts for review'],
        [true,  'Download documents'],
        [false, 'Approve or edit contracts after they are in review/active'],
      ]},
      { title: 'Users', items: [
        [false, 'View other users'],
        [false, 'Any user management'],
      ]},
      { title: 'Notifications', items: [
        [true,  'Expiry and status alerts'],
        [false, 'System notifications'],
      ]},
    ],
  },
];

const colorMap = {
  purple: 'bg-purple-100 text-purple-800',
  blue:   'bg-blue-100 text-blue-800',
  green:  'bg-green-100 text-green-800',
};
const iconBg = { purple: 'bg-purple-100', blue: 'bg-blue-100', green: 'bg-green-100' };

export default function AdminPermissions() {
  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Permissions</h1>
        <p className="text-sm text-gray-500 mt-0.5">Role-based access control overview</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {permissions.map(p => (
          <div key={p.role} className="card p-5">
            <div className="flex items-center gap-3 pb-4 mb-4 border-b border-gray-100">
              <div className={`w-10 h-10 rounded-full ${iconBg[p.color]} flex items-center justify-center text-lg`}>{p.icon}</div>
              <div>
                <p className="font-semibold text-gray-900">{p.role}</p>
                <p className="text-xs text-gray-500">{p.sub}</p>
              </div>
            </div>
            {p.sections.map(sec => (
              <div key={sec.title} className="mb-4">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">{sec.title}</p>
                {sec.items.map(([allowed, label]) => (
                  <div key={label} className="flex items-start gap-2 py-1">
                    <span className={`text-sm flex-shrink-0 ${allowed ? 'text-green-500' : 'text-gray-300'}`}>{allowed ? '✓' : '✗'}</span>
                    <span className={`text-xs ${allowed ? 'text-gray-700' : 'text-gray-400'}`}>{label}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
