import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { CurrencySettings, currencySettingsRequest } from '../api/client';
import { formatCatalogPrice, getCatalogLanguage, getCategoryLabel } from '../catalog/catalogLocalization';
import { useCart } from '../contexts/CartContext';
import { Layout } from './Layout';

export function CartPage() {
  const { t, i18n } = useTranslation();
  const { token } = useAuth();
  const navigate = useNavigate();
  const { cart, loading, removeItem, updateItem, checkout } = useCart();
  const [currencySettings, setCurrencySettings] = useState<CurrencySettings | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkedOutCode, setCheckedOutCode] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const catalogLanguage = getCatalogLanguage(i18n.language);

  useEffect(() => {
    if (!token) return;
    currencySettingsRequest(token).then(setCurrencySettings).catch(() => {});
  }, [token]);

  const handleQty = async (itemId: string, newQty: number) => {
    setPending(itemId);
    try {
      if (newQty <= 0) {
        await removeItem(itemId);
      } else {
        await updateItem(itemId, newQty);
      }
    } finally {
      setPending(null);
    }
  };

  const handleCheckout = async () => {
    setCheckingOut(true);
    try {
      const order = await checkout();
      setCheckedOutCode(order.code);
    } finally {
      setCheckingOut(false);
    }
  };

  if (checkedOutCode) {
    return (
      <Layout title={t('cartTitle')}>
        <div className="cart-success">
          <p className="cart-success-check">✓</p>
          <h2>{t('checkoutSuccess')}</h2>
          <p className="cart-success-code">{checkedOutCode}</p>
          <button className="btn-primary" onClick={() => navigate('/portal/pedidos')}>
            {t('pedidos')}
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title={t('cartTitle')}>
      <section className="page-heading">
        <h2>{t('cartTitle')}</h2>
        <p>{t('cartSubtitle')}</p>
      </section>

      {loading && <p>{t('loading')}</p>}

      {!loading && (!cart || cart.items.length === 0) && (
        <p style={{ marginTop: 28, color: '#667085' }}>{t('cartEmpty')}</p>
      )}

      {!loading && cart && cart.items.length > 0 && (
        <>
          <section className="cart-items">
            {cart.items.map((item) => (
              <article className="cart-item" key={item.id}>
                <div className="cart-item-info">
                  {item.product.imageUrl ? (
                    <img className="cart-item-image" src={item.product.imageUrl} alt={item.product.name} loading="lazy" />
                  ) : (
                    <div className="cart-item-image-placeholder">
                      {item.product.name.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <span className="type-badge">{getCategoryLabel(item.product.category, catalogLanguage)}</span>
                    <h4>{item.product.name}</h4>
                    <span className="cart-item-unit-price">
                      {formatCatalogPrice(item.unitPrice, catalogLanguage, currencySettings)}
                    </span>
                  </div>
                </div>
                <div className="cart-item-controls">
                  <button
                    className="qty-btn"
                    disabled={pending === item.id}
                    onClick={() => handleQty(item.id, item.quantity - 1)}
                  >−</button>
                  <span className="qty-value">{item.quantity}</span>
                  <button
                    className="qty-btn"
                    disabled={pending === item.id}
                    onClick={() => handleQty(item.id, item.quantity + 1)}
                  >+</button>
                </div>
                <div className="cart-item-subtotal">
                  <strong>{formatCatalogPrice(item.subtotal, catalogLanguage, currencySettings)}</strong>
                </div>
              </article>
            ))}
          </section>

          <div className="cart-footer">
            <span className="cart-total-label">{t('cartTotal')}</span>
            <strong className="cart-total-value">
              {formatCatalogPrice(cart.estimatedTotal, catalogLanguage, currencySettings)}
            </strong>
            <button className="btn-checkout" disabled={checkingOut} onClick={handleCheckout}>
              {t('checkoutBtn')}
            </button>
          </div>
        </>
      )}
    </Layout>
  );
}
