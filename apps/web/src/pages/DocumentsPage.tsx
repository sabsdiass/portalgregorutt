import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../auth/AuthContext';
import { documentsRequest, downloadDocument, Document } from '../api/client';
import { Layout } from './Layout';

const TYPE_LABELS: Record<string, string> = {
  FDS: 'FDS',
  TECHNICAL_BULLETIN: 'Boletim',
  ORDER_DOCUMENT: 'Pedido',
  INSTITUTIONAL: 'Institucional',
};

export function DocumentsPage() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [docs, setDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!token) return;
    documentsRequest(token)
      .then(setDocs)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [token]);

  async function handleDownload(docId: string, originalName: string) {
    if (!token) return;
    await downloadDocument(token, docId, originalName);
  }

  return (
    <Layout title={t('documentos')}>
      <section className="page-heading">
        <h2>{t('documentsTitle')}</h2>
        <p>{t('documentsSubtitle')}</p>
      </section>
      <div style={{ marginTop: 32 }}>
        {loading && <p>{t('loading')}</p>}
        {error && <p style={{ color: '#b42318' }}>{t('errorFetch')}</p>}
        {!loading && !error && docs.length === 0 && <p>{t('noData')}</p>}
        {!loading && !error && docs.length > 0 && (
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('orderCode')}</th>
                <th>Tipo</th>
                <th>{t('size')}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {docs.map((doc) => (
                <tr key={doc.id}>
                  <td>{doc.name}</td>
                  <td><span className="type-badge">{TYPE_LABELS[doc.type] ?? doc.type}</span></td>
                  <td>{(doc.fileAsset.size / 1024).toFixed(0)} KB</td>
                  <td>
                    <button
                      onClick={() => handleDownload(doc.id, doc.fileAsset.originalName)}
                      style={{ padding: '4px 12px', border: 0, borderRadius: 6, background: '#4469ce', color: '#fff', cursor: 'pointer', fontSize: 13 }}
                    >
                      {t('download')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
}
