import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export function UnauthorizedPage() {
  const { t } = useTranslation();

  return (
    <main className="screen-center">
      <section className="plain-panel">
        <h1>{t('unauthorized')}</h1>
        <p>{t('unauthorizedCopy')}</p>
        <Link to="/portal">Portal</Link>
      </section>
    </main>
  );
}
