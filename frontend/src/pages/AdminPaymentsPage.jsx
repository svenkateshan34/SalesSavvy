import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client';
import { useRealtimeEvents } from '../hooks/useRealtime';
import { formatPrice } from '../utils/currency';

const PAYMENT_STATUSES = ['PENDING', 'COMPLETED', 'FAILED', 'REFUNDED'];
const GATEWAYS = ['STRIPE', 'RAZORPAY', 'PAYPAL'];

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [gatewayFilter, setGatewayFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const loadPayments = async () => {
    setLoading(true);
    try {
      const params = {};
      if (gatewayFilter) params.gateway = gatewayFilter;
      if (statusFilter) params.status = statusFilter;
      const res = await api.get('/admin/payments', { params });
      setPayments(res.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, [gatewayFilter, statusFilter]);

  useRealtimeEvents(
    ['PAYMENT_COMPLETED', 'PAYMENT_STATUS_UPDATED'],
    loadPayments
  );

  const updatePaymentStatus = async (paymentId, status) => {
    setMsg('');
    setError('');
    try {
      await api.patch(`/admin/payments/${paymentId}/status`, { status });
      setMsg(`Payment status updated to ${status}.`);
      await loadPayments();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h2 className="fw-bold mb-1">Payments &amp; Transactions</h2>
        <p className="text-muted mb-0">Inspect Razorpay, PayPal, and Stripe transactions and manage statuses</p>
      </div>

      {msg && <div className="alert alert-success py-2">{msg}</div>}
      {error && <div className="alert alert-danger py-2">{error}</div>}

      <div className="ss-card p-3 mb-3 d-flex flex-wrap gap-2">
        <select
          className="form-select"
          style={{ maxWidth: 200 }}
          value={gatewayFilter}
          onChange={(e) => setGatewayFilter(e.target.value)}
        >
          <option value="">All Gateways</option>
          {GATEWAYS.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>

        <select
          className="form-select"
          style={{ maxWidth: 200 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          {PAYMENT_STATUSES.map((s) => (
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
                  <th>Gateway</th>
                  <th>Transaction ID</th>
                  <th>Account (Masked)</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="fw-semibold font-monospace">{p.orderNumber}</td>
                    <td>
                      <div>{p.customerName}</div>
                      <small className="text-muted">{p.customerEmail}</small>
                    </td>
                    <td><span className="badge bg-dark">{p.gateway}</span></td>
                    <td className="font-monospace small">{p.transactionId}</td>
                    <td className="small text-muted">{p.maskedAccount}</td>
                    <td className="fw-bold">{formatPrice(p.amount)}</td>
                    <td>
                      <span
                        className={`badge ${
                          p.status === 'COMPLETED'
                            ? 'bg-success-subtle text-success'
                            : p.status === 'REFUNDED'
                            ? 'bg-info-subtle text-info-emphasis'
                            : p.status === 'FAILED'
                            ? 'bg-danger-subtle text-danger'
                            : 'bg-warning-subtle text-warning-emphasis'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td>
                      <select
                        className="form-select form-select-sm"
                        style={{ width: 135 }}
                        value={p.status}
                        onChange={(e) => updatePaymentStatus(p.id, e.target.value)}
                      >
                        {PAYMENT_STATUSES.map((s) => (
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
