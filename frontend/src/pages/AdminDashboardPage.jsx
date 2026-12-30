import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client';
import { useRealtimeEvents } from '../hooks/useRealtime';
import { formatPrice } from '../utils/currency';

export default function AdminDashboardPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReport = () => {
    api.get('/admin/reports/sales')
      .then((res) => setReport(res.data))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load sales report.')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReport();
  }, []);

  useRealtimeEvents(
    ['ORDER_CREATED', 'ORDER_STATUS_UPDATED', 'PAYMENT_COMPLETED', 'PAYMENT_STATUS_UPDATED', 'PRODUCT_CREATED', 'PRODUCT_UPDATED', 'PRODUCT_DELETED'],
    loadReport
  );

  const downloadCsv = async () => {
    try {
      const res = await api.get('/admin/reports/orders.csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'salessavvy-orders-report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError(getErrorMessage(err, 'CSV export failed.'));
    }
  };

  if (loading) {
    return <div className="py-5 text-center"><div className="spinner-border text-primary"></div></div>;
  }

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  const maxDaily = Math.max(1, ...(report.dailyRevenue || []).map((d) => Number(d.revenue)));

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Sales Performance &amp; Reports</h2>
          <p className="text-muted mb-0">Real-time overview of orders, revenue, gateways, and inventory</p>
        </div>
        <button className="btn ss-btn-primary rounded-pill px-4" onClick={downloadCsv}>
          <i className="bi bi-download me-2"></i>Export Orders CSV
        </button>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="ss-card p-3 h-100">
            <div className="text-muted small fw-medium">GROSS SALES REVENUE</div>
            <div className="fs-3 fw-bold text-primary mt-1">{formatPrice(report.totalRevenue)}</div>
            <small className="text-success">Paid: {formatPrice(report.paidRevenue)}</small>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="ss-card p-3 h-100">
            <div className="text-muted small fw-medium">TOTAL ORDERS</div>
            <div className="fs-3 fw-bold mt-1">{report.totalOrders}</div>
            <small className="text-muted">Pending: {report.pendingOrders} · Delivered: {report.deliveredOrders}</small>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="ss-card p-3 h-100">
            <div className="text-muted small fw-medium">CUSTOMERS</div>
            <div className="fs-3 fw-bold mt-1">{report.totalCustomers}</div>
            <small className="text-success">{report.activeCustomers} active accounts</small>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="ss-card p-3 h-100">
            <div className="text-muted small fw-medium">CATALOG &amp; STOCK</div>
            <div className="fs-3 fw-bold mt-1">{report.activeProducts}</div>
            <small className={report.lowStockCount > 0 ? 'text-danger fw-semibold' : 'text-muted'}>
              {report.lowStockCount} low-stock alerts (&le;10)
            </small>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <div className="ss-card p-4 h-100">
            <h5 className="fw-bold mb-3">Revenue by Payment Gateway</h5>
            <div className="d-flex flex-column gap-3">
              {Object.entries(report.revenueByGateway || {}).map(([gw, amount]) => {
                const pct = Number(report.paidRevenue) > 0
                  ? Math.round((Number(amount) / Number(report.paidRevenue)) * 100)
                  : 0;
                return (
                  <div key={gw}>
                    <div className="d-flex justify-content-between small fw-semibold mb-1">
                      <span>{gw}</span>
                      <span>{formatPrice(amount)} ({pct}%)</span>
                    </div>
                    <div className="progress" style={{ height: 10 }}>
                      <div className="progress-bar bg-primary" style={{ width: `${pct}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>

            <h6 className="fw-bold mt-4 mb-2">Order Status Breakdown</h6>
            <div className="d-flex flex-wrap gap-2">
              {Object.entries(report.ordersByStatus || {}).map(([status, count]) => (
                <span key={status} className="badge bg-light text-dark border px-3 py-2">
                  {status}: <strong>{count}</strong>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="ss-card p-4 h-100">
            <h5 className="fw-bold mb-3">Daily Sales Revenue</h5>
            {(report.dailyRevenue || []).length === 0 ? (
              <p className="text-muted">No completed orders recorded yet.</p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {report.dailyRevenue.map((pt) => {
                  const pct = Math.max(6, Math.round((Number(pt.revenue) / maxDaily) * 100));
                  return (
                    <div key={pt.date} className="d-flex align-items-center gap-3 small">
                      <span className="text-muted" style={{ width: 92 }}>{pt.date}</span>
                      <div className="flex-grow-1 bg-light rounded-pill overflow-hidden" style={{ height: 16 }}>
                        <div
                          className="h-100 rounded-pill"
                          style={{ width: `${pct}%`, background: 'var(--ss-primary)' }}
                        ></div>
                      </div>
                      <span className="fw-semibold text-end" style={{ width: 95 }}>
                        {formatPrice(pt.revenue)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="ss-card p-4 h-100">
            <h5 className="fw-bold mb-3">Top Selling Products</h5>
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead>
                  <tr className="text-muted small">
                    <th>Product</th>
                    <th>SKU</th>
                    <th className="text-end">Units</th>
                    <th className="text-end">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {(report.topProducts || []).map((tp) => (
                    <tr key={tp.productSku}>
                      <td className="fw-medium">{tp.productName}</td>
                      <td className="text-muted small">{tp.productSku}</td>
                      <td className="text-end">{tp.unitsSold}</td>
                      <td className="text-end fw-semibold">{formatPrice(tp.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="ss-card p-4 h-100">
            <h5 className="fw-bold mb-3">Low Stock Alerts (&le; 10 units)</h5>
            {(report.lowStockProducts || []).length === 0 ? (
              <p className="text-success mb-0">All active products are well stocked.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm align-middle mb-0">
                  <thead>
                    <tr className="text-muted small">
                      <th>Product</th>
                      <th className="text-end">Remaining</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.lowStockProducts.map((p) => (
                      <tr key={p.id}>
                        <td>{p.name}</td>
                        <td className="text-end">
                          <span className="badge bg-danger-subtle text-danger">{p.stockQuantity}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
