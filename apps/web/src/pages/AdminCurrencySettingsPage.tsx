import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CurrencySettings,
  currencySettingsRequest,
  refreshCurrencySettings,
  updateCurrencySettings,
} from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { AdminLayout } from './AdminLayout';

export function AdminCurrencySettingsPage() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [settings, setSettings] = useState<CurrencySettings | null>(null);
  const [mode, setMode] = useState<CurrencySettings['mode']>('AUTO_BDE');
  const [manualRate, setManualRate] = useState('0.16');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!token) return;
    currencySettingsRequest(token)
      .then((data) => {
        setSettings(data);
        setMode(data.mode);
        setManualRate(String(data.brlToEurRate));
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [token]);

  async function handleSave() {
    if (!token) return;
    setSaving(true);
    try {
      const nextRate = Number(manualRate.replace(',', '.'));
      const updated = await updateCurrencySettings(token, {
        mode,
        manualBrlToEurRate: mode === 'MANUAL_EUR' ? nextRate : settings?.brlToEurRate ?? nextRate,
      });
      setSettings(updated);
      setManualRate(String(updated.brlToEurRate));
    } finally {
      setSaving(false);
    }
  }

  async function handleRefresh() {
    if (!token) return;
    setRefreshing(true);
    try {
      const updated = await refreshCurrencySettings(token);
      setSettings(updated);
      setManualRate(String(updated.brlToEurRate));
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <AdminLayout title={t('currencySettings')}>
      <section className="page-heading">
        <h2>{t('currencySettingsTitle')}</h2>
        <p>{t('currencySettingsSubtitle')}</p>
      </section>

      {loading && <p>{t('loading')}</p>}
      {error && <p style={{ color: '#b42318' }}>{t('errorFetch')}</p>}
      {!loading && !error && settings && (
        <section className="settings-grid">
          <article className="plain-panel settings-panel">
            <label className="setting-option">
              <input
                type="radio"
                name="currency-mode"
                checked={mode === 'AUTO_BDE'}
                onChange={() => setMode('AUTO_BDE')}
              />
              <span>
                <strong>{t('currencyModeAuto')}</strong>
                <small>{t('currencyModeAutoCopy')}</small>
              </span>
            </label>
            <label className="setting-option">
              <input
                type="radio"
                name="currency-mode"
                checked={mode === 'MANUAL_EUR'}
                onChange={() => setMode('MANUAL_EUR')}
              />
              <span>
                <strong>{t('currencyModeManual')}</strong>
                <small>{t('currencyModeManualCopy')}</small>
              </span>
            </label>
            <label className="setting-option">
              <input
                type="radio"
                name="currency-mode"
                checked={mode === 'BRL'}
                onChange={() => setMode('BRL')}
              />
              <span>
                <strong>{t('currencyModeBrazil')}</strong>
                <small>{t('currencyModeBrazilCopy')}</small>
              </span>
            </label>

            <label className="settings-field">
              {t('brlToEurRate')}
              <input
                value={manualRate}
                disabled={mode !== 'MANUAL_EUR'}
                onChange={(event) => setManualRate(event.target.value)}
              />
            </label>

            <div className="settings-actions">
              <button onClick={handleSave} disabled={saving}>
                {saving ? t('saving') : t('save')}
              </button>
              <button type="button" onClick={handleRefresh} disabled={refreshing}>
                {refreshing ? t('loading') : t('refreshBdeRate')}
              </button>
            </div>
          </article>

          <aside className="plain-panel settings-summary">
            <strong>{t('activeCurrency')}</strong>
            <span>{settings.displayCurrency}</span>
            <strong>{t('activeRate')}</strong>
            <span>{settings.brlToEurRate.toFixed(6)}</span>
            <strong>{t('source')}</strong>
            <span>{settings.sourceName ?? '—'}</span>
            <strong>{t('sourceDate')}</strong>
            <span>{settings.sourceDate ?? '—'}</span>
          </aside>
        </section>
      )}
    </AdminLayout>
  );
}
