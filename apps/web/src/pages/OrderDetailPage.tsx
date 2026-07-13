import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { cancelOrderRequest, orderDetailRequest, downloadDocument, updateOrderItemRequest, OrderDetail, OrderItem } from '../api/client';
import { Layout } from './Layout';
import { AdminLayout } from './AdminLayout';

interface EditState {
  quantity: string;
  unitPrice: string;
  saving: boolean;
  error: string | null;
}

function ItemRow({
  item,
  isAdmin,
  onDownload,
  onSave,
}: {
  item: OrderItem;
  isAdmin: boolean;
  onDownload: (docId: string, name: string) => void;
  onSave: (itemId: string, data: { quantity: number; unitPrice: number }) => Promise<void>;
}) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const [state, setState] = useState<EditState>({
    quantity: String(item.quantity),
    unitPrice: String(item.unitPrice.toFixed(2)),
    saving: false,
    error: null,
  });

  const fds = item.product.documents.find((d) => d.type === 'FDS');
  const boletim = item.product.documents.find((d) => d.type === 'TECHNICAL_BULLETIN');

  function startEdit() {
    setState({ quantity: String(item.quantity), unitPrice: String(item.unitPrice.toFixed(2)), saving: false, error: null });
    setEditing(true);
  }

  async function handleSave() {
    const qty = Number(state.quantity);
    const price = Number(state.unitPrice);
    if (!Number.isFinite(qty) || qty <= 0) {
      setState((s) => ({ ...s, error: t('invalidQty') }));
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setState((s) => ({ ...s, error: t('invalidPrice') }));
      return;
    }
    setState((s) => ({ ...s, saving: true, error: null }));
    try {
      await onSave(item.id, { quantity: qty, unitPrice: price });
      setEditing(false);
    } catch {
      setState((s) => ({ ...s, saving: false, error: t('errorSave') }));
    }
  }

  return (
    <div className="plain-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flex: 1 }}>
          {item.product.imageUrl && (
            <img
              src={item.product.imageUrl}
              alt={item.product.name}
              style={{ width: 48, height: 48, objectFit: 'contain', borderRadius: 6, background: '#f9fafb', flexShrink: 0 }}
            />
          )}
          <div style={{ flex: 1 }}>
            <div style={{ color: '#667085', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              {item.product.category}
            </div>
            <strong style={{ fontSize: 16 }}>{item.product.name}</strong>
            {item.product.gtin && (
              <div style={{ color: '#98a2b3', fontSize: 11, marginTop: 1 }}>GTIN: {item.product.gtin}</div>
            )}

            {editing ? (
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', marginTop: 10, flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <span style={{ fontSize: 11, color: '#667085', fontWeight: 600 }}>{t('qty')}</span>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={state.quantity}
                    onChange={(e) => setState((s) => ({ ...s, quantity: e.target.value }))}
                    style={{ width: 80, padding: '5px 8px', border: '1px solid #d0d5dd', borderRadius: 6, fontSize: 13 }}
                  />
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <span style={{ fontSize: 11, color: '#667085', fontWeight: 600 }}>{t('unitPrice')} (€)</span>
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    value={state.unitPrice}
                    onChange={(e) => setState((s) => ({ ...s, unitPrice: e.target.value }))}
                    style={{ width: 100, padding: '5px 8px', border: '1px solid #d0d5dd', borderRadius: 6, fontSize: 13 }}
                  />
                </label>
                <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end' }}>
                  <button className="btn-primary btn-row-sm" disabled={state.saving} onClick={handleSave}>
                    {state.saving ? '…' : t('save')}
                  </button>
                  <button className="btn-secondary btn-row-sm" disabled={state.saving} onClick={() => setEditing(false)}>
                    {t('cancel')}
                  </button>
                </div>
                {state.error && <span style={{ fontSize: 12, color: '#b42318', alignSelf: 'flex-end' }}>{state.error}</span>}
              </div>
            ) : (
              <div style={{ color: '#667085', fontSize: 13, marginTop: 4 }}>
                {t('qty')}: <strong style={{ color: '#344054' }}>{item.quantity}</strong>
                {' · '}{t('unitPrice')}: <strong style={{ color: '#344054' }}>€ {item.unitPrice.toFixed(2)}</strong>
                {' · '}{t('subtotal')}: <strong style={{ color: '#344054' }}>€ {item.subtotal.toFixed(2)}</strong>
                {isAdmin && (
                  <button
                    className="btn-ghost btn-row-sm"
                    onClick={startEdit}
                    style={{ marginLeft: 12, fontSize: 12 }}
                  >
                    ✎ {t('edit')}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {(fds || boletim) && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', flexShrink: 0 }}>
            {fds && (
              <button
                className="btn-secondary btn-row-sm"
                onClick={() => onDownload(fds.id, fds.fileAsset.originalName)}
              >
                FDS
              </button>
            )}
            {boletim && (
              <button
                className="btn-secondary btn-row-sm"
                onClick={() => onDownload(boletim.id, boletim.fileAsset.originalName)}
              >
                Boletim
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function OrderDetailPage() {
  const { t } = useTranslation();
  const { token, user } = useAuth();
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const isClient = user?.role === 'CLIENTE';
  const isAdmin = !isClient;
  const Wrapper = isClient ? Layout : AdminLayout;
  const backPath = isClient ? '/portal/pedidos' : '/admin/pedidos';

  useEffect(() => {
    if (!token || !id) return;
    orderDetailRequest(token, id)
      .then(setOrder)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [token, id]);

  async function handleDownload(docId: string, originalName: string) {
    if (!token) return;
    await downloadDocument(token, docId, originalName);
  }

  async function handleCancel() {
    if (!token || !order) return;
    if (!window.confirm(t('cancelOrderConfirm'))) return;
    setCancelling(true);
    try {
      const updated = await cancelOrderRequest(token, order.id);
      setOrder({ ...order, status: updated.status });
    } finally {
      setCancelling(false);
    }
  }

  async function handleSaveItem(itemId: string, data: { quantity: number; unitPrice: number }) {
    if (!token || !order) return;
    const updated = await updateOrderItemRequest(token, order.id, itemId, data);
    setOrder(updated);
  }

  return (
    <Wrapper title={t('pedidos')}>
      <section className="page-heading" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Link to={backPath} style={{ color: '#4469ce', textDecoration: 'none', fontSize: 14 }}>← {t('back')}</Link>
        <h2 style={{ margin: 0 }}>{t('orderDetail')}</h2>
      </section>

      {loading && <p style={{ marginTop: 32 }}>{t('loading')}</p>}
      {error && <p style={{ marginTop: 32, color: '#b42318' }}>{t('errorFetch')}</p>}

      {!loading && !error && order && (
        <div style={{ marginTop: 32, display: 'grid', gap: 24 }}>
          <div className="plain-panel" style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
              <div><strong>{t('orderCode')}</strong><br />{order.code}</div>
              <div>
                <strong>{t('orderStatus')}</strong><br />
                <span className={`status-badge status-${order.status}`}>{t(`status${order.status}`)}</span>
                {isClient && order.status === 'RECEIVED' && (
                  <button
                    className="btn-danger btn-row-sm"
                    disabled={cancelling}
                    onClick={handleCancel}
                    style={{ marginLeft: 12 }}
                  >
                    {t('cancelOrder')}
                  </button>
                )}
              </div>
              <div><strong>{t('orderDate')}</strong><br />{new Date(order.createdAt).toLocaleDateString()}</div>
              <div><strong>{t('orderTotal')}</strong><br />€ {order.estimatedTotal.toLocaleString('pt-PT', { minimumFractionDigits: 2 })}</div>
            </div>
            {order.description && (
              <div><strong>{t('orderDescription')}</strong><p style={{ margin: '4px 0 0' }}>{order.description}</p></div>
            )}
          </div>

          {order.items && order.items.length > 0 && (
            <div>
              <h3 style={{ margin: '0 0 16px', fontSize: 20 }}>{t('orderItems')}</h3>
              <div style={{ display: 'grid', gap: 12 }}>
                {order.items.map((item) => (
                  <ItemRow
                    key={item.id}
                    item={item}
                    isAdmin={isAdmin}
                    onDownload={handleDownload}
                    onSave={handleSaveItem}
                  />
                ))}
              </div>
            </div>
          )}

          {order.documents.length > 0 && (
            <div>
              <h3 style={{ margin: '0 0 16px', fontSize: 20 }}>{t('associatedDocs')}</h3>
              <div style={{ display: 'grid', gap: 12 }}>
                {order.documents.map((doc) => (
                  <div key={doc.id} className="plain-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong>{doc.name}</strong>
                      <div style={{ color: '#667085', fontSize: 14, marginTop: 4 }}>
                        {(doc.fileAsset.size / 1024).toFixed(0)} KB
                      </div>
                    </div>
                    <button
                      className="btn-primary btn-row-sm"
                      onClick={() => handleDownload(doc.id, doc.fileAsset.originalName)}
                    >
                      {t('download')}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Wrapper>
  );
}
