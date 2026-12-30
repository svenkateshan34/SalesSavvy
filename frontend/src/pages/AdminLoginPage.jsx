import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';

export default function AdminLoginPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/admin/login', { email, password });
      await setSession(res.data);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Admin authentication failed.'));
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail('admin@salessavvy.com');
    setPassword('Admin@123');
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center py-5 px-3"
      style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)' }}
    >
      <div className="card border-0 shadow-lg rounded-4 p-4 p-md-5" style={{ maxWidth: 460, width: '100%' }}>
        <div className="text-center mb-4">
          <span
            className="d-inline-flex align-items-center justify-content-center rounded-3 text-white mb-3"
            style={{ width: 56, height: 56, background: 'var(--ss-primary)' }}
          >
            <i className="bi bi-shield-lock-fill fs-3"></i>
          </span>
          <h3 className="fw-bold mb-1">Admin Control Portal</h3>
          <p className="text-muted small mb-0">
            Restricted access for Sales Savvy administrators only
          </p>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-medium">Admin Email</label>
            <input
              type="email"
              className="form-control"
              required
              placeholder="admin@salessavvy.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-medium">Password</label>
            <PasswordInput
              required
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn ss-btn-primary w-100 py-2 rounded-pill mt-2"
            disabled={loading}
          >
            {loading ? 'Verifying...' : 'Sign In to Admin Panel'}
          </button>
        </form>

        <div className="mt-3 p-3 rounded-3 bg-light border small">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <div className="fw-semibold text-dark">Demo Admin Credentials</div>
              <div className="text-muted">admin@salessavvy.com / Admin@123</div>
            </div>
            <button type="button" className="btn btn-sm btn-outline-primary" onClick={fillDemo}>
              Fill
            </button>
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center mt-4 small">
          <Link to="/" className="text-decoration-none text-secondary">
            &larr; Back to Storefront
          </Link>
          <Link to="/login" className="text-decoration-none fw-medium">
            Customer Login
          </Link>
        </div>
      </div>
    </div>
  );
}
