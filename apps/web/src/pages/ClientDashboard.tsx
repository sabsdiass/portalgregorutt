import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { clientSummaryRequest, newsRequest, notificationsRequest, markNotificationRead, NewsItem, NotificationItem } from '../api/client';
import { Layout } from './Layout';

interface Summary {
  activeOrders: number;
  newDocuments: number;
  completedOrders: number;
}

function NotificationRow({ n, portalRoot, token, onRead }: { n: NotificationItem; portalRoot: string; token: string | null; onRead: (id: string) => void }) {
  const navigate = useNavigate();

  async function handleClick() {
    if (!token) return;
    if (!n.readAt) {
      try { await markNotificationRead(token, n.id); } catch { /* ignore */ }
      onRead(n.id);
    }
    if (n.orderId) {
      navigate(`/${portalRoot}/pedidos/${n.orderId}`);
    }
  }

  const isClickable = !!n.orderId;
  const words = n.title.split(' ');
  const code = isClickable ? words[words.length - 1] : null;
  const prefix = isClickable ? words.slice(0, -1).join(' ') : null;
  return (
    <li
      onClick={isClickable ? handleClick : undefined}
      style={{
        opacity: n.readAt ? 0.6 : 1,
        borderBottom: '1px solid #f2f4f7',
        paddingBottom: 10,
        cursor: isClickable ? 'pointer' : 'default',
      }}
    >
      <strong style={{ fontSize: 14, display: 'block' }}>
        {isClickable ? (
          <>
            {prefix}{prefix ? ' ' : ''}
            <Link
              to={`/${portalRoot}/pedidos/${n.orderId}`}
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

export function ClientDashboard() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    if (!token) return;
    clientSummaryRequest(token)
      .then(setSummary)
      .catch(() => setSummary({ activeOrders: 0, newDocuments: 0, completedOrders: 0 }))
      .finally(() => setLoading(false));
    newsRequest(token).then(setNews).catch(() => {});
    notificationsRequest(token, false).then((data) => setNotifications(data.notifications)).catch(() => {});
  }, [token]);

  return (
    <Layout title={t('painel')}>
      <section className="page-heading">
        <h2>{t('clientWelcome')}</h2>
        <p>{t('clientSubtitle')}</p>
      </section>

      {/* calc: 100vh - topbar(96px) - padding-top(48px) - padding-bottom(48px) - heading(~90px) - gap(24px) */}
      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr 1fr', gap: 20, marginTop: 24, height: 'calc(100vh - 316px)', alignItems: 'stretch' }}>

        {/* Columna 1: métricas — estática, 3 tarjetas iguales en alto */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, height: '100%' }}>
          <article style={{ flex: 1, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px 16px', borderRadius: 8, background: '#00BEEB', color: '#fff' }}>
            <strong style={{ fontSize: 36, display: 'block', color: '#fff' }}>{loading ? '—' : (summary?.activeOrders ?? 0)}</strong>
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.88)' }}>{t('activeOrders')}</span>
          </article>
          <article style={{ flex: 1, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px 16px', borderRadius: 8, background: '#F09B0F', color: '#fff' }}>
            <strong style={{ fontSize: 36, display: 'block', color: '#fff' }}>{loading ? '—' : (summary?.newDocuments ?? 0)}</strong>
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.88)' }}>{t('newDocuments')}</span>
          </article>
          <article style={{ flex: 1, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px 16px', borderRadius: 8, background: '#00A55A', color: '#fff' }}>
            <strong style={{ fontSize: 36, display: 'block', color: '#fff' }}>{loading ? '—' : (summary?.completedOrders ?? 0)}</strong>
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.88)' }}>{t('completedOrders')}</span>
          </article>
        </div>

        {/* Columna 2: notificaciones — scroll independiente */}
        <section className="plain-panel" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', height: '100%' }}>
          <h3 style={{ marginBottom: 16, fontSize: 24, color: '#476BC1', flexShrink: 0 }}>{t('notifications')}</h3>
          {notifications.length === 0 ? (
            <p style={{ color: '#667085', fontSize: 13 }}>{t('noNotifications')}</p>
          ) : (
            <ul className="dashboard-scroll" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10, alignContent: 'start' }}>
              {notifications.map((n) => (
                <NotificationRow
                  key={n.id}
                  n={n}
                  portalRoot="portal"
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
    </Layout>
  );
}
