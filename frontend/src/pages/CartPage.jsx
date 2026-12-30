import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/currency';

const FALLBACK_IMG = 'https://placehold.co/160x160/f3f4f6/6b7280?text=Item';

export default function CartPage() {
  const { cart, isCustomer, updateCartItem, removeCartItem } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const items = cart?.items || [];

  const handleQty = async (itemId, newQty) => {
    setError('');
    try {
      await updateCartItem(itemId, newQty);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleRemove = async (itemId) => {
    setError('');
    try {
      await removeCartItem(itemId);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">
          <i className="bi bi-bag me-2 text-primary"></i>Shopping Cart
        </h2>
        <Link to="/" className="btn btn-outline-dark rounded-pill">
          Continue Shopping
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {items.length === 0 ? (
        <div className="ss-card p-5 text-center">
          <i className="bi bi-bag-x fs-1 text-muted"></i>
          <h4 className="mt-3">Your cart is empty</h4>
          <p className="text-muted">Explore our catalog and add products to get started.</p>
          <Link to="/" className="btn ss-btn-primary rounded-pill px-4">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="ss-card p-3 p-md-4">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  className={`d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 py-3 ${
                    idx !== items.length - 1 ? 'border-bottom' : ''
                  }`}
                >
                  <div className="d-flex align-items-center gap-3">
                    <img
                      src={item.imageUrl || FALLBACK_IMG}
                      alt={item.productName}
                      className="rounded-3 border"
                      style={{ width: 76, height: 76, objectFit: 'cover' }}
                    />
                    <div>
                      <Link
                        to={`/products/${item.productId}`}
                        className="fw-semibold text-dark text-decoration-none"
                      >
                        {item.productName}
                      </Link>
                      <div className="small text-muted">SKU: {item.productSku}</div>
                      <div className="small text-primary fw-medium">
                        {formatPrice(item.unitPrice)} each
                      </div>
                    </div>
                  </div>

                  <div className="d-flex align-items-center gap-3">
                    <div className="input-group input-group-sm" style={{ width: 115 }}>
                      <button
                        className="btn btn-outline-secondary"
                        onClick={() => handleQty(item.id, item.quantity - 1)}
                      >
                        -
                      </button>
                      <input
                        type="text"
                        readOnly
                        className="form-control text-center bg-white"
                        value={item.quantity}
                      />
                      <button
                        className="btn btn-outline-secondary"
                        disabled={item.quantity >= item.availableStock}
                        onClick={() => handleQty(item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <div className="fw-bold text-end" style={{ minWidth: 85 }}>
                      {formatPrice(item.lineTotal)}
                    </div>

                    <button
                      className="btn btn-sm btn-outline-danger"
                      title="Remove item"
                      onClick={() => handleRemove(item.id)}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="ss-card p-4">
              <h5 className="fw-bold mb-3">Order Summary</h5>
              <div className="d-flex justify-content-between mb-2 text-muted">
                <span>Items ({cart.totalItems})</span>
                <span>{formatPrice(cart.subtotal)}</span>
              </div>
              <div className="d-flex justify-content-between mb-3 text-muted">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
              <hr />
              <div className="d-flex justify-content-between fs-5 fw-bold mb-4">
                <span>Subtotal</span>
                <span>{formatPrice(cart.subtotal)}</span>
              </div>
              <button
                className="btn ss-btn-primary btn-lg w-100 rounded-pill"
                onClick={() => navigate(isCustomer ? '/checkout' : '/login', { state: { from: { pathname: '/checkout' } } })}
              >
                {isCustomer ? 'Proceed to Checkout' : 'Sign In to Checkout'}{' '}
                <i className="bi bi-arrow-right ms-1"></i>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
