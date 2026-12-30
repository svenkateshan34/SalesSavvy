import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/currency';

const FALLBACK_IMG = 'https://placehold.co/120x120/f3f4f6/6b7280?text=Item';

export default function CartDrawer() {
  const { cart, isCartOpen, closeCart, updateCartItem, removeCartItem, isCustomer } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  if (!isCartOpen) return null;

  const items = cart?.items || [];
  const subtotal = Number(cart?.subtotal || 0);
  const freeShippingGoal = 100;
  const remaining = Math.max(0, freeShippingGoal - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / freeShippingGoal) * 100));

  const handleQty = async (itemId, nextQty) => {
    setError('');
    try {
      await updateCartItem(itemId, nextQty);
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

  const goTo = (path) => {
    closeCart();
    navigate(path);
  };

  return (
    <>
      <div className="ss-drawer-backdrop" onClick={closeCart} />
      <aside className="ss-cart-drawer" aria-label="Shopping Cart">
        <div className="p-3 px-4 border-bottom d-flex justify-content-between align-items-center">
          <div>
            <h5 className="fw-bold mb-0">Shopping Bag</h5>
            <small className="text-muted">{cart?.totalItems || 0} item(s)</small>
          </div>
          <button className="btn-close" onClick={closeCart} aria-label="Close bag" />
        </div>

        <div className="px-4 py-2 bg-light border-bottom">
          <div className="small text-secondary mb-1">
            {remaining === 0 ? (
              <span className="text-success fw-semibold">
                <i className="bi bi-check-circle-fill me-1"></i>
                Eligible for priority express rates!
              </span>
            ) : (
              <>
                Add <strong>{formatPrice(remaining)}</strong> more to reach {formatPrice(freeShippingGoal)} order milestone
              </>
            )}
          </div>
          <div className="progress" style={{ height: 5 }}>
            <div className="progress-bar bg-primary" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <div className="flex-grow-1 overflow-auto p-4">
          {error && <div className="alert alert-danger py-2 small">{error}</div>}

          {items.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-bag fs-1 text-muted"></i>
              <p className="fw-semibold mt-3 mb-1">Your bag is empty</p>
              <p className="small text-muted mb-3">Add products from our catalog to get started.</p>
              <button className="btn ss-btn-dark btn-sm rounded-pill px-4" onClick={closeCart}>
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {items.map((item) => (
                <div key={item.id} className="d-flex gap-3 pb-3 border-bottom">
                  <img
                    src={item.imageUrl || FALLBACK_IMG}
                    alt={item.productName}
                    className="rounded-3 border flex-shrink-0"
                    style={{ width: 68, height: 68, objectFit: 'cover' }}
                  />
                  <div className="flex-grow-1 min-w-0">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div className="fw-semibold small text-truncate">{item.productName}</div>
                      <button
                        className="btn btn-link p-0 text-muted small"
                        title="Remove"
                        onClick={() => handleRemove(item.id)}
                      >
                        <i className="bi bi-x-lg"></i>
                      </button>
                    </div>
                    <div className="text-muted small mb-2">{formatPrice(item.unitPrice)}</div>
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="input-group input-group-sm" style={{ width: 100 }}>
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
                      <span className="fw-bold small">{formatPrice(item.lineTotal)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-4 border-top bg-light">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="text-muted fw-medium">Subtotal</span>
              <span className="fs-5 fw-bold">{formatPrice(subtotal)}</span>
            </div>
            <div className="d-grid gap-2">
              <button
                className="btn ss-btn-primary rounded-pill py-2"
                onClick={() => goTo(isCustomer ? '/checkout' : '/login')}
              >
                {isCustomer ? 'Proceed to Checkout' : 'Sign In to Checkout'}
              </button>
              <button
                className="btn btn-outline-dark rounded-pill py-2"
                onClick={() => goTo('/cart')}
              >
                View Full Cart
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
