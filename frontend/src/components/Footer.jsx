import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white border-top mt-auto py-4">
      <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
        <div className="text-muted small">
          <strong className="text-dark">Sales Savvy</strong> &copy; {new Date().getFullYear()} — E-Commerce Platform for Small &amp; Medium Businesses.
        </div>
        <div className="d-flex gap-3 small">
          <span className="text-muted"><i className="bi bi-shield-check text-success me-1"></i>JWT &amp; AES-256 Secured</span>
          <span className="text-muted"><i className="bi bi-credit-card text-primary me-1"></i>Stripe · Razorpay · PayPal</span>
          <Link to="/admin/login" className="text-decoration-none text-secondary">Admin Portal</Link>
        </div>
      </div>
    </footer>
  );
}
