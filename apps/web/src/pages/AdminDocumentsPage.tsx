import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../auth/AuthContext';
import {
  adminDocumentsRequest,
  downloadDocument,
  Document,
} from '../api/client';
import { AdminLayout } from './AdminLayout';

type DocType = '' | 'FDS' | 'TECHNICAL_BULLETIN';
type DocStatus = 'PUBLISHED' | 'DISABLED' | 'ARCHIVED';

const TABS: { value: DocType; labelKey: string }[] = [
  { value: '', labelKey: 'allTypes' },
  { value: 'FDS', labelKey: 'fds' },
  { value: 'TECHNICAL_BULLETIN', labelKey: 'boletim' },
];

const STATUS_COLORS: Record<DocStatus, { bg: string; color: string }> = {
  PUBLISHED: { bg: '#ecfdf3', color: '#027a48' },
  DISABLED: { bg: '#fffaeb', color: '#b54708' },
  ARCHIVED: { bg: '#f2f4f7', color: '#667085' },
};

export function AdminDocumentsPage() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [docs, setDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeTab, setActiveTab] = useState<DocType>('');

  function loadDocs(type: DocType) {
    if (!token) return;
    setLoading(true);
    setError(false);
    adminDocumentsRequest(token, type ? { type } : {})
      .then(setDocs)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadDocs(activeTab); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [token, activeTab]);

  async function handleDownload(docId: string, originalName: string) {
    if (!token) return;
    await downloadDocument(token, docId, originalName);
  }

  function tabStyle(active: boolean): React.CSSProperties {
    return {
      padding: '6px 16px',
      borderRadius: 20,
      border: active ? '1px solid #4469ce' : '1px solid #d0d5dd',
      background: active ? '#eef3ff' : '#fff',
      color: active ? '#4469ce' : '#344054',
      fontSize: 13,
      fontWeight: active ? 700 : 500,
      cursor: 'pointer',
    };
  }

  return (
    <AdminLayout title={t('adminDocumentsTitle')}>
      <section className="page-heading">
        <h2>{t('adminDocumentsTitle')}</h2>
        <p>{t('adminDocumentsSubtitle')}</p>
      </section>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 20, flexWrap: 'wrap' }}>
        {TABS.map((tab) => (
          <button
            key={tab.value || 'all'}
            style={tabStyle(activeTab === tab.value)}
            onClick={() => setActiveTab(tab.value)}
          >
            {t(tab.labelKey)}
          </button>
        ))}
        <span style={{ color: '#667085', fontSize: 13, marginLeft: 'auto' }}>
          {docs.length} {t('documentos')}
        </span>
      </div>

      <div style={{ marginTop: 20, display: 'grid', gap: 12 }}>
        {loading && <p>{t('loading')}</p>}
        {error && <p style={{ color: '#b42318' }}>{t('errorFetch')}</p>}
        {!loading && !error && docs.length === 0 && <p>{t('noData')}</p>}
        {!loading && !error && docs.map((doc) => {
          const colors = STATUS_COLORS[(doc.status as DocStatus)] ?? STATUS_COLORS.ARCHIVED;
          const isPublished = doc.status === 'PUBLISHED';
          return (
            <div key={doc.id} className="plain-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: isPublished ? 1 : 0.7 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                {doc.product && (
                  <div style={{ color: '#667085', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>
                    {doc.product.category} · {doc.product.name}
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{
                    padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700,
                    background: doc.type === 'FDS' ? '#eef4ff' : '#f4f3ff',
                    color: doc.type === 'FDS' ? '#3538cd' : '#5925dc',
                    textTransform: 'uppercase',
                  }}>
                    {doc.type === 'FDS' ? 'FDS' : 'Boletim'}
                  </span>
                  <strong style={{ fontSize: 15 }}>{doc.name}</strong>
                  <span style={{ padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 600, background: colors.bg, color: colors.color }}>
                    {t(`docStatus${doc.status}`)}
                  </span>
                </div>
                <div style={{ color: '#667085', fontSize: 13, marginTop: 4 }}>
                  {(doc.fileAsset.size / 1024).toFixed(0)} KB · {new Date(doc.updatedAt).toLocaleDateString()}
                </div>
              </div>
              <div style={{ marginLeft: 16, flexShrink: 0 }}>
                <button
                  onClick={() => handleDownload(doc.id, doc.fileAsset.originalName)}
                  disabled={!isPublished}
                  style={{ minHeight: 34, padding: '0 14px', border: 0, borderRadius: 8, background: isPublished ? '#4469ce' : '#98a2b3', color: '#fff', cursor: isPublished ? 'pointer' : 'not-allowed', fontSize: 13 }}
                >
                  {t('download')}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </AdminLayout>
  );
}
