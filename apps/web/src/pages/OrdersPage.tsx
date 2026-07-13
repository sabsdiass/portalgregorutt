import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ordersRequest, currencySettingsRequest, Order, CurrencySettings } from '../api/client';
import { Layout } from './Layout';

const APPROVED_STATUSES = new Set([
  'PAYMENT_CONFIRMED', 'IN_PREPARATION', 'PACKED',
  'DISPATCHED', 'IN_TRANSIT', 'AT_DISTRIBUTION', 'OUT_FOR_DELIVERY', 'DELIVERED',
]);

export function OrdersPage() {
  const { t, i18n } = useTranslation();
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [currency, setCurrency] = useState<CurrencySettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!token) return;
    Promise.all([
      ordersRequest(token),
      currencySettingsRequest(token),
    ])
      .then(([o, c]) => { setOrders(o); setCurrency(c); })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [token]);

  const approvedTotalEur = orders
    .filter((o) => APPROVED_STATUSES.has(o.status))
    .reduce((sum, o) => sum + o.estimatedTotal, 0);

  const brlRate = currency?.brlToEurRate ?? 1;
  const approvedTotalBrl = brlRate > 0 ? approvedTotalEur / brlRate : 0;
  const isPt = i18n.language.startsWith('pt');

  return (
    <Layout title={t('pedidos')}>
      <section className="page-heading">
        <h2>{t('myOrders')}</h2>
        <p>{t('ordersSubtitle')}</p>
      </section>
      <div style={{ marginTop: 32 }}>
        {loading && <p>{t('loading')}</p>}
        {error && <p style={{ color: '#b42318' }}>{t('errorFetch')}</p>}
        {!loading && !error && orders.length === 0 && <p>{t('noData')}</p>}
        {!loading && !error && orders.length > 0 && (
          <>
            <div className="plain-panel" style={{ marginBottom: 20, display: 'inline-flex', gap: 8, alignItems: 'baseline' }}>
              <span style={{ fontSize: 13, color: '#667085' }}>{t('approvedOrdersTotal')}:</span>
              <strong style={{ fontSize: 18 }}>
                {isPt
                  ? `R$ ${approvedTotalBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  : `€ ${approvedTotalEur.toLocaleString('pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              </strong>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('orderCode')}</th>
                  <th>{t('orderStatus')}</th>
                  <th>{t('orderDate')}</th>
                  <th>{t('orderTotal')}</th>
                  <th>{t('orderDocs')}</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td><Link to={`/portal/pedidos/${order.id}`}>{order.code}</Link></td>
                    <td><span className={`status-badge status-${order.status}`}>{t(`status${order.status}`)}</span></td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>€ {order.estimatedTotal.toLocaleString('pt-PT', { minimumFractionDigits: 2 })}</td>
                    <td>{order._count?.documents ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </Layout>
  );
}
