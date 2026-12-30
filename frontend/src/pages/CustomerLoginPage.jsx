import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';

export default function CustomerLoginPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/customer/login', { email, password });
      await setSession(res.data);
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to sign in.'));
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail('customer@salessavvy.com');
    setPassword('Customer@123');
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="ss-card p-4 p-md-5">
            <div className="text-center mb-4">
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-circle bg-primary-subtle text-primary mb-3"
                style={{ width: 56, height: 56 }}
              >
                <i className="bi bi-person-badge fs-3"></i>
              </span>
              <h3 className="fw-bold mb-1">Customer Sign In</h3>
              <p className="text-muted small mb-0">
                Access your cart, checkout, and track your orders
              </p>
            </div>

            {error && <div className="alert alert-danger py-2 small">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-medium">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-medium">Password</label>
                <PasswordInput
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn ss-btn-primary w-100 py-2 rounded-pill mt-2"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="mt-3 p-3 rounded-3 bg-light border small">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <div className="fw-semibold text-dark">Demo Customer Account</div>
                  <div className="text-muted">customer@salessavvy.com / Customer@123</div>
                </div>
                <button type="button" className="btn btn-sm btn-outline-primary" onClick={fillDemo}>
                  Fill
                </button>
              </div>
            </div>

            <div className="text-center mt-4 small">
              <span className="text-muted">New to Sales Savvy? </span>
              <Link to="/register" className="fw-semibold text-decoration-none">
                Create an Account
              </Link>
              <div className="mt-2">
                <Link to="/admin/login" className="text-secondary text-decoration-none">
                  Are you an administrator? Go to Admin Login &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
