import { FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { resetPasswordRequest } from '../api/client';
import { BrandLogo } from '../components/BrandLogo';
import { LanguageToggle } from '../components/LanguageToggle';

export function ResetPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError(t('passwordMismatch'));
      return;
    }
    setSubmitting(true);
    try {
      await resetPasswordRequest(token, password);
      setSuccess(true);
      setTimeout(() => navigate('/login', { replace: true }), 3000);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-shell">
      <section className="login-brand">
        <div className="login-brand-top">
          <BrandLogo />
          <LanguageToggle />
        </div>
        <div>
          <p className="eyebrow">{t('heroEyebrow')}</p>
          <h1>{t('resetTitle')}</h1>
          <p className="brand-copy">{t('resetSubtitle')}</p>
        </div>
      </section>
      <section className="login-panel">
        <form className="login-card" onSubmit={onSubmit}>
          <BrandLogo variant="login" />
          <h2>{t('resetPassword')}</h2>
          {!token && <p className="alert alert-error">{t('tokenMissing')}</p>}
          <label>
            {t('newPassword')}
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" minLength={8} required disabled={!token} />
          </label>
          <label>
            {t('confirmPassword')}
            <input value={confirm} onChange={(e) => setConfirm(e.target.value)} type="password" minLength={8} required disabled={!token} />
          </label>
          {error && <p className="alert alert-error">{error}</p>}
          {success && <p className="alert alert-success">{t('resetSuccess')}</p>}
          <button type="submit" disabled={!token || submitting}>{submitting ? '...' : t('save')}</button>
          <div className="app-form-footer app-form-footer--center">
            <Link to="/login">{t('backToLogin')}</Link>
          </div>
        </form>
      </section>
    </main>
  );
}
