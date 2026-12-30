import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';

export default function AccountPage() {
  const { updateStoredUser } = useAuth();
  const [profile, setProfile] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: ''
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/customer/profile')
      .then((res) => setProfile(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      const res = await api.put('/customer/profile', profile);
      setProfile(res.data);
      updateStoredUser(res.data);
      setMsg('Profile details saved successfully.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      const res = await api.put('/customer/password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      setMsg(res.data.message || 'Password updated.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary"></div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">
        <i className="bi bi-person-gear me-2 text-primary"></i>Account Settings
      </h2>

      {msg && <div className="alert alert-success">{msg}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="ss-card p-4">
            <h5 className="fw-bold mb-3">Personal &amp; Shipping Details</h5>
            <form onSubmit={handleProfileSave}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-medium">Full Name</label>
                  <input
                    className="form-control"
                    required
                    value={profile.fullName || ''}
                    onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-medium">Email</label>
                  <input className="form-control" disabled value={profile.email || ''} />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-medium">Phone</label>
                  <input
                    className="form-control"
                    value={profile.phone || ''}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-medium">Country</label>
                  <input
                    className="form-control"
                    value={profile.country || ''}
                    onChange={(e) => setProfile({ ...profile, country: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label fw-medium">Street Address</label>
                  <input
                    className="form-control"
                    value={profile.address || ''}
                    onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-medium">City</label>
                  <input
                    className="form-control"
                    value={profile.city || ''}
                    onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-medium">State</label>
                  <input
                    className="form-control"
                    value={profile.state || ''}
                    onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-medium">Postal Code</label>
                  <input
                    className="form-control"
                    value={profile.postalCode || ''}
                    onChange={(e) => setProfile({ ...profile, postalCode: e.target.value })}
                  />
                </div>
              </div>
              <button type="submit" className="btn ss-btn-primary rounded-pill px-4 mt-4">
                Save Changes
              </button>
            </form>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="ss-card p-4">
            <h5 className="fw-bold mb-3">Change Password</h5>
            <form onSubmit={handlePasswordChange}>
              <div className="mb-3">
                <label className="form-label fw-medium">Current Password</label>
                <PasswordInput
                  required
                  value={passwords.currentPassword}
                  onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-medium">New Password (min 6 chars)</label>
                <PasswordInput
                  minLength={6}
                  required
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-outline-dark rounded-pill px-4">
                Update Password
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
