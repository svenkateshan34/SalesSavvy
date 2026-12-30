import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useRealtimeEvents, useRealtimeStatus } from '../hooks/useRealtime';

export default function Navbar() {
  const { isAuthenticated, isAdmin, isCustomer, user, cartCount, openCart, logout } = useAuth();
  const isLive = useRealtimeStatus();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [categories, setCategories] = useState([]);
  const [searchText, setSearchText] = useState(() => searchParams.get('q') || '');

  const activeCategory = location.pathname === '/' ? (searchParams.get('category') || '') : '';

  useEffect(() => {
    setSearchText(searchParams.get('q') || '');
  }, [searchParams]);

  const loadCategories = () => {
    api.get('/catalog/categories')
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useRealtimeEvents(['CATEGORY_UPDATED'], loadCategories);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (activeCategory) next.set('category', activeCategory);
    if (searchText.trim()) next.set('q', searchText.trim());
    const qs = next.toString();
    navigate(qs ? `/?${qs}` : '/');
  };

  const selectCategory = (catId) => {
    const next = new URLSearchParams();
    if (catId) next.set('category', String(catId));
    if (searchText.trim()) next.set('q', searchText.trim());
    const qs = next.toString();
    navigate(qs ? `/?${qs}` : '/');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky-top">
      <nav className="navbar navbar-expand-lg ss-navbar py-2">
        <div className="container gap-2">
          <Link className="navbar-brand fw-bold d-flex align-items-center gap-2 text-dark me-2" to="/">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-3 text-white shadow-sm"
              style={{ width: 36, height: 36, background: '#111827' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </span>
            <span className="tracking-tight fs-5">Sales Savvy</span>
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#ssMainNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse gap-3" id="ssMainNav">
            <form
              className="d-flex flex-grow-1 my-2 my-lg-0 ss-search-input-group"
              style={{ maxWidth: 460 }}
              onSubmit={handleSearchSubmit}
            >
              <div className="input-group">
                <span className="input-group-text bg-light border-0 text-muted">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="search"
                  className="form-control border-0 bg-light"
                  placeholder="Search headphones, keyboards, smart home..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  aria-label="Search products"
                />
                <button className="btn ss-btn-dark px-3" type="submit">
                  Search
                </button>
              </div>
            </form>

            <ul className="navbar-nav ms-auto align-items-lg-center gap-1">
              <li className="nav-item">
                <NavLink className="nav-link fw-medium px-2" to="/" end>
                  Store
                </NavLink>
              </li>
              {isCustomer && (
                <li className="nav-item">
                  <NavLink className="nav-link fw-medium px-2" to="/orders">
                    Orders
                  </NavLink>
                </li>
              )}
              {isAdmin && (
                <li className="nav-item">
                  <NavLink className="nav-link fw-semibold text-primary px-2" to="/admin">
                    <i className="bi bi-speedometer2 me-1"></i>Admin
                  </NavLink>
                </li>
              )}
            </ul>

            <div className="d-flex align-items-center gap-2 mt-2 mt-lg-0">
              {!isAdmin && (
                <button
                  type="button"
                  onClick={openCart}
                  className="btn btn-light border rounded-pill px-3 position-relative d-flex align-items-center gap-2"
                >
                  <i className="bi bi-bag"></i>
                  <span className="fw-medium">Bag</span>
                  {cartCount > 0 && (
                    <span className="badge rounded-pill bg-primary">{cartCount}</span>
                  )}
                </button>
              )}

              {!isAuthenticated ? (
                <>
                  <Link to="/login" className="btn btn-outline-dark rounded-pill px-3">
                    Sign In
                  </Link>
                  <Link to="/register" className="btn ss-btn-primary rounded-pill px-3">
                    Join Free
                  </Link>
                </>
              ) : (
                <div className="dropdown">
                  <button
                    className="btn btn-light border rounded-pill dropdown-toggle d-flex align-items-center gap-2"
                    type="button"
                    data-bs-toggle="dropdown"
                  >
                    <i className="bi bi-person-circle text-primary"></i>
                    <span className="fw-medium">{user?.fullName}</span>
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end shadow border-0">
                    <li className="px-3 py-1 small text-muted">{user?.email}</li>
                    <li><hr className="dropdown-divider" /></li>
                    {isCustomer && (
                      <>
                        <li>
                          <Link className="dropdown-item" to="/cart">
                            <i className="bi bi-bag me-2"></i>Shopping Cart
                          </Link>
                        </li>
                        <li>
                          <Link className="dropdown-item" to="/orders">
                            <i className="bi bi-box-seam me-2"></i>My Orders
                          </Link>
                        </li>
                        <li>
                          <Link className="dropdown-item" to="/account">
                            <i className="bi bi-gear me-2"></i>Account Settings
                          </Link>
                        </li>
                      </>
                    )}
                    {isAdmin && (
                      <li>
                        <Link className="dropdown-item" to="/admin">
                          <i className="bi bi-speedometer2 me-2"></i>Admin Dashboard
                        </Link>
                      </li>
                    )}
                    <li>
                      <button className="dropdown-item text-danger" onClick={handleLogout}>
                        <i className="bi bi-box-arrow-right me-2"></i>Sign Out
                      </button>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Category Navigation Bar */}
      <div className="ss-category-strip py-2">
        <div className="container d-flex align-items-center gap-2 overflow-auto">
          <button
            type="button"
            className={`ss-cat-link ${activeCategory === '' && location.pathname === '/' ? 'active' : ''}`}
            onClick={() => selectCategory('')}
          >
            All Products
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`ss-cat-link ${activeCategory === String(cat.id) ? 'active' : ''}`}
              onClick={() => selectCategory(cat.id)}
            >
              {cat.name}
            </button>
          ))}
          <Link to="/admin/login" className="ms-auto small text-muted text-decoration-none text-nowrap ps-3 d-flex align-items-center gap-2">
            <span
              className={`badge rounded-pill ${isLive ? 'bg-success-subtle text-success' : 'bg-light text-muted border'}`}
              title={isLive ? 'Connected to real-time updates' : 'Reconnecting...'}
            >
              <i className={`bi bi-circle-fill me-1`} style={{ fontSize: '0.5rem' }}></i>
              {isLive ? 'Live' : 'Syncing'}
            </span>
            <span>Admin Portal &rarr;</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
