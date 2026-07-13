import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../auth/AuthContext';
import { newsRequest, NewsItem } from '../api/client';
import { Layout } from './Layout';

export function NewsPage() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!token) return;
    newsRequest(token)
      .then(setNews)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <Layout title={t('novidades')}>
      <section className="page-heading">
        <h2>{t('newsTitle')}</h2>
        <p>{t('newsSubtitle')}</p>
      </section>
      <div style={{ marginTop: 32, display: 'grid', gap: 16 }}>
        {loading && <p>{t('loading')}</p>}
        {error && <p style={{ color: '#b42318' }}>{t('errorFetch')}</p>}
        {!loading && !error && news.length === 0 && <p>{t('noData')}</p>}
        {!loading && !error && news.map((item) => (
          <div key={item.id} className="plain-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <strong style={{ fontSize: 18 }}>{item.title}</strong>
              {item.visibleFrom && (
                <span style={{ color: '#667085', fontSize: 13, whiteSpace: 'nowrap', marginLeft: 16 }}>
                  {new Date(item.visibleFrom).toLocaleDateString()}
                </span>
              )}
            </div>
            <p style={{ margin: '10px 0 0', color: '#344054', lineHeight: 1.6 }}>{item.content}</p>
          </div>
        ))}
      </div>
    </Layout>
  );
}
