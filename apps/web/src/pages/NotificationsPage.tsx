import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { markAllNotificationsRead, markNotificationRead, NotificationItem, notificationsRequest } from '../api/client';
import { Layout } from './Layout';
import { AdminLayout } from './AdminLayout';

export function NotificationsPage() {
  const { t } = useTranslation();
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const portalRoot = user?.role === 'CLIENTE' ? 'portal' : 'admin';

  async function load() {
    if (!token) return;
    setLoading(true);
    try {
      const data = await notificationsRequest(token, false);
      setItems(data.notifications);
      setUnread(data.unreadCount);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [token]);

  async function handleItemClick(n: NotificationItem) {
    if (!token) return;
    if (!n.readAt) {
      try { await markNotificationRead(token, n.id); } catch { /* ignore */ }
      setItems((prev) => prev.map((x) => x.id === n.id ? { ...x, readAt: new Date().toISOString() } : x));
      setUnread((c) => Math.max(0, c - 1));
    }
    if (n.orderId) {
      navigate(`/${portalRoot}/pedidos/${n.orderId}`);
    }
  }

  async function handleMarkAll() {
    if (!token) return;
    await markAllNotificationsRead(token);
    await load();
  }

  const Wrapper = user?.role === 'CLIENTE' ? Layout : AdminLayout;

  return (
    <Wrapper title={t('notifications')}>
      <section className="page-heading notif-page-head">
        <div>
          <h2>{t('notifications')}</h2>
          <p>{unread > 0 ? t('unreadCount', { count: unread }) : t('allRead')}</p>
        </div>
        {unread > 0 && (
          <button className="btn-primary" onClick={handleMarkAll}>{t('markAllRead')}</button>
        )}
      </section>

      {loading && <p>{t('loading')}</p>}
      {error && <p className="alert alert-error">{error}</p>}
      {!loading && items.length === 0 && <p className="empty">{t('noNotifications')}</p>}

      <ul className="notif-list">
        {items.map((n) => {
          const isClickable = !!n.orderId;
          const words = n.title.split(' ');
          const code = isClickable ? words[words.length - 1] : null;
          const prefix = isClickable ? words.slice(0, -1).join(' ') : null;
          return (
            <li
              key={n.id}
              className={n.readAt ? '' : 'unread'}
              onClick={isClickable ? () => handleItemClick(n) : undefined}
              style={{ cursor: isClickable ? 'pointer' : 'default' }}
            >
              <div>
                <strong style={{ fontSize: 14 }}>
                  {isClickable ? (
                    <>
                      {prefix}{prefix ? ' ' : ''}
                      <Link
                        to={`/${portalRoot}/pedidos/${n.orderId}`}
                        style={{ color: 'rgb(68, 105, 206)', textDecoration: 'none', fontWeight: 600 }}
                      >
                        {code}
                      </Link>
                    </>
                  ) : n.title}
                </strong>
                <p style={{ margin: '4px 0 0', color: '#344054', fontSize: 13 }}>{n.body}</p>
                <time>{new Date(n.createdAt).toLocaleString()}</time>
              </div>
              {!n.readAt && !isClickable && (
                <button
                  className="btn-secondary btn-row-sm"
                  onClick={(e) => { e.stopPropagation(); handleItemClick(n); }}
                >
                  {t('markRead')}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </Wrapper>
  );
}
