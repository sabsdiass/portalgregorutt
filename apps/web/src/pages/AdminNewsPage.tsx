import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../auth/AuthContext';
import { adminNewsRequest, createNews, publishNews, unpublishNews, NewsItem } from '../api/client';
import { AdminLayout } from './AdminLayout';

export function AdminNewsPage() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) return;
    adminNewsRequest(token)
      .then(setNews)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [token]);

  async function handleCreate() {
    if (!token || !title.trim() || !content.trim()) return;
    setSaving(true);
    try {
      const item = await createNews(token, { title: title.trim(), content: content.trim(), type: 'GENERAL' });
      setNews((prev) => [item, ...prev]);
      setTitle('');
      setContent('');
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  }

  async function handlePublish(id: string) {
    if (!token) return;
    const updated = await publishNews(token, id);
    setNews((prev) => prev.map((n) => n.id === id ? { ...n, ...updated } : n));
  }

  async function handleUnpublish(id: string) {
    if (!token) return;
    const updated = await unpublishNews(token, id);
    setNews((prev) => prev.map((n) => n.id === id ? { ...n, ...updated } : n));
  }

  return (
    <AdminLayout title={t('noticias')}>
      <section className="page-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h2>{t('adminNewsTitle')}</h2>
          <p>{t('adminNewsSubtitle')}</p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          style={{ minHeight: 40, padding: '0 20px', border: 0, borderRadius: 8, background: '#4469ce', color: '#fff', cursor: 'pointer' }}
        >
          {showForm ? t('cancel') : t('newNews')}
        </button>
      </section>

      {showForm && (
        <div className="plain-panel" style={{ marginTop: 24 }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>{t('newNews')}</h3>
          <div style={{ display: 'grid', gap: 12 }}>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('newsFormTitle')}
              style={{ padding: '10px 14px', border: '1px solid #dfe3eb', borderRadius: 6, fontSize: 14, fontFamily: 'inherit' }}
            />
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={t('newsFormContent')}
              rows={4}
              style={{ padding: '10px 14px', border: '1px solid #dfe3eb', borderRadius: 6, fontSize: 14, fontFamily: 'inherit', resize: 'vertical' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={handleCreate}
                disabled={saving || !title.trim() || !content.trim()}
                style={{ padding: '8px 24px', border: 0, borderRadius: 8, background: '#4469ce', color: '#fff', cursor: 'pointer', fontSize: 14, opacity: saving ? 0.6 : 1 }}
              >
                {saving ? t('saving') : t('saveDraft')}
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ marginTop: 32, display: 'grid', gap: 16 }}>
        {loading && <p>{t('loading')}</p>}
        {error && <p style={{ color: '#b42318' }}>{t('errorFetch')}</p>}
        {!loading && !error && news.length === 0 && <p>{t('noData')}</p>}
        {!loading && !error && news.map((item) => (
          <div key={item.id} className="plain-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <strong style={{ fontSize: 16 }}>{item.title}</strong>
                <span className={`status-badge status-${item.status === 'PUBLISHED' ? 'COMPLETED' : 'DRAFT'}`}>
                  {item.status === 'PUBLISHED' ? t('published') : t('draft')}
                </span>
              </div>
              <p style={{ margin: 0, color: '#667085', fontSize: 14, lineHeight: 1.5 }}>{item.content}</p>
            </div>
            <div>
              {item.status === 'PUBLISHED' ? (
                <button
                  onClick={() => handleUnpublish(item.id)}
                  style={{ padding: '6px 16px', border: '1px solid #dfe3eb', borderRadius: 6, background: '#fff', cursor: 'pointer', fontSize: 13 }}
                >
                  {t('unpublish')}
                </button>
              ) : (
                <button
                  onClick={() => handlePublish(item.id)}
                  style={{ padding: '6px 16px', border: 0, borderRadius: 6, background: '#4469ce', color: '#fff', cursor: 'pointer', fontSize: 13 }}
                >
                  {t('publish')}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
