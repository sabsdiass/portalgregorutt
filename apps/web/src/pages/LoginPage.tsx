import { FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, ShieldCheck, SquareStack } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { BrandLogo } from '../components/BrandLogo';
import { LanguageToggle } from '../components/LanguageToggle';

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    try {
      const user = await login(email, password);
      navigate(user.role === 'CLIENTE' ? '/portal' : '/admin', { replace: true });
    } catch (e) {
      setError((e as Error).message ?? 'LOGIN_FAILED');
    }
  }

  return (
    <main className="login-shell">
      <section className="login-brand">
        <div className="login-brand-top">
          <LanguageToggle />
        </div>
        <div>
          <p className="eyebrow">{t('heroEyebrow')}</p>
          <h1>{t('appName')}</h1>
          <p className="brand-copy">{t('heroCopy')}</p>
        </div>
        <div className="benefits">
          <div>
            <ShieldCheck aria-hidden />
            <span>{t('secureAccess')}</span>
          </div>
          <div>
            <SquareStack aria-hidden />
            <span>{t('orderControl')}</span>
          </div>
          <div>
            <FileText aria-hidden />
            <span>{t('centralizedDocs')}</span>
          </div>
        </div>
      </section>
      <section className="login-panel">
        <form className="login-card" onSubmit={onSubmit}>
          <BrandLogo variant="login" />
          <h2>{t('loginTitle')}</h2>
          <p>{t('loginSubtitle')}</p>
          <label>
            {t('email')}
            <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" />
          </label>
          <label>
            {t('password')}
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              autoComplete="current-password"
            />
          </label>
          {error ? <p className="alert alert-error">{error === 'LOGIN_FAILED' ? t('loginError') : error}</p> : null}
          <button type="submit">{t('enter')}</button>
          <div className="app-form-footer">
            <Link to="/forgot-password">{t('forgotPassword')}</Link>
            <Link to="/register">{t('createAccount')}</Link>
          </div>
        </form>
      </section>
    </main>
  );
}
