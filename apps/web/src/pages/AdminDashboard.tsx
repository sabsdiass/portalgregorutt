import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import {
  adminSummaryRequest,
  adminNewsRequest,
  notificationsRequest,
  markNotificationRead,
  currencySettingsRequest,
  NewsItem,
  NotificationItem,
  CurrencySettings,
} from '../api/client';
import { AdminLayout } from './AdminLayout';

function AdminNotificationRow({ n, token, onRead }: { n: NotificationItem; token: string | null; onRead: (id: string) => void }) {
  const navigate = useNavigate();
  const isClickable = !!n.orderId;
  const words = n.title.split(' ');
  const code = isClickable ? words[words.length - 1] : null;
  const prefix = isClickable ? words.slice(0, -1).join(' ') : null;

  async function handleClick() {
    if (!token) return;
    if (!n.readAt) {
      try { await markNotificationRead(token, n.id); } catch { /* ignore */ }
      onRead(n.id);
    }
    if (n.orderId) navigate(`/admin/pedidos/${n.orderId}`);
  }

  return (
    <li
      onClick={isClickable ? handleClick : undefined}
      style={{ opacity: n.readAt ? 0.6 : 1, borderBottom: '1px solid #f2f4f7', paddingBottom: 10, cursor: isClickable ? 'pointer' : 'default' }}
    >
      <strong style={{ fontSize: 14, display: 'block' }}>
        {isClickable ? (
          <>
            {prefix}{prefix ? ' ' : ''}
            <Link
              to={`/admin/pedidos/${n.orderId}`}
              style={{ color: 'rgb(68, 105, 206)', textDecoration: 'none', fontWeight: 600 }}
              onClick={(e) => e.stopPropagation()}
            >
              {code}
            </Link>
          </>
        ) : n.title}
      </strong>
      <p style={{ margin: '4px 0 0', color: '#344054', fontSize: 13 }}>{n.body}</p>
    </li>
  );
}

export function AdminDashboard() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [summary, setSummary] = useState<{ clients: number; activeOrders: number } | null>(null);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [currency, setCurrency] = useState<CurrencySettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    Promise.all([
      adminSummaryRequest(token),
      adminNewsRequest(token),
      notificationsRequest(token, false),
      currencySettingsRequest(token),
    ])
      .then(([s, n, notif, c]) => {
        setSummary(s);
        setNews(n.filter((item) => item.status === 'PUBLISHED'));
        setNotifications(notif.notifications);
        setCurrency(c);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const val = (n: number | undefined) => (loading ? '—' : String(n ?? 0));

  const currencyLabel = currency
    ? currency.mode === 'BRL'
      ? 'BRL (local)'
      : currency.mode === 'AUTO_BDE'
      ? `${t('auto')} BdE · 1 BRL = ${currency.brlToEurRate.toFixed(4)} €`
      : `${t('manual')} · 1 BRL = ${currency.brlToEurRate.toFixed(4)} €`
    : '—';

  return (
    <AdminLayout title={t('painel')}>
      <section className="page-heading">
        <h2>{t('adminWelcome')}</h2>
        <p>{t('adminSubtitle')}</p>
      </section>

      {/* calc: 100vh - topbar(96px) - padding-top(48px) - padding-bottom(48px) - heading(~90px) - gap(24px) */}
      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr 1fr', gap: 20, marginTop: 24, height: 'calc(100vh - 316px)', alignItems: 'stretch' }}>

        {/* Columna 1: métricas + moneda */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, height: '100%' }}>
          <article style={{ flex: 1, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px 16px', borderRadius: 8, background: '#00BEEB', color: '#fff' }}>
            <strong style={{ fontSize: 36, display: 'block', color: '#fff' }}>{val(summary?.clients)}</strong>
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.88)' }}>{t('clients')}</span>
          </article>
          <article style={{ flex: 1, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px 16px', borderRadius: 8, background: '#F09B0F', color: '#fff' }}>
            <strong style={{ fontSize: 36, display: 'block', color: '#fff' }}>{val(summary?.activeOrders)}</strong>
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.88)' }}>{t('activeOrders')}</span>
          </article>
          <div className="plain-panel" style={{ flex: 1, padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
            <strong style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>{t('currencySettings')}</strong>
            <span style={{ fontSize: 12, color: '#667085', display: 'block', marginBottom: 10 }}>{currencyLabel}</span>
            <Link to="/admin/configuracion" className="btn-secondary btn-row-sm">{t('configure')}</Link>
          </div>
        </div>

        {/* Columna 2: notificaciones — scroll independiente */}
        <section className="plain-panel" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', height: '100%' }}>
          <h3 style={{ marginBottom: 16, fontSize: 24, color: '#476BC1', flexShrink: 0 }}>{t('notifications')}</h3>
          {notifications.length === 0 ? (
            <p style={{ color: '#667085', fontSize: 13 }}>{t('noNotifications')}</p>
          ) : (
            <ul className="dashboard-scroll" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10, alignContent: 'start' }}>
              {notifications.map((n) => (
                <AdminNotificationRow
                  key={n.id}
                  n={n}
                  token={token}
                  onRead={(id) => setNotifications((prev) => prev.map((x) => x.id === id ? { ...x, readAt: new Date().toISOString() } : x))}
                />
              ))}
            </ul>
          )}
        </section>

        {/* Columna 3: comunicados — scroll independiente */}
        <section className="plain-panel" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', height: '100%' }}>
          <h3 style={{ marginBottom: 16, fontSize: 24, color: '#476BC1', flexShrink: 0 }}>{t('comunicados')}</h3>
          {news.length === 0 ? (
            <p style={{ color: '#667085', fontSize: 13 }}>{t('noData')}</p>
          ) : (
            <div className="dashboard-scroll" style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
              {news.map((item) => (
                <div key={item.id} style={{ borderBottom: '1px solid #f2f4f7', paddingBottom: 12 }}>
                  <strong style={{ fontSize: 14 }}>{item.title}</strong>
                  {item.visibleFrom && (
                    <span style={{ display: 'block', color: '#667085', fontSize: 12, marginTop: 2 }}>
                      {new Date(item.visibleFrom).toLocaleDateString()}
                    </span>
                  )}
                  <p style={{ margin: '6px 0 0', color: '#344054', fontSize: 13, lineHeight: 1.5 }}>{item.content}</p>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </AdminLayout>
  );
}
