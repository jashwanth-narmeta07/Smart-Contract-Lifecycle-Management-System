import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { contractAPI } from '../services/api';
import { contractTypes, capitalize } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';

const EMPTY = { title: '', type: 'vendor', parties: '', department: '', startDate: '', endDate: '', value: '', description: '' };

export default function ContractForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const isEdit = Boolean(id);

  // Managers' contracts must be saved under their own department or they
  // won't show up on their own dashboard (which filters by an exact,
  // trimmed match on the manager's department). Pre-fill and lock the
  // field for them instead of relying on free-text entry.
  const isManager = user?.role === 'manager';

  useEffect(() => {
    if (!isEdit && isManager) {
      setForm(f => ({ ...f, department: user.department || '' }));
    }
  }, [isEdit, isManager, user]);

  useEffect(() => {
    if (isEdit) {
      contractAPI.getById(id).then(r => {
        const c = r.data.contract;
        setForm({
          title: c.title, type: c.type, parties: c.parties?.join(', '),
          department: c.department, description: c.description || '',
          startDate: c.startDate?.split('T')[0] || '',
          endDate: c.endDate?.split('T')[0] || '',
          value: c.value || '',
        });
      }).catch(() => toast.error('Failed to load contract'));
    }
  }, [id, isEdit]);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'parties') fd.append('parties', v.split(',').map(s => s.trim()));
        else fd.append(k, v);
      });
      if (file) fd.append('document', file);

      if (isEdit) {
        await contractAPI.update(id, fd);
        toast.success('Contract updated');
      } else {
        await contractAPI.create(fd);
        toast.success('Contract created');
      }
      navigate(-1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-xl font-semibold text-gray-900 mb-5">{isEdit ? 'Edit Contract' : 'New Contract'}</h1>
      <div className="card p-6">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Contract title *</label>
            <input name="title" required value={form.title} onChange={handle} className="input" placeholder="e.g. Apex Supplies Vendor Agreement" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Type *</label>
              <select name="type" value={form.type} onChange={handle} className="input">
                {contractTypes.map(t => <option key={t} value={t}>{capitalize(t)}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Department *</label>
              <input name="department" required value={form.department} onChange={handle} className="input"
                placeholder="e.g. Legal, IT, Finance" readOnly={isManager} disabled={isManager} />
            </div>
          </div>
          <div>
            <label className="label">Counterparties * <span className="text-gray-400 font-normal">(comma-separated)</span></label>
            <input name="parties" required value={form.parties} onChange={handle} className="input" placeholder="Apex Supplies Ltd, Partner Corp" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Start date *</label>
              <input name="startDate" type="date" required value={form.startDate} onChange={handle} className="input" />
            </div>
            <div>
              <label className="label">End date *</label>
              <input name="endDate" type="date" required value={form.endDate} onChange={handle} className="input" />
            </div>
          </div>
          <div>
            <label className="label">Contract value ($)</label>
            <input name="value" type="number" value={form.value} onChange={handle} className="input" placeholder="0" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea name="description" rows={3} value={form.description} onChange={handle} className="input" placeholder="Brief summary of the contract…" />
          </div>
          <div>
            <label className="label">Upload document <span className="text-gray-400 font-normal">(PDF, DOC, DOCX — max 10MB)</span></label>
            <input type="file" accept=".pdf,.doc,.docx" onChange={e => setFile(e.target.files[0])}
              className="block w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Saving…' : isEdit ? 'Update contract' : 'Create contract'}
            </button>
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}