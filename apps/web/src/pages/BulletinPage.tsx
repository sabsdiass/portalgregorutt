import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../auth/AuthContext';
import { documentsRequest, downloadDocument, Document } from '../api/client';
import { Layout } from './Layout';

export function BulletinPage() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [docs, setDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  useEffect(() => {
    if (!token) return;
    documentsRequest(token, 'TECHNICAL_BULLETIN')
      .then(setDocs)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [token]);

  const categories = useMemo(
    () => Array.from(new Set(docs.filter((d) => d.product?.category).map((d) => d.product!.category))).sort(),
    [docs],
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return docs.filter((doc) => {
      if (categoryFilter && doc.product?.category !== categoryFilter) return false;
      if (q && !doc.name.toLowerCase().includes(q) && !doc.product?.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [docs, search, categoryFilter]);

  async function handleDownload(docId: string, originalName: string) {
    if (!token) return;
    await downloadDocument(token, docId, originalName);
  }

  return (
    <Layout title={t('boletim')}>
      <section className="page-heading">
        <h2>{t('bulletinTitle')}</h2>
        <p>{t('bulletinSubtitle')}</p>
      </section>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end', marginTop: 20, padding: '14px 16px', background: '#f9fafb', border: '1px solid #e9edf3', borderRadius: 10 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '2 1 200px', minWidth: 160 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('search')}</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('search')} style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, outline: 'none' }} />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 160px', minWidth: 140 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('category')}</span>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, background: '#fff', outline: 'none' }}>
            <option value="">{t('allCategories')}</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        {(search || categoryFilter) && (
          <button className="btn-secondary btn-row-sm" style={{ alignSelf: 'flex-end', marginBottom: 1 }} onClick={() => { setSearch(''); setCategoryFilter(''); }}>{t('clearFilters')}</button>
        )}
      </div>

      <div style={{ marginTop: 16, display: 'grid', gap: 16 }}>
        {loading && <p>{t('loading')}</p>}
        {error && <p style={{ color: '#b42318' }}>{t('errorFetch')}</p>}
        {!loading && !error && filtered.length === 0 && <p>{t('noData')}</p>}
        {!loading && !error && filtered.map((doc) => (
          <div key={doc.id} className="plain-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              {doc.product && (
                <div style={{ color: '#667085', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>
                  {doc.product.category} · {doc.product.name}
                </div>
              )}
              <strong style={{ fontSize: 18 }}>{doc.name}</strong>
              <div style={{ color: '#667085', fontSize: 14, marginTop: 6 }}>
                {(doc.fileAsset.size / 1024).toFixed(0)} KB · {new Date(doc.updatedAt).toLocaleDateString()}
              </div>
            </div>
            <button
              onClick={() => handleDownload(doc.id, doc.fileAsset.originalName)}
              style={{ minHeight: 40, padding: '0 20px', border: 0, borderRadius: 8, background: '#4469ce', color: '#fff', cursor: 'pointer' }}
            >
              {t('download')}
            </button>
          </div>
        ))}
      </div>
    </Layout>
  );
}
