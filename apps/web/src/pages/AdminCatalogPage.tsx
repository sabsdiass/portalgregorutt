import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CurrencySettings, Document, Product, adminDocumentsRequest, adminProductsRequest, adminUploadDocument, createProduct, currencySettingsRequest, updateProduct } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import {
  formatCatalogPrice,
  getCatalogLanguage,
  getCategoryLabel,
  getProductName,
} from '../catalog/catalogLocalization';
import { AdminLayout } from './AdminLayout';

const STATUSES = ['ACTIVE', 'DISABLED', 'ARCHIVED'];

interface CatalogFilters {
  name: string;
  category: string;
  status: string;
  gtin: string;
}

const EMPTY_FILTERS: CatalogFilters = { name: '', category: '', status: '', gtin: '' };

interface CreateForm {
  category: string;
  name: string;
  price: string;
  priceWithTax: string;
  descriptionPt: string;
  descriptionEs: string;
  imageUrl: string;
}

const EMPTY_CREATE: CreateForm = {
  category: '', name: '',
  price: '', priceWithTax: '', descriptionPt: '', descriptionEs: '', imageUrl: '',
};

export function AdminCatalogPage() {
  const { t, i18n } = useTranslation();
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [descriptionPt, setDescriptionPt] = useState('');
  const [descriptionEs, setDescriptionEs] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [status, setStatus] = useState('ACTIVE');
  const [price, setPrice] = useState('');
  const [priceWithTax, setPriceWithTax] = useState('');
  const [currencySettings, setCurrencySettings] = useState<CurrencySettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filters, setFilters] = useState<CatalogFilters>(EMPTY_FILTERS);
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState<CreateForm>(EMPTY_CREATE);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createFdsFile, setCreateFdsFile] = useState<File | null>(null);
  const [createBulletinFile, setCreateBulletinFile] = useState<File | null>(null);
  const createFdsRef = useRef<HTMLInputElement>(null);
  const createBulletinRef = useRef<HTMLInputElement>(null);
  const [productDocs, setProductDocs] = useState<Document[]>([]);
  const [uploadingDoc, setUploadingDoc] = useState<'FDS' | 'TECHNICAL_BULLETIN' | null>(null);
  const fdsInputRef = useRef<HTMLInputElement>(null);
  const bulletinInputRef = useRef<HTMLInputElement>(null);
  const catalogLanguage = getCatalogLanguage(i18n.language);

  useEffect(() => {
    if (!token) return;
    Promise.all([adminProductsRequest(token), currencySettingsRequest(token)])
      .then(([items, settings]) => {
        setProducts(items);
        setCurrencySettings(settings);
        const first = items[0];
        if (first) selectProduct(first);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [token]);

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category))).sort(),
    [products],
  );

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (filters.name && !p.name.toLowerCase().includes(filters.name.toLowerCase())) return false;
      if (filters.category && p.category !== filters.category) return false;
      if (filters.status && p.status !== filters.status) return false;
      if (filters.gtin) {
        const q = filters.gtin.toLowerCase();
        if (!p.gtin.toLowerCase().includes(q) && !p.id.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [products, filters]);

  const hasFilters = filters.name !== '' || filters.category !== '' || filters.status !== '' || filters.gtin !== '';

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedId) ?? null,
    [products, selectedId],
  );

  function selectProduct(product: Product) {
    setSelectedId(product.id);
    setDescriptionPt(product.descriptionPt ?? '');
    setDescriptionEs(product.descriptionEs ?? '');
    setImageUrl(product.imageUrl ?? '');
    setStatus(product.status);
    setPrice(product.price != null ? String(product.price) : '');
    setPriceWithTax(product.priceWithTax != null ? String(product.priceWithTax) : '');
    if (token) {
      adminDocumentsRequest(token, { productId: product.id })
        .then((docs) => setProductDocs(docs.filter((d) => d.status === 'PUBLISHED')))
        .catch(() => setProductDocs([]));
    }
  }

  async function handleDocUpload(type: 'FDS' | 'TECHNICAL_BULLETIN', file: File) {
    if (!token || !selectedProduct) return;
    setUploadingDoc(type);
    try {
      const result = await adminUploadDocument(token, {
        productId: selectedProduct.id,
        type,
        name: file.name.replace(/\.pdf$/i, ''),
        file,
      });
      setProductDocs((prev) => {
        const filtered = prev.filter((d) => d.type !== type);
        return [...filtered, result.document];
      });
    } catch (e) {
      alert((e as Error).message ?? 'Error al subir');
    } finally {
      setUploadingDoc(null);
    }
  }

  async function handleSave() {
    if (!token || !selectedProduct) return;
    setSaving(true);
    try {
      const updated = await updateProduct(token, selectedProduct.id, {
        descriptionPt,
        descriptionEs,
        imageUrl,
        status,
        price: price !== '' ? parseFloat(price) : null,
        priceWithTax: priceWithTax !== '' ? parseFloat(priceWithTax) : null,
      });
      setProducts((prev) => prev.map((p) => p.id === updated.id ? updated : p));
      selectProduct(updated);
    } finally {
      setSaving(false);
    }
  }

  function setFilter(key: keyof CatalogFilters, value: string) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function setCreate(field: keyof CreateForm, value: string) {
    setCreateForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleCreate() {
    if (!token) return;
    setCreating(true);
    setCreateError(null);
    try {
      const created = await createProduct(token, {
        category: createForm.category.trim(),
        name: createForm.name.trim(),
        price: createForm.price !== '' ? parseFloat(createForm.price) : null,
        priceWithTax: createForm.priceWithTax !== '' ? parseFloat(createForm.priceWithTax) : null,
        descriptionPt: createForm.descriptionPt || null,
        descriptionEs: createForm.descriptionEs || null,
        imageUrl: createForm.imageUrl || null,
      });
      const docUploads: Promise<unknown>[] = [];
      if (createFdsFile) {
        docUploads.push(adminUploadDocument(token, { productId: created.id, type: 'FDS', name: createFdsFile.name.replace(/\.pdf$/i, ''), file: createFdsFile }));
      }
      if (createBulletinFile) {
        docUploads.push(adminUploadDocument(token, { productId: created.id, type: 'TECHNICAL_BULLETIN', name: createBulletinFile.name.replace(/\.pdf$/i, ''), file: createBulletinFile }));
      }
      if (docUploads.length > 0) await Promise.all(docUploads);
      setProducts((prev) => [...prev, created]);
      setShowCreate(false);
      setCreateForm(EMPTY_CREATE);
      setCreateFdsFile(null);
      setCreateBulletinFile(null);
      selectProduct(created);
    } catch (e: unknown) {
      setCreateError(e instanceof Error ? e.message : 'Error');
    } finally {
      setCreating(false);
    }
  }

  return (
    <AdminLayout title={t('catalog')}>
      <section className="page-heading" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0 }}>{t('adminCatalogTitle')}</h2>
          <p style={{ margin: '4px 0 0', color: '#667085' }}>{t('adminCatalogSubtitle')}</p>
        </div>
        <button className="btn-primary" onClick={() => { setShowCreate((v) => !v); setCreateError(null); }}>
          {t('createProduct')}
        </button>
      </section>

      {showCreate && (
        <div style={{ marginTop: 16, padding: '18px 20px', background: '#f9fafb', border: '1px solid #e9edf3', borderRadius: 10 }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>{t('createProductTitle')}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('category')} *</span>
              <select value={createForm.category} onChange={(e) => setCreate('category', e.target.value)} style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, background: '#fff', outline: 'none' }}>
                <option value="">{t('selectCategory')}</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{getCategoryLabel(cat, catalogLanguage)}</option>
                ))}
              </select>
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('product')} *</span>
              <input value={createForm.name} onChange={(e) => setCreate('name', e.target.value)} style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, outline: 'none' }} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('imageUrl')}</span>
              <input value={createForm.imageUrl} onChange={(e) => setCreate('imageUrl', e.target.value)} style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, outline: 'none' }} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('priceBRL')}</span>
              <input type="number" min={0} step={0.01} value={createForm.price} onChange={(e) => setCreate('price', e.target.value)} style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, outline: 'none' }} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('priceWithTaxBRL')}</span>
              <input type="number" min={0} step={0.01} value={createForm.priceWithTax} onChange={(e) => setCreate('priceWithTax', e.target.value)} style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, outline: 'none' }} />
            </label>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('descriptionPt')}</span>
              <textarea rows={3} value={createForm.descriptionPt} onChange={(e) => setCreate('descriptionPt', e.target.value)} style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, outline: 'none', resize: 'vertical' }} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('descriptionEs')}</span>
              <textarea rows={3} value={createForm.descriptionEs} onChange={(e) => setCreate('descriptionEs', e.target.value)} style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, outline: 'none', resize: 'vertical' }} />
            </label>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>FDS ({t('optional')})</span>
              <input ref={createFdsRef} type="file" accept=".pdf,application/pdf" style={{ display: 'none' }} onChange={(e) => setCreateFdsFile(e.target.files?.[0] ?? null)} />
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button type="button" className="btn-secondary btn-row-sm" onClick={() => createFdsRef.current?.click()}>
                  {createFdsFile ? createFdsFile.name : t('selectFile')}
                </button>
                {createFdsFile && <button type="button" className="btn-ghost btn-row-sm" onClick={() => setCreateFdsFile(null)}>✕</button>}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('boletim')} ({t('optional')})</span>
              <input ref={createBulletinRef} type="file" accept=".pdf,application/pdf" style={{ display: 'none' }} onChange={(e) => setCreateBulletinFile(e.target.files?.[0] ?? null)} />
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button type="button" className="btn-secondary btn-row-sm" onClick={() => createBulletinRef.current?.click()}>
                  {createBulletinFile ? createBulletinFile.name : t('selectFile')}
                </button>
                {createBulletinFile && <button type="button" className="btn-ghost btn-row-sm" onClick={() => setCreateBulletinFile(null)}>✕</button>}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 16, alignItems: 'center' }}>
            <button className="btn-primary" disabled={creating} onClick={handleCreate}>
              {creating ? t('creating') : t('save')}
            </button>
            <button className="btn-secondary" disabled={creating} onClick={() => { setShowCreate(false); setCreateForm(EMPTY_CREATE); setCreateFdsFile(null); setCreateBulletinFile(null); setCreateError(null); }}>
              {t('cancel')}
            </button>
            {createError && <span style={{ fontSize: 12, color: '#b42318' }}>{createError}</span>}
          </div>
        </div>
      )}

      {loading && <p style={{ marginTop: 16 }}>{t('loading')}</p>}
      {error && <p style={{ marginTop: 16, color: '#b42318' }}>{t('errorFetch')}</p>}
      {!loading && !error && products.length === 0 && <p style={{ marginTop: 16 }}>{t('noData')}</p>}
      {!loading && !error && products.length > 0 && (
        <>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end', marginTop: 20, padding: '14px 16px', background: '#f9fafb', border: '1px solid #e9edf3', borderRadius: 10 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '2 1 180px', minWidth: 140 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('product')}</span>
              <input
                type="text"
                value={filters.name}
                onChange={(e) => setFilter('name', e.target.value)}
                placeholder={t('product')}
                style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, outline: 'none' }}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 160px', minWidth: 140 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('category')}</span>
              <select
                value={filters.category}
                onChange={(e) => setFilter('category', e.target.value)}
                style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, background: '#fff', outline: 'none' }}
              >
                <option value="">{t('allCategories')}</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{getCategoryLabel(cat, catalogLanguage)}</option>
                ))}
              </select>
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 160px', minWidth: 140 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('status')}</span>
              <select
                value={filters.status}
                onChange={(e) => setFilter('status', e.target.value)}
                style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, background: '#fff', outline: 'none' }}
              >
                <option value="">{t('allStatuses')}</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{t(`recordStatus${s}`)}</option>
                ))}
              </select>
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 160px', minWidth: 140 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('searchByGtin')}</span>
              <input
                type="text"
                value={filters.gtin}
                onChange={(e) => setFilter('gtin', e.target.value)}
                placeholder={t('searchByGtin')}
                style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, outline: 'none' }}
              />
            </label>
            {hasFilters && (
              <button
                className="btn-secondary btn-row-sm"
                onClick={() => setFilters(EMPTY_FILTERS)}
                style={{ alignSelf: 'flex-end', marginBottom: 1 }}
              >
                {t('clearFilters')}
              </button>
            )}
          </div>

          <section className="admin-catalog-layout" style={{ marginTop: 16 }}>
            <div className="plain-panel">
              {filteredProducts.length === 0 ? (
                <p style={{ color: '#667085', fontSize: 13, marginTop: 8 }}>{t('noProductResults')}</p>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{t('product')}</th>
                      <th>{t('category')}</th>
                      <th>GTIN</th>
                      <th>{t('price')}</th>
                      <th>{t('status')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((product) => (
                      <tr
                        key={product.id}
                        onClick={() => selectProduct(product)}
                        style={{ cursor: 'pointer', background: product.id === selectedId ? '#eef3ff' : undefined }}
                      >
                        <td><strong>{getProductName(product, catalogLanguage)}</strong></td>
                        <td>{getCategoryLabel(product.category, catalogLanguage)}</td>
                        <td>{product.gtin}</td>
                        <td>{formatCatalogPrice(product.priceWithTax ?? product.price, catalogLanguage, currencySettings)}</td>
                        <td>
                          <span className={`status-badge status-${product.status === 'ACTIVE' ? 'COMPLETED' : 'DRAFT'}`}>
                            {t(`recordStatus${product.status}`)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

          <aside className="plain-panel catalog-editor">
            {selectedProduct && (
              <>
                <div>
                  <span className="type-badge">{getCategoryLabel(selectedProduct.category, catalogLanguage)}</span>
                  <h3>{getProductName(selectedProduct, catalogLanguage)}</h3>
                  <p>GTIN {selectedProduct.gtin}</p>
                </div>
                <div className="product-image admin-product-image">
                  {imageUrl ? (
                    <img src={imageUrl} alt={getProductName(selectedProduct, catalogLanguage)} />
                  ) : (
                    <span>{getProductName(selectedProduct, catalogLanguage).slice(0, 1).toUpperCase()}</span>
                  )}
                </div>
                <label>
                  {t('priceBRL')}
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </label>
                <label>
                  {t('priceWithTaxBRL')}
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    value={priceWithTax}
                    onChange={(e) => setPriceWithTax(e.target.value)}
                  />
                </label>
                <label>
                  {t('descriptionPt')}
                  <textarea
                    value={descriptionPt}
                    onChange={(event) => setDescriptionPt(event.target.value)}
                    rows={4}
                  />
                </label>
                <label>
                  {t('descriptionEs')}
                  <textarea
                    value={descriptionEs}
                    onChange={(event) => setDescriptionEs(event.target.value)}
                    rows={4}
                  />
                </label>
                <label>
                  {t('imageUrl')}
                  <input value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} />
                </label>
                <label>
                  {t('status')}
                  <select value={status} onChange={(event) => setStatus(event.target.value)}>
                    {STATUSES.map((item) => (
                      <option key={item} value={item}>{t(`recordStatus${item}`)}</option>
                    ))}
                  </select>
                </label>
                <div style={{ borderTop: '1px solid #edf0f5', paddingTop: 14, display: 'grid', gap: 10 }}>
                  <strong style={{ fontSize: 13, color: '#344054' }}>FDS</strong>
                  {(() => { const doc = productDocs.find((d) => d.type === 'FDS'); return doc ? (
                    <span style={{ fontSize: 12, color: '#027a48', background: '#ecfdf3', borderRadius: 6, padding: '3px 8px' }}>{doc.name}</span>
                  ) : (
                    <span style={{ fontSize: 12, color: '#667085' }}>Sin documento</span>
                  ); })()}
                  <input ref={fdsInputRef} type="file" accept="application/pdf" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; if (f) { handleDocUpload('FDS', f); e.target.value = ''; } }} />
                  <button className="btn-secondary btn-row-sm" disabled={uploadingDoc === 'FDS'} onClick={() => fdsInputRef.current?.click()}>
                    {uploadingDoc === 'FDS' ? '...' : t('uploadFds')}
                  </button>
                </div>
                <div style={{ borderTop: '1px solid #edf0f5', paddingTop: 14, display: 'grid', gap: 10 }}>
                  <strong style={{ fontSize: 13, color: '#344054' }}>{t('boletim')}</strong>
                  {(() => { const doc = productDocs.find((d) => d.type === 'TECHNICAL_BULLETIN'); return doc ? (
                    <span style={{ fontSize: 12, color: '#027a48', background: '#ecfdf3', borderRadius: 6, padding: '3px 8px' }}>{doc.name}</span>
                  ) : (
                    <span style={{ fontSize: 12, color: '#667085' }}>Sin documento</span>
                  ); })()}
                  <input ref={bulletinInputRef} type="file" accept="application/pdf" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; if (f) { handleDocUpload('TECHNICAL_BULLETIN', f); e.target.value = ''; } }} />
                  <button className="btn-secondary btn-row-sm" disabled={uploadingDoc === 'TECHNICAL_BULLETIN'} onClick={() => bulletinInputRef.current?.click()}>
                    {uploadingDoc === 'TECHNICAL_BULLETIN' ? '...' : t('uploadBoletim')}
                  </button>
                </div>
                <button className="btn-primary" onClick={handleSave} disabled={saving}>
                  {saving ? t('saving') : t('save')}
                </button>
              </>
            )}
          </aside>
          </section>
        </>
      )}
    </AdminLayout>
  );
}
