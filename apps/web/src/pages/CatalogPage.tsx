import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../auth/AuthContext';
import { CurrencySettings, Product, currencySettingsRequest, productsRequest } from '../api/client';
import {
  formatCatalogPrice,
  getCatalogLanguage,
  getCategoryImage,
  getCategoryLabel,
  getPackagingLabel,
  getProductDescription,
  getProductName,
  getProductSearchText,
} from '../catalog/catalogLocalization';
import { useCart } from '../contexts/CartContext';
import { Layout } from './Layout';

export function CatalogPage() {
  const { t, i18n } = useTranslation();
  const { token, user } = useAuth();
  const isClient = user?.role === 'CLIENTE';
  const { addItem, isInCart, getCartItem, updateItem } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [currencySettings, setCurrencySettings] = useState<CurrencySettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');
  const [pending, setPending] = useState<string | null>(null);
  const catalogLanguage = getCatalogLanguage(i18n.language);

  useEffect(() => {
    if (!token) return;
    Promise.all([productsRequest(token), currencySettingsRequest(token)])
      .then(([items, settings]) => {
        setProducts(items);
        setCurrencySettings(settings);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [token]);

  const categories = useMemo(() => {
    return Array.from(new Set(products.map((product) => product.category)))
      .sort((a, b) => getCategoryLabel(a, catalogLanguage).localeCompare(getCategoryLabel(b, catalogLanguage)));
  }, [catalogLanguage, products]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = category === 'ALL' || product.category === category;
      const matchesQuery = normalizedQuery.length === 0 || getProductSearchText(product, catalogLanguage).includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [catalogLanguage, category, products, query]);

  const categoryImage = category !== 'ALL' ? getCategoryImage(category) : null;

  const handleAdd = async (productId: string) => {
    setPending(productId);
    await addItem(productId);
    setPending(null);
  };

  const handleUpdate = async (itemId: string, quantity: number) => {
    setPending(itemId);
    await updateItem(itemId, quantity);
    setPending(null);
  };

  return (
    <Layout title={t('catalog')}>
      {categoryImage ? (
        <div className="catalog-category-hero" style={{ backgroundImage: `url(${categoryImage})` }}>
          <div className="catalog-category-hero-overlay">
            <span className="catalog-category-hero-label">
              {getCategoryLabel(category, catalogLanguage)}
            </span>
          </div>
        </div>
      ) : (
        <section className="page-heading">
          <h2>{t('catalogTitle')}</h2>
          <p>{t('catalogSubtitle')}</p>
        </section>
      )}

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end', marginTop: 20, marginBottom: 4, padding: '14px 16px', background: '#f9fafb', border: '1px solid #e9edf3', borderRadius: 10 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '2 1 180px', minWidth: 160 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('searchProduct')}</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('searchProduct')}
            style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, outline: 'none' }}
          />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 160px', minWidth: 140 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('category')}</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)} style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, background: '#fff', outline: 'none' }}>
            <option value="ALL">{t('allCategories')}</option>
            {categories.map((item) => (
              <option key={item} value={item}>{getCategoryLabel(item, catalogLanguage)}</option>
            ))}
          </select>
        </label>
        {(query || category !== 'ALL') && (
          <button
            className="btn-secondary btn-row-sm"
            onClick={() => { setQuery(''); setCategory('ALL'); }}
            style={{ alignSelf: 'flex-end', marginBottom: 1 }}
          >
            {t('clearFilters')}
          </button>
        )}
      </div>

      {loading && <p>{t('loading')}</p>}
      {error && <p style={{ color: '#b42318' }}>{t('errorFetch')}</p>}
      {!loading && !error && filteredProducts.length === 0 && <p>{t('noData')}</p>}
      {!loading && !error && filteredProducts.length > 0 && (
        <section className="catalog-grid">
          {filteredProducts.map((product) => {
            const cartItem = isClient ? getCartItem(product.id) : undefined;
            const inCart = isClient && isInCart(product.id);
            return (
              <article className="product-card" key={product.id}>
                <ProductImage product={product} name={getProductName(product, catalogLanguage)} />
                <div className="product-card-body">
                  <span className="type-badge">{getCategoryLabel(product.category, catalogLanguage)}</span>
                  <h3>{getProductName(product, catalogLanguage)}</h3>
                  <p>{getProductDescription(product, catalogLanguage, t('descriptionPending'))}</p>
                  <dl className="product-specs">
                    <div>
                      <dt>{t('packaging')}</dt>
                      <dd>{getPackagingLabel(product.packaging, catalogLanguage)}</dd>
                    </div>
                    <div>
                      <dt>GTIN</dt>
                      <dd>{formatGtin(product.gtin)}</dd>
                    </div>
                    <div>
                      <dt>NCM</dt>
                      <dd>{product.ncm}</dd>
                    </div>
                    <div>
                      <dt>{t('shelfLife')}</dt>
                      <dd>{product.shelfLife ?? '—'}</dd>
                    </div>
                  </dl>
                  <div className="product-price-row">
                    <span>{t('price')}</span>
                    <strong>{formatCatalogPrice(product.priceWithTax ?? product.price, catalogLanguage, currencySettings)}</strong>
                  </div>
                  {isClient && (
                    <div className="product-cart-row">
                      {inCart && cartItem ? (
                        <div className="cart-controls">
                          <button
                            className="qty-btn"
                            disabled={pending === cartItem.id}
                            onClick={() => handleUpdate(cartItem.id, cartItem.quantity - 1)}
                          >−</button>
                          <span className="qty-value">{cartItem.quantity}</span>
                          <button
                            className="qty-btn"
                            disabled={pending === cartItem.id}
                            onClick={() => handleUpdate(cartItem.id, cartItem.quantity + 1)}
                          >+</button>
                        </div>
                      ) : (
                        <button
                          className="btn-add-to-cart"
                          disabled={pending === product.id}
                          onClick={() => handleAdd(product.id)}
                        >
                          {t('addToCart')}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </Layout>
  );
}

function ProductImage({ product, name }: { product: Product; name: string }) {
  if (product.imageUrl) {
    return <img className="product-image" src={product.imageUrl} alt={name} loading="lazy" />;
  }

  return (
    <div className="product-image-placeholder" aria-label={name}>
      {name.slice(0, 1).toUpperCase()}
    </div>
  );
}

function formatGtin(value: string) {
  return value.replace(/(\d{1})(\d{6})(\d{6})/, '$1 $2 $3');
}
