import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useRealtimeStatus } from '../hooks/useRealtime';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const isLive = useRealtimeStatus();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="d-flex flex-column flex-lg-row min-vh-100">
      <aside className="ss-admin-sidebar p-3 d-flex flex-column">
        <div className="d-flex align-items-center gap-2 px-2 py-2 mb-3 border-bottom border-secondary border-opacity-25">
          <span
            className="d-inline-flex align-items-center justify-content-center rounded-3 text-white"
            style={{ width: 34, height: 34, background: 'var(--ss-primary)' }}
          >
            <i className="bi bi-shield-lock-fill"></i>
          </span>
          <div>
            <div className="fw-bold text-white lh-sm d-flex align-items-center gap-2">
              <span>Sales Savvy</span>
              <span className={`badge rounded-pill ${isLive ? 'bg-success' : 'bg-secondary'}`} style={{ fontSize: '0.65rem' }}>
                {isLive ? 'LIVE' : 'OFFLINE'}
              </span>
            </div>
            <small className="text-secondary">Admin Control Center</small>
          </div>
        </div>

        <nav className="d-flex flex-column gap-1 flex-grow-1">
          <NavLink className="ss-admin-nav-link" to="/admin" end>
            <i className="bi bi-graph-up-arrow"></i>
            <span>Dashboard & Reports</span>
          </NavLink>
          <NavLink className="ss-admin-nav-link" to="/admin/products">
            <i className="bi bi-box-seam"></i>
            <span>Products & Categories</span>
          </NavLink>
          <NavLink className="ss-admin-nav-link" to="/admin/orders">
            <i className="bi bi-receipt"></i>
            <span>Orders</span>
          </NavLink>
          <NavLink className="ss-admin-nav-link" to="/admin/payments">
            <i className="bi bi-credit-card"></i>
            <span>Payments</span>
          </NavLink>
          <NavLink className="ss-admin-nav-link" to="/admin/users">
            <i className="bi bi-people"></i>
            <span>Users</span>
          </NavLink>
        </nav>

        <div className="mt-4 pt-3 border-top border-secondary border-opacity-25">
          <div className="px-2 mb-2">
            <div className="small text-white fw-semibold">{user?.fullName}</div>
            <div className="small text-secondary text-truncate">{user?.email}</div>
          </div>
          <div className="d-flex gap-2">
            <Link to="/" className="btn btn-sm btn-outline-light flex-fill">
              <i className="bi bi-shop me-1"></i>Storefront
            </Link>
            <button onClick={handleLogout} className="btn btn-sm btn-outline-danger">
              <i className="bi bi-box-arrow-right"></i>
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-grow-1 p-3 p-lg-4 bg-light">
        <Outlet />
      </main>
    </div>
  );
}
