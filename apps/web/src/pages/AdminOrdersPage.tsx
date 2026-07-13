import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { advanceOrderRequest, revertOrderRequest, ordersRequest, Order } from '../api/client';
import { AdminLayout } from './AdminLayout';

const CAN_ADVANCE = new Set([
  'RECEIVED', 'PAYMENT_CONFIRMED', 'IN_PREPARATION', 'PACKED',
  'DISPATCHED', 'IN_TRANSIT', 'AT_DISTRIBUTION', 'OUT_FOR_DELIVERY',
]);

const CAN_REVERT = new Set([
  'PAYMENT_CONFIRMED', 'IN_PREPARATION', 'PACKED',
  'DISPATCHED', 'IN_TRANSIT', 'AT_DISTRIBUTION', 'OUT_FOR_DELIVERY', 'DELIVERED',
]);

const ALL_STATUSES = [
  'RECEIVED', 'PAYMENT_CONFIRMED', 'IN_PREPARATION', 'PACKED',
  'DISPATCHED', 'IN_TRANSIT', 'AT_DISTRIBUTION', 'OUT_FOR_DELIVERY',
  'DELIVERED', 'CANCELLED',
];

const FLOW_STEPS = [
  'statusRECEIVED', 'statusPAYMENT_CONFIRMED', 'statusIN_PREPARATION',
  'statusPACKED', 'statusDISPATCHED', 'statusIN_TRANSIT',
  'statusAT_DISTRIBUTION', 'statusOUT_FOR_DELIVERY', 'statusDELIVERED',
] as const;

interface Filters {
  code: string;
  client: string;
  status: string;
  date: string;
}

const EMPTY_FILTERS: Filters = { code: '', client: '', status: '', date: '' };

export function AdminOrdersPage() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);

  useEffect(() => {
    if (!token) return;
    ordersRequest(token)
      .then(setOrders)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [token]);

  async function handleAdvance(orderId: string) {
    if (!token) return;
    setBusy(orderId);
    try {
      const updated = await advanceOrderRequest(token, orderId);
      setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: updated.status } : o));
    } finally {
      setBusy(null);
    }
  }

  async function handleRevert(orderId: string) {
    if (!token) return;
    setBusy(orderId);
    try {
      const updated = await revertOrderRequest(token, orderId);
      setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: updated.status } : o));
    } finally {
      setBusy(null);
    }
  }

  const filtered = useMemo(() => {
    const code = filters.code.trim().toLowerCase();
    const client = filters.client.trim().toLowerCase();
    const date = filters.date;
    return orders.filter((o) => {
      if (code && !o.code.toLowerCase().includes(code)) return false;
      if (client && !(o.client?.businessName ?? '').toLowerCase().includes(client)) return false;
      if (filters.status && o.status !== filters.status) return false;
      if (date && !o.createdAt.startsWith(date)) return false;
      return true;
    });
  }, [orders, filters]);

  const hasFilters = Object.values(filters).some(Boolean);

  function setFilter(key: keyof Filters, value: string) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <AdminLayout title={t('pedidos')}>
      <section className="page-heading">
        <h2>{t('adminOrdersTitle')}</h2>
        <p>{t('adminOrdersSubtitle')}</p>
      </section>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end', marginTop: 20, padding: '14px 16px', background: '#f9fafb', border: '1px solid #e9edf3', borderRadius: 10 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 140px', minWidth: 120 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('orderCode')}</span>
          <input
            type="text"
            value={filters.code}
            onChange={(e) => setFilter('code', e.target.value)}
            placeholder="PED-001"
            style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, outline: 'none' }}
          />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '2 1 180px', minWidth: 140 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('client')}</span>
          <input
            type="text"
            value={filters.client}
            onChange={(e) => setFilter('client', e.target.value)}
            placeholder={t('client')}
            style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, outline: 'none' }}
          />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 160px', minWidth: 140 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('orderStatus')}</span>
          <select
            value={filters.status}
            onChange={(e) => setFilter('status', e.target.value)}
            style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, background: '#fff', outline: 'none' }}
          >
            <option value="">{t('allStatuses')}</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>{t(`status${s}`)}</option>
            ))}
          </select>
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 140px', minWidth: 130 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('orderDate')}</span>
          <input
            type="date"
            value={filters.date}
            onChange={(e) => setFilter('date', e.target.value)}
            style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, outline: 'none' }}
          />
        </label>
        {hasFilters && (
          <button
            className="btn-secondary btn-row-sm"
            onClick={() => setFilters(EMPTY_FILTERS)}
            style={{ alignSelf: 'flex-end', marginBottom: 1 }}
          >
            {t('clearFilters')}
          </button>
        )}
      </div>

      {/* Leyenda de flujo */}
      <div style={{ marginTop: 16, overflowX: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'nowrap', background: '#f9fafb', border: '1px solid #e9edf3', borderRadius: 10, padding: '10px 14px' }}>
          {FLOW_STEPS.map((key, i) => (
            <span key={key} style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ fontSize: 11, color: '#344054', background: '#fff', border: '1px solid #d0d5dd', borderRadius: 6, padding: '3px 8px', whiteSpace: 'nowrap' }}>
                {t(key)}
              </span>
              {i < FLOW_STEPS.length - 1 && (
                <span style={{ fontSize: 11, color: '#98a2b3', padding: '0 4px' }}>→</span>
              )}
            </span>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        {loading && <p>{t('loading')}</p>}
        {error && <p style={{ color: '#b42318' }}>{t('errorFetch')}</p>}
        {!loading && !error && filtered.length === 0 && (
          <p style={{ color: '#667085', fontSize: 13, marginTop: 8 }}>
            {hasFilters ? t('noFilterResults') : t('noData')}
          </p>
        )}
        {!loading && !error && filtered.length > 0 && (
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('orderCode')}</th>
                <th>{t('client')}</th>
                <th>{t('orderDate')}</th>
                <th>{t('orderTotal')}</th>
                <th>{t('orderStatus')}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr key={order.id}>
                  <td><Link to={`/admin/pedidos/${order.id}`} style={{ color: '#4469ce', textDecoration: 'none', fontWeight: 600 }}>{order.code}</Link></td>
                  <td>{order.client?.businessName ?? '—'}</td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>€ {order.estimatedTotal.toLocaleString('pt-PT', { minimumFractionDigits: 2 })}</td>
                  <td>
                    <span className={`status-badge status-${order.status}`}>
                      {t(`status${order.status}`)}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button
                      className="btn-secondary btn-row-sm"
                      disabled={busy === order.id || !CAN_REVERT.has(order.status)}
                      onClick={() => handleRevert(order.id)}
                    >
                      ← {t('revertOrder')}
                    </button>
                    <button
                      className="btn-primary btn-row-sm"
                      disabled={busy === order.id || !CAN_ADVANCE.has(order.status)}
                      onClick={() => handleAdvance(order.id)}
                    >
                      {t('advanceOrder')} →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
}
