import { useTranslation } from 'react-i18next';

export function LanguageToggle() {
  const { i18n, t } = useTranslation();

  function changeLanguage(language: 'pt' | 'es') {
    localStorage.setItem('tgf.language', language);
    void i18n.changeLanguage(language);
  }

  return (
    <div className="language-toggle" aria-label={t('language')}>
      <button className={i18n.language === 'pt' ? 'active' : ''} onClick={() => changeLanguage('pt')}>
        PT
      </button>
      <button className={i18n.language === 'es' ? 'active' : ''} onClick={() => changeLanguage('es')}>
        ES
      </button>
    </div>
  );
}
