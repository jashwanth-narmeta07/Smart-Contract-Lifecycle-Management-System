import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { capitalize, roleBadgeClass } from '../../utils/helpers';

const navByRole = {
  admin: [
    { section: 'Overview' },
    { to: '/admin/dashboard',   icon: '⊞', label: 'Dashboard' },
    { to: '/admin/contracts',   icon: '📄', label: 'All Contracts' },
    { to: '/contracts/new',     icon: '＋', label: 'New Contract' },
    { section: 'Administration' },
    { to: '/admin/users',       icon: '👥', label: 'Users & Roles' },
    { to: '/admin/permissions', icon: '🛡', label: 'Permissions' },
  ],
  manager: [
    { section: 'Overview' },
    { to: '/manager/dashboard', icon: '⊞', label: 'Dashboard' },
    { to: '/manager/contracts', icon: '📄', label: 'Team Contracts' },
    { to: '/contracts/new',     icon: '＋', label: 'New Contract' },
    { section: 'Workflow' },
    { to: '/manager/approvals', icon: '✓', label: 'Review Queue' },
  ],
  employee: [
    { section: 'My Workspace' },
    { to: '/employee/dashboard',     icon: '⊞', label: 'Dashboard' },
    { to: '/employee/contracts',     icon: '📄', label: 'My Contracts' },
    { to: '/contracts/new',          icon: '＋', label: 'New Contract' },
    { to: '/employee/notifications', icon: '🔔', label: 'Notifications' },
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const nav = navByRole[user?.role] || [];

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-56' : 'w-16'} flex-shrink-0 bg-white border-r border-gray-200 flex flex-col transition-all duration-200`}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-gray-200">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0">C</div>
          {sidebarOpen && <span className="font-semibold text-gray-900 text-sm">ContractOS</span>}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {nav.map((item, i) => {
            if (item.section) return sidebarOpen
              ? <p key={i} className="px-3 pt-4 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">{item.section}</p>
              : <div key={i} className="border-t border-gray-100 my-2" />;
            return (
              <NavLink key={i} to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${isActive ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`
                }>
                <span className="text-base flex-shrink-0">{item.icon}</span>
                {sidebarOpen && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* User info */}
        <div className="border-t border-gray-200 p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-semibold flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            {sidebarOpen && (
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-900 truncate">{user?.name}</p>
                <span className={`text-xs ${roleBadgeClass(user?.role)}`}>{capitalize(user?.role)}</span>
              </div>
            )}
          </div>
          <button onClick={handleLogout} className="w-full text-left px-2 py-1.5 text-xs text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors">
            {sidebarOpen ? '← Log out' : '←'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between flex-shrink-0">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-400 hover:text-gray-600 text-lg">☰</button>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">{user?.department || 'ContractOS'}</span>
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-semibold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
