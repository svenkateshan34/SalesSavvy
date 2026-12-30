import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/currency';

export default function CheckoutPage() {
  const { user, refreshCartCount } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const existingOrderId = searchParams.get('orderId');

  const [cart, setCart] = useState(null);
  const [existingOrder, setExistingOrder] = useState(null);
  const [shippingOptions, setShippingOptions] = useState([]);
  const [gateways, setGateways] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  const [shippingMethod, setShippingMethod] = useState('STANDARD');
  const [shippingName, setShippingName] = useState(user?.fullName || '');
  const [shippingAddress, setShippingAddress] = useState(() => {
    const parts = [user?.address, user?.city, user?.state, user?.postalCode, user?.country].filter(Boolean);
    return parts.join(', ');
  });
  const [shippingPhone, setShippingPhone] = useState(user?.phone || '');

  const [selectedGateway, setSelectedGateway] = useState('STRIPE');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [upiOrEmail, setUpiOrEmail] = useState(user?.email || '');

  useEffect(() => {
    const load = async () => {
      try {
        const [shipRes, gwRes] = await Promise.all([
          api.get('/catalog/shipping-methods'),
          api.get('/payments/gateways')
        ]);
        setShippingOptions(shipRes.data || []);
        setGateways(gwRes.data || []);

        if (existingOrderId) {
          const orderRes = await api.get(`/orders/${existingOrderId}`);
          setExistingOrder(orderRes.data);
        } else {
          const cartRes = await api.get('/cart');
          setCart(cartRes.data);
        }
      } catch (err) {
        setError(getErrorMessage(err, 'Unable to initialize checkout.'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [existingOrderId]);

  const activeShipping = shippingOptions.find((s) => s.code === shippingMethod);
  const subtotal = existingOrder ? Number(existingOrder.subtotal) : Number(cart?.subtotal || 0);
  const shippingCost = existingOrder
    ? Number(existingOrder.shippingCost)
    : Number(activeShipping?.cost || 0);
  const totalAmount = subtotal + shippingCost;

  const handleCheckout = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      let targetOrder = existingOrder;
      if (!targetOrder) {
        const orderRes = await api.post('/orders', {
          shippingMethod,
          shippingName,
          shippingAddress,
          shippingPhone
        });
        targetOrder = orderRes.data;
        await refreshCartCount();
      }

      const digits = cardNumber.replace(/\D/g, '');
      const cardLast4 = digits.length >= 4 ? digits.slice(-4) : '4242';

      const payRes = await api.post('/payments/charge', {
        orderId: targetOrder.id,
        gateway: selectedGateway,
        accountIdentifier: upiOrEmail,
        cardLast4,
        paymentMethodLabel: selectedGateway === 'STRIPE' ? 'Visa' : selectedGateway === 'RAZORPAY' ? 'UPI / Card' : 'PayPal Wallet'
      });

      setConfirmation({ order: targetOrder, payment: payRes.data });
    } catch (err) {
      setError(getErrorMessage(err, 'Checkout failed. Please review your details.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary"></div>
      </div>
    );
  }

  if (confirmation) {
    const { order, payment } = confirmation;
    return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-7">
            <div className="ss-card p-4 p-md-5 text-center">
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-circle bg-success-subtle text-success mb-3"
                style={{ width: 68, height: 68 }}
              >
                <i className="bi bi-check-lg fs-1"></i>
              </span>
              <h2 className="fw-bold mb-2">Payment Successful!</h2>
              <p className="text-muted mb-4">
                Your order <strong>{order.orderNumber}</strong> has been placed and paid securely.
              </p>

              <div className="bg-light rounded-4 p-3 text-start border mb-4">
                <div className="row g-2 small">
                  <div className="col-sm-6">
                    <div className="text-muted">Transaction ID</div>
                    <div className="fw-semibold font-monospace">{payment.transactionId}</div>
                  </div>
                  <div className="col-sm-6">
                    <div className="text-muted">Gateway &amp; Method</div>
                    <div className="fw-semibold">{payment.gateway} ({payment.maskedAccount})</div>
                  </div>
                  <div className="col-sm-6">
                    <div className="text-muted">Total Paid</div>
                    <div className="fw-bold text-success">{formatPrice(payment.amount)}</div>
                  </div>
                  <div className="col-sm-6">
                    <div className="text-muted">Order Status</div>
                    <div><span className="badge bg-warning-subtle text-warning-emphasis">{order.status}</span></div>
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-center gap-2">
                <Link to="/orders" className="btn ss-btn-primary rounded-pill px-4">
                  Track My Order
                </Link>
                <Link to="/" className="btn btn-outline-secondary rounded-pill px-4">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!existingOrder && (!cart || cart.items.length === 0)) {
    return (
      <div className="container py-5 text-center">
        <div className="ss-card p-5">
          <h4>Your cart is empty</h4>
          <p className="text-muted">Add items to your cart before checking out.</p>
          <button className="btn ss-btn-primary rounded-pill px-4" onClick={() => navigate('/')}>
            Shop Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">
        <i className="bi bi-lock-fill text-success me-2"></i>Secure Checkout
      </h2>

      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleCheckout}>
        <div className="row g-4">
          <div className="col-lg-8">
            {!existingOrder && (
              <>
                <div className="ss-card p-4 mb-4">
                  <h5 className="fw-bold mb-3">1. Shipping Details</h5>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Recipient Name *</label>
                      <input
                        className="form-control"
                        required
                        value={shippingName}
                        onChange={(e) => setShippingName(e.target.value)}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-medium">Contact Phone *</label>
                      <input
                        className="form-control"
                        required
                        value={shippingPhone}
                        onChange={(e) => setShippingPhone(e.target.value)}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-medium">Full Delivery Address *</label>
                      <textarea
                        className="form-control"
                        rows={2}
                        required
                        value={shippingAddress}
                        onChange={(e) => setShippingAddress(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="ss-card p-4 mb-4">
                  <h5 className="fw-bold mb-3">2. Shipping Method</h5>
                  <div className="d-flex flex-column gap-2">
                    {shippingOptions.map((opt) => (
                      <label
                        key={opt.code}
                        className={`ss-gateway-option d-flex justify-content-between align-items-center ${
                          shippingMethod === opt.code ? 'selected' : ''
                        }`}
                      >
                        <div className="d-flex align-items-center gap-2">
                          <input
                            type="radio"
                            name="shippingMethod"
                            checked={shippingMethod === opt.code}
                            onChange={() => setShippingMethod(opt.code)}
                          />
                          <span className="fw-medium">{opt.label}</span>
                        </div>
                        <span className="fw-bold">{formatPrice(opt.cost)}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="ss-card p-4">
              <h5 className="fw-bold mb-3">
                {existingOrder ? `Pay for Order ${existingOrder.orderNumber}` : '3. Payment Gateway'}
              </h5>
              <div className="row g-3 mb-3">
                {gateways.map((gw) => (
                  <div key={gw.gateway} className="col-md-4">
                    <div
                      className={`ss-gateway-option h-100 ${
                        selectedGateway === gw.gateway ? 'selected' : ''
                      }`}
                      onClick={() => setSelectedGateway(gw.gateway)}
                    >
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <strong>{gw.gateway}</strong>
                        <input
                          type="radio"
                          name="gateway"
                          checked={selectedGateway === gw.gateway}
                          onChange={() => setSelectedGateway(gw.gateway)}
                        />
                      </div>
                      <div className="small text-muted">{gw.displayName}</div>
                    </div>
                  </div>
                ))}
              </div>

              {selectedGateway === 'STRIPE' && (
                <div className="p-3 bg-light rounded-3 border">
                  <div className="row g-3">
                    <div className="col-md-8">
                      <label className="form-label small fw-medium">Card Number (Encrypted Tokenized)</label>
                      <input
                        className="form-control"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-medium">Expiry / CVC</label>
                      <input className="form-control" defaultValue="12/28 · 424" required />
                    </div>
                  </div>
                </div>
              )}

              {selectedGateway === 'RAZORPAY' && (
                <div className="p-3 bg-light rounded-3 border">
                  <label className="form-label small fw-medium">UPI ID or Card Last 4 Digits</label>
                  <input
                    className="form-control"
                    placeholder="alex@okaxis"
                    value={upiOrEmail}
                    onChange={(e) => setUpiOrEmail(e.target.value)}
                    required
                  />
                </div>
              )}

              {selectedGateway === 'PAYPAL' && (
                <div className="p-3 bg-light rounded-3 border">
                  <label className="form-label small fw-medium">PayPal Account Email</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="buyer@paypal.com"
                    value={upiOrEmail}
                    onChange={(e) => setUpiOrEmail(e.target.value)}
                    required
                  />
                </div>
              )}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="ss-card p-4">
              <h5 className="fw-bold mb-3">Order Summary</h5>
              <div className="d-flex justify-content-between mb-2 text-muted">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2 text-muted">
                <span>Shipping</span>
                <span>{formatPrice(shippingCost)}</span>
              </div>
              <hr />
              <div className="d-flex justify-content-between fs-5 fw-bold mb-4">
                <span>Total</span>
                <span className="text-primary">{formatPrice(totalAmount)}</span>
              </div>

              <button
                type="submit"
                className="btn ss-btn-primary btn-lg w-100 rounded-pill"
                disabled={submitting}
              >
                {submitting ? 'Processing Payment...' : `Pay ${formatPrice(totalAmount)} with ${selectedGateway}`}
              </button>
              <div className="text-center small text-muted mt-3">
                <i className="bi bi-shield-check text-success me-1"></i>
                AES-256 encrypted transaction storage
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
