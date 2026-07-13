import { FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { registerRequest, RegisterPayload } from '../api/client';
import { CountryCode, PersonType } from '../auth/auth.types';
import { BrandLogo } from '../components/BrandLogo';
import { LanguageToggle } from '../components/LanguageToggle';

export function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [personType, setPersonType] = useState<PersonType>('INDIVIDUAL');
  const [countryCode, setCountryCode] = useState<CountryCode>('ES');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [mobilePhone, setMobilePhone] = useState('');
  const [taxId, setTaxId] = useState('');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrLine2, setAddrLine2] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrRegion, setAddrRegion] = useState('');
  const [addrPostal, setAddrPostal] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [companyLine1, setCompanyLine1] = useState('');
  const [companyLine2, setCompanyLine2] = useState('');
  const [companyCity, setCompanyCity] = useState('');
  const [companyRegion, setCompanyRegion] = useState('');
  const [companyPostal, setCompanyPostal] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function taxIdLabel() {
    if (countryCode === 'ES' && personType === 'INDIVIDUAL') return 'NIF / NIE';
    if (countryCode === 'ES' && personType === 'COMPANY') return 'CIF';
    if (countryCode === 'BR' && personType === 'INDIVIDUAL') return 'CPF';
    return 'CNPJ';
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (password !== confirmPassword) {
      setError(t('passwordMismatch'));
      return;
    }

    const payload: RegisterPayload = {
      email,
      password,
      firstName,
      lastName,
      personType,
      countryCode,
      mobilePhone,
      taxId,
      address: {
        line1: addrLine1,
        line2: addrLine2 || null,
        city: addrCity,
        region: addrRegion || null,
        postalCode: addrPostal,
      },
    };
    if (personType === 'COMPANY') {
      payload.company = {
        businessName,
        address: {
          line1: companyLine1,
          line2: companyLine2 || null,
          city: companyCity,
          region: companyRegion || null,
          postalCode: companyPostal,
        },
      };
    }

    setSubmitting(true);
    try {
      const result = await registerRequest(payload);
      setSuccess(result.message);
      setTimeout(() => navigate('/login', { replace: true }), 4000);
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
          <h1>{t('registerTitle')}</h1>
          <p className="brand-copy">{t('registerSubtitle')}</p>
        </div>
      </section>
      <section className="login-panel">
        <form className="login-card register-card" onSubmit={onSubmit}>
          <BrandLogo variant="login" />
          <h2>{t('createAccount')}</h2>
          <p>{t('registerHint')}</p>

          <div className="app-form">
            <div className="app-form-row">
              <label>
                {t('personType')}
                <select value={personType} onChange={(e) => setPersonType(e.target.value as PersonType)}>
                  <option value="INDIVIDUAL">{t('individual')}</option>
                  <option value="COMPANY">{t('company')}</option>
                </select>
              </label>
              <label>
                {t('country')}
                <select value={countryCode} onChange={(e) => setCountryCode(e.target.value as CountryCode)}>
                  <option value="ES">España</option>
                  <option value="BR">Brasil</option>
                </select>
              </label>
            </div>

            <label>{t('email')}<input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required /></label>

            <div className="app-form-row">
              <label>{t('password')}<input value={password} onChange={(e) => setPassword(e.target.value)} type="password" minLength={8} required /></label>
              <label>{t('confirmPassword')}<input value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} type="password" minLength={8} required /></label>
            </div>

            <div className="app-form-row">
              <label>{t('firstName')}<input value={firstName} onChange={(e) => setFirstName(e.target.value)} required /></label>
              <label>{t('lastName')}<input value={lastName} onChange={(e) => setLastName(e.target.value)} required /></label>
            </div>

            <label>{t('mobilePhone')}<input value={mobilePhone} onChange={(e) => setMobilePhone(e.target.value)} placeholder="+34 600 000 000" required /></label>
            <label>{taxIdLabel()}<input value={taxId} onChange={(e) => setTaxId(e.target.value)} required /></label>

            <h3 className="app-form-section">{t('userAddress')}</h3>
            <label>{t('addressLine1')}<input value={addrLine1} onChange={(e) => setAddrLine1(e.target.value)} required /></label>
            <label>{t('addressLine2')}<input value={addrLine2} onChange={(e) => setAddrLine2(e.target.value)} /></label>
            <div className="app-form-row">
              <label className="wide">{t('addressCity')}<input value={addrCity} onChange={(e) => setAddrCity(e.target.value)} required /></label>
              <label>{t('addressRegion')}<input value={addrRegion} onChange={(e) => setAddrRegion(e.target.value)} /></label>
              <label>{t('addressPostal')}<input value={addrPostal} onChange={(e) => setAddrPostal(e.target.value)} required /></label>
            </div>

            {personType === 'COMPANY' && (
              <>
                <h3 className="app-form-section">{t('companyData')}</h3>
                <label>{t('businessName')}<input value={businessName} onChange={(e) => setBusinessName(e.target.value)} required /></label>
                <label>{t('addressLine1')}<input value={companyLine1} onChange={(e) => setCompanyLine1(e.target.value)} required /></label>
                <label>{t('addressLine2')}<input value={companyLine2} onChange={(e) => setCompanyLine2(e.target.value)} /></label>
                <div className="app-form-row">
                  <label className="wide">{t('addressCity')}<input value={companyCity} onChange={(e) => setCompanyCity(e.target.value)} required /></label>
                  <label>{t('addressRegion')}<input value={companyRegion} onChange={(e) => setCompanyRegion(e.target.value)} /></label>
                  <label>{t('addressPostal')}<input value={companyPostal} onChange={(e) => setCompanyPostal(e.target.value)} required /></label>
                </div>
              </>
            )}

            {error && <p className="alert alert-error">{error}</p>}
            {success && <p className="alert alert-success">{success}</p>}
          </div>

          <button type="submit" disabled={submitting}>{submitting ? '...' : t('register')}</button>
          <div className="app-form-footer app-form-footer--center">
            <Link to="/login">{t('haveAccount')}</Link>
          </div>
        </form>
      </section>
    </main>
  );
}
