import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { userAPI } from '../../services/api';
import PasswordInput from '../../components/shared/PasswordInput';
import { capitalize, roleBadgeClass } from '../../utils/helpers';

const ROLES = ['admin', 'manager', 'employee'];

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'employee', department: '' });

  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', department: '', role: 'employee', isActive: true });

  const load = () => userAPI.getAll()
    .then(r => setUsers(Array.isArray(r.data?.users) ? r.data.users : []))
    .catch((err) => {
      console.error('Failed to load users:', err.response?.data || err.message);
      toast.error(err.response?.data?.message || 'Failed to load users');
      setUsers([]);
    });
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await userAPI.create(form);
      toast.success('User created');
      setShowForm(false);
      setForm({ name: '', email: '', password: '', role: 'employee', department: '' });
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create user'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this user?')) return;
    try { await userAPI.delete(id); toast.success('User removed'); load(); }
    catch { toast.error('Failed to remove user'); }
  };

  const handleRoleChange = async (id, role) => {
    try { await userAPI.changeRole(id, role); toast.success('Role updated'); load(); }
    catch { toast.error('Failed to update role'); }
  };

  const openEdit = (u) => {
    setEditingUser(u);
    setEditForm({ name: u.name, email: u.email, department: u.department || '', role: u.role, isActive: u.isActive });
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    try {
      await userAPI.update(editingUser._id, editForm);
      toast.success('User updated');
      setEditingUser(null);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update user'); }
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Users & Roles</h1>
          <p className="text-sm text-gray-500 mt-0.5">Add, edit, or change the role of employees and managers</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">＋ Invite User</button>
      </div>

      {showForm && (
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">New user</h2>
          <form onSubmit={handleCreate} className="grid grid-cols-2 gap-4">
            <div><label className="label">Name</label><input required className="input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
            <div><label className="label">Email</label><input required type="email" className="input" value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
            <div><label className="label">Password</label><PasswordInput required minLength={6} value={form.password} onChange={e => setForm({...form, password: e.target.value})} /></div>
            <div><label className="label">Department</label><input className="input" value={form.department} onChange={e => setForm({...form, department: e.target.value})} /></div>
            <div>
              <label className="label">Role</label>
              <select className="input" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                {ROLES.map(r => <option key={r} value={r}>{capitalize(r)}</option>)}
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button type="submit" className="btn-primary">Create</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {editingUser && (
        <div className="card p-5 border-2 border-indigo-200">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Edit {editingUser.name}</h2>
          <form onSubmit={handleEditSave} className="grid grid-cols-2 gap-4">
            <div><label className="label">Name</label><input required className="input" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} /></div>
            <div><label className="label">Email</label><input required type="email" className="input" value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} /></div>
            <div><label className="label">Department</label><input className="input" value={editForm.department} onChange={e => setEditForm({...editForm, department: e.target.value})} /></div>
            <div>
              <label className="label">Role</label>
              <select className="input" value={editForm.role} onChange={e => setEditForm({...editForm, role: e.target.value})}>
                {ROLES.map(r => <option key={r} value={r}>{capitalize(r)}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <input id="isActive" type="checkbox" checked={editForm.isActive} onChange={e => setEditForm({...editForm, isActive: e.target.checked})} />
              <label htmlFor="isActive" className="text-sm text-gray-600">Account active</label>
            </div>
            <div className="flex items-end gap-2">
              <button type="submit" className="btn-primary">Save changes</button>
              <button type="button" onClick={() => setEditingUser(null)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {['User', 'Role', 'Department', 'Status', 'Actions'].map(h =>
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map(u => (
              <tr key={u._id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-semibold flex-shrink-0">
                      {u.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{u.name}</p>
                      <p className="text-xs text-gray-400">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <select value={u.role} onChange={e => handleRoleChange(u._id, e.target.value)}
                    className="text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none focus:border-indigo-400">
                    {ROLES.map(r => <option key={r} value={r}>{capitalize(r)}</option>)}
                  </select>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">{u.department || '—'}</td>
                <td className="px-4 py-3">
                  <span className={u.isActive ? 'badge-active' : 'badge-expired'}>{u.isActive ? 'Active' : 'Inactive'}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <button onClick={() => openEdit(u)} className="text-xs text-indigo-600 hover:underline">Edit</button>
                    <button onClick={() => handleDelete(u._id)} className="text-xs text-red-500 hover:underline">Remove</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}