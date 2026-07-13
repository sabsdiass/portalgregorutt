import { FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { forgotPasswordRequest } from '../api/client';
import { BrandLogo } from '../components/BrandLogo';
import { LanguageToggle } from '../components/LanguageToggle';

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await forgotPasswordRequest(email);
    } catch {
      // Respuesta uniforme: no exponemos errores
    } finally {
      setSubmitting(false);
      setSubmitted(true);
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
          <h1>{t('forgotTitle')}</h1>
          <p className="brand-copy">{t('forgotSubtitle')}</p>
        </div>
      </section>
      <section className="login-panel">
        <form className="login-card" onSubmit={onSubmit}>
          <BrandLogo variant="login" />
          <h2>{t('forgotPassword')}</h2>
          <p>{t('forgotHint')}</p>
          <label>
            {t('email')}
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
          </label>
          {submitted && <p className="alert alert-success">{t('forgotSent')}</p>}
          <button type="submit" disabled={submitting}>{submitting ? '...' : t('send')}</button>
          <div className="app-form-footer app-form-footer--center">
            <Link to="/login">{t('backToLogin')}</Link>
          </div>
        </form>
      </section>
    </main>
  );
}
