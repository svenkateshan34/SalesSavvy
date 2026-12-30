import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/client';
import { useRealtimeEvents } from '../hooks/useRealtime';
import { formatPrice } from '../utils/currency';

const STEPS = ['PENDING', 'APPROVED', 'SHIPPED', 'DELIVERED'];

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = () => {
    api.get('/orders')
      .then((res) => setOrders(res.data || []))
      .catch((err) => setError(getErrorMessage(err, 'Failed to fetch orders.')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  useRealtimeEvents(
    ['ORDER_CREATED', 'ORDER_STATUS_UPDATED', 'PAYMENT_COMPLETED', 'PAYMENT_STATUS_UPDATED'],
    loadOrders
  );

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary"></div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">
          <i className="bi bi-box-seam me-2 text-primary"></i>My Orders &amp; Tracking
        </h2>
        <Link to="/" className="btn btn-outline-primary rounded-pill">
          Shop More
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {orders.length === 0 ? (
        <div className="ss-card p-5 text-center">
          <i className="bi bi-receipt fs-1 text-muted"></i>
          <h4 className="mt-3">No orders yet</h4>
          <p className="text-muted">Once you place an order, you can track its live status here.</p>
          <Link to="/" className="btn ss-btn-primary rounded-pill px-4">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="d-flex flex-column gap-4">
          {orders.map((order) => {
            const currentIdx = STEPS.indexOf(order.status);
            const isCancelled = order.status === 'CANCELLED';
            return (
              <div key={order.id} className="ss-card p-4">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-3 border-bottom">
                  <div>
                    <div className="d-flex align-items-center gap-2">
                      <h5 className="fw-bold mb-0">{order.orderNumber}</h5>
                      <span
                        className={`badge ${
                          isCancelled
                            ? 'bg-danger-subtle text-danger'
                            : order.status === 'DELIVERED'
                            ? 'bg-success-subtle text-success'
                            : 'bg-primary-subtle text-primary'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <small className="text-muted">
                      Placed {new Date(order.createdAt).toLocaleString()} &middot; {order.shippingMethodLabel}
                    </small>
                  </div>

                  <div className="text-md-end">
                    <div className="fs-5 fw-bold">{formatPrice(order.totalAmount)}</div>
                    {order.payment ? (
                      <small className="text-success fw-medium">
                        <i className="bi bi-check-circle-fill me-1"></i>
                        Paid via {order.payment.gateway} ({order.payment.status})
                      </small>
                    ) : !isCancelled ? (
                      <Link
                        to={`/checkout?orderId=${order.id}`}
                        className="btn btn-sm ss-btn-primary rounded-pill mt-1"
                      >
                        Complete Payment
                      </Link>
                    ) : null}
                  </div>
                </div>

                {!isCancelled && (
                  <div className="ss-timeline">
                    {STEPS.map((step, idx) => {
                      const cls =
                        idx < currentIdx
                          ? 'completed'
                          : idx === currentIdx
                          ? 'current'
                          : '';
                      return (
                        <div key={step} className={`ss-timeline-step ${cls}`}>
                          <div className="ss-timeline-dot">
                            {idx < currentIdx ? <i className="bi bi-check"></i> : idx + 1}
                          </div>
                          <div className="small fw-semibold">{step}</div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="row g-3 mt-3 pt-3 border-top">
                  <div className="col-md-8">
                    <div className="small fw-semibold text-muted mb-2">ITEMS</div>
                    {order.items.map((item) => (
                      <div key={item.id} className="d-flex justify-content-between small py-1">
                        <span>
                          {item.productName} <span className="text-muted">× {item.quantity}</span>
                        </span>
                        <span className="fw-medium">{formatPrice(item.lineTotal)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="col-md-4 bg-light rounded-3 p-3 small">
                    <div className="fw-semibold text-muted mb-1">SHIPPING TO</div>
                    <div className="fw-semibold">{order.shippingName}</div>
                    <div>{order.shippingAddress}</div>
                    <div className="text-muted">{order.shippingPhone}</div>
                    {order.payment?.transactionId && (
                      <div className="mt-2 pt-2 border-top text-muted">
                        Tx: <span className="font-monospace">{order.payment.transactionId}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
