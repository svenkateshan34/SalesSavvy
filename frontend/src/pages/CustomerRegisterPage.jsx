import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';

export default function CustomerRegisterPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'USA'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/customer/register', form);
      await setSession(res.data);
      navigate('/', {
        state: {
          welcomeMessage:
            res.data?.message ||
            `Registration successful! A welcome email has been prepared for ${form.email}.`
        }
      });
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-7">
          <div className="ss-card p-4 p-md-5">
            <div className="text-center mb-4">
              <h3 className="fw-bold mb-1">Create Customer Account</h3>
              <p className="text-muted small mb-0">
                Shop faster, save shipping details, and track every order in real time
              </p>
            </div>

            {error && <div className="alert alert-danger py-2 small">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-medium">Full Name *</label>
                  <input name="fullName" className="form-control" required value={form.fullName} onChange={handleChange} />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-medium">Email *</label>
                  <input name="email" type="email" className="form-control" required value={form.email} onChange={handleChange} />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-medium">Password * (min 6 chars)</label>
                  <PasswordInput name="password" minLength={6} required value={form.password} onChange={handleChange} />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-medium">Phone</label>
                  <input name="phone" className="form-control" value={form.phone} onChange={handleChange} />
                </div>
                <div className="col-12">
                  <label className="form-label fw-medium">Street Address</label>
                  <input name="address" className="form-control" value={form.address} onChange={handleChange} />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-medium">City</label>
                  <input name="city" className="form-control" value={form.city} onChange={handleChange} />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-medium">State</label>
                  <input name="state" className="form-control" value={form.state} onChange={handleChange} />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-medium">Postal Code</label>
                  <input name="postalCode" className="form-control" value={form.postalCode} onChange={handleChange} />
                </div>
              </div>

              <button type="submit" className="btn ss-btn-primary w-100 py-2 rounded-pill mt-4" disabled={loading}>
                {loading ? 'Creating account...' : 'Register & Start Shopping'}
              </button>
            </form>

            <div className="text-center mt-4 small">
              <span className="text-muted">Already have a customer account? </span>
              <Link to="/login" className="fw-semibold text-decoration-none">Sign In</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
