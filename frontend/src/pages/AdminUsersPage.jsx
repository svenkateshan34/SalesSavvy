import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client';
import PasswordInput from '../components/PasswordInput';

const EMPTY_USER = {
  fullName: '',
  email: '',
  password: '',
  role: 'CUSTOMER',
  phone: '',
  city: '',
  country: 'USA',
  active: true
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_USER);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const loadUsers = async () => {
    setLoading(true);
    try {
      const params = {};
      if (roleFilter) params.role = roleFilter;
      if (query.trim()) params.query = query.trim();
      const res = await api.get('/admin/users', { params });
      setUsers(res.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [roleFilter, query]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_USER);
    setShowForm(true);
  };

  const openEdit = (u) => {
    setEditingId(u.id);
    setForm({
      fullName: u.fullName,
      email: u.email,
      password: '',
      role: u.role,
      phone: u.phone || '',
      city: u.city || '',
      country: u.country || '',
      active: u.active
    });
    setShowForm(true);
  };

  const saveUser = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      if (editingId) {
        await api.put(`/admin/users/${editingId}`, {
          fullName: form.fullName,
          role: form.role,
          phone: form.phone,
          city: form.city,
          country: form.country,
          active: form.active
        });
        setMsg('User updated.');
      } else {
        await api.post('/admin/users', form);
        setMsg('User created.');
      }
      setShowForm(false);
      await loadUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const toggleActive = async (u) => {
    setMsg('');
    setError('');
    try {
      await api.patch(`/admin/users/${u.id}/status`, null, { params: { active: !u.active } });
      setMsg(`User ${!u.active ? 'activated' : 'deactivated'}.`);
      await loadUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user account?')) return;
    setMsg('');
    setError('');
    try {
      await api.delete(`/admin/users/${id}`);
      setMsg('User deleted.');
      await loadUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">User Management</h2>
          <p className="text-muted mb-0">Add, edit, activate, deactivate, or delete user accounts</p>
        </div>
        <button className="btn ss-btn-primary rounded-pill px-4" onClick={openAdd}>
          <i className="bi bi-person-plus me-1"></i> Add User
        </button>
      </div>

      {msg && <div className="alert alert-success py-2">{msg}</div>}
      {error && <div className="alert alert-danger py-2">{error}</div>}

      <div className="ss-card p-3 mb-3 d-flex flex-wrap gap-2">
        <input
          className="form-control"
          style={{ maxWidth: 320 }}
          placeholder="Search users by name or email..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="form-select"
          style={{ maxWidth: 180 }}
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="CUSTOMER">Customer</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>

      {showForm && (
        <div className="ss-card p-4 mb-4">
          <h5 className="fw-bold mb-3">{editingId ? 'Edit User' : 'Create User'}</h5>
          <form onSubmit={saveUser}>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label fw-medium">Full Name *</label>
                <input
                  className="form-control"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-medium">Email *</label>
                <input
                  type="email"
                  className="form-control"
                  required
                  disabled={Boolean(editingId)}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              {!editingId && (
                <div className="col-md-4">
                  <label className="form-label fw-medium">Password *</label>
                  <PasswordInput
                    minLength={6}
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                </div>
              )}
              <div className="col-md-3">
                <label className="form-label fw-medium">Role</label>
                <select
                  className="form-select"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  <option value="CUSTOMER">CUSTOMER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label fw-medium">Phone</label>
                <input
                  className="form-control"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-medium">City</label>
                <input
                  className="form-control"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </div>
              <div className="col-md-3 d-flex align-items-end">
                <div className="form-check mb-2">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="userActive"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  />
                  <label className="form-check-label" htmlFor="userActive">
                    Active Account
                  </label>
                </div>
              </div>
            </div>
            <div className="d-flex gap-2 mt-3">
              <button type="submit" className="btn ss-btn-primary rounded-pill px-4">Save User</button>
              <button type="button" className="btn btn-outline-secondary rounded-pill" onClick={() => setShowForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="ss-card p-3">
        {loading ? (
          <div className="text-center py-4"><div className="spinner-border text-primary"></div></div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr className="text-muted small">
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="fw-semibold">{u.fullName}</td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge ${u.role === 'ADMIN' ? 'bg-primary' : 'bg-light text-dark border'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="small text-muted">{[u.city, u.country].filter(Boolean).join(', ') || '—'}</td>
                    <td>
                      <span className={`badge ${u.active ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}`}>
                        {u.active ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-primary me-1" onClick={() => openEdit(u)} title="Edit">
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        className={`btn btn-sm ${u.active ? 'btn-outline-warning' : 'btn-outline-success'} me-1`}
                        onClick={() => toggleActive(u)}
                        title={u.active ? 'Deactivate' : 'Activate'}
                      >
                        <i className={`bi ${u.active ? 'bi-pause-circle' : 'bi-play-circle'}`}></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => deleteUser(u.id)} title="Delete">
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
