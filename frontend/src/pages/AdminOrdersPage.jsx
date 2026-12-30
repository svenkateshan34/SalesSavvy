import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client';
import { useRealtimeEvents } from '../hooks/useRealtime';
import { formatPrice } from '../utils/currency';

const STATUSES = ['PENDING', 'APPROVED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const loadOrders = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (query.trim()) params.query = query.trim();
      const res = await api.get('/admin/orders', { params });
      setOrders(res.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter, query]);

  useRealtimeEvents(
    ['ORDER_CREATED', 'ORDER_STATUS_UPDATED', 'PAYMENT_COMPLETED', 'PAYMENT_STATUS_UPDATED'],
    loadOrders
  );

  const updateStatus = async (orderId, newStatus) => {
    setError('');
    setMsg('');
    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status: newStatus });
      setMsg(`Order status updated to ${newStatus}.`);
      await loadOrders();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h2 className="fw-bold mb-1">Order Management</h2>
        <p className="text-muted mb-0">Approve, ship, deliver, or cancel customer orders</p>
      </div>

      {msg && <div className="alert alert-success py-2">{msg}</div>}
      {error && <div className="alert alert-danger py-2">{error}</div>}

      <div className="ss-card p-3 mb-3 d-flex flex-wrap gap-2">
        <input
          className="form-control"
          style={{ maxWidth: 320 }}
          placeholder="Search order #, customer name, or email..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="form-select"
          style={{ maxWidth: 200 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="ss-card p-3">
        {loading ? (
          <div className="text-center py-4"><div className="spinner-border text-primary"></div></div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr className="text-muted small">
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <div className="fw-semibold font-monospace">{o.orderNumber}</div>
                      <small className="text-muted">{new Date(o.createdAt).toLocaleDateString()}</small>
                    </td>
                    <td>
                      <div className="fw-medium">{o.customerName}</div>
                      <small className="text-muted">{o.customerEmail}</small>
                    </td>
                    <td className="small">
                      {o.items.map((i) => `${i.productName} ×${i.quantity}`).join(', ')}
                    </td>
                    <td className="fw-bold">{formatPrice(o.totalAmount)}</td>
                    <td className="small">
                      {o.payment ? (
                        <span className="badge bg-success-subtle text-success">
                          {o.payment.gateway} · {o.payment.status}
                        </span>
                      ) : (
                        <span className="badge bg-secondary-subtle text-secondary">UNPAID</span>
                      )}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          o.status === 'CANCELLED'
                            ? 'bg-danger-subtle text-danger'
                            : o.status === 'DELIVERED'
                            ? 'bg-success-subtle text-success'
                            : 'bg-primary-subtle text-primary'
                        }`}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td>
                      <select
                        className="form-select form-select-sm"
                        style={{ width: 145 }}
                        value={o.status}
                        disabled={o.status === 'CANCELLED'}
                        onChange={(e) => updateStatus(o.id, e.target.value)}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
