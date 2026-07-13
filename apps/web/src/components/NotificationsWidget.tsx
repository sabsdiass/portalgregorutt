import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../auth/AuthContext';
import { notificationsRequest, markNotificationRead, NotificationItem } from '../api/client';

const POLL_MS = 30000;

export function NotificationsWidget({ portalRoot }: { portalRoot: 'portal' | 'admin' }) {
  const { t } = useTranslation();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);

  async function load() {
    if (!token) return;
    try {
      const data = await notificationsRequest(token, false);
      setItems(data.notifications.slice(0, 5));
      setUnread(data.unreadCount);
    } catch {
      /* ignore polling errors */
    }
  }

  useEffect(() => {
    load();
    const id = window.setInterval(load, POLL_MS);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function handleItemClick(n: NotificationItem) {
    if (!token) return;
    setOpen(false);
    if (!n.readAt) {
      try { await markNotificationRead(token, n.id); } catch { /* ignore */ }
      setItems((prev) => prev.map((x) => x.id === n.id ? { ...x, readAt: new Date().toISOString() } : x));
      setUnread((c) => Math.max(0, c - 1));
    }
    if (n.orderId) {
      navigate(`/${portalRoot}/pedidos/${n.orderId}`);
    }
  }

  return (
    <div className="notif-bell-wrap">
      <button
        type="button"
        className="notif-bell"
        onClick={() => setOpen((v) => !v)}
        aria-label={t('notifications')}
      >
        <Bell size={20} />
        {unread > 0 && (
          <span className="notif-bell-badge">{unread > 9 ? '9+' : unread}</span>
        )}
      </button>
      {open && (
        <div className="notif-popover">
          <div className="notif-popover-head">
            <strong>{t('notifications')}</strong>
            <Link to={`/${portalRoot}/notificaciones`} onClick={() => setOpen(false)}>{t('viewAll')}</Link>
          </div>
          {items.length === 0 ? (
            <p className="empty">{t('noNotifications')}</p>
          ) : (
            <ul>
              {items.map((n) => {
                const isClickable = !!n.orderId;
                const words = n.title.split(' ');
                const code = isClickable ? words[words.length - 1] : null;
                const prefix = isClickable ? words.slice(0, -1).join(' ') : null;
                return (
                  <li
                    key={n.id}
                    className={n.readAt ? 'read' : ''}
                    onClick={() => handleItemClick(n)}
                    style={{ cursor: isClickable ? 'pointer' : 'default' }}
                  >
                    <strong>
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
                    <p style={{ margin: '2px 0 0', color: '#344054', fontSize: 12 }}>{n.body}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
