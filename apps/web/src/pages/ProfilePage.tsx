import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../auth/AuthContext';
import {
  avatarUrl,
  changeMyPassword,
  meProfileRequest,
  MeProfile,
  updateMeProfile,
  uploadMyAvatar,
} from '../api/client';
import { Layout } from './Layout';
import { AdminLayout } from './AdminLayout';

export function ProfilePage() {
  const { t } = useTranslation();
  const { token, user } = useAuth();
  const [profile, setProfile] = useState<MeProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [avatarVersion, setAvatarVersion] = useState(0);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [mobilePhone, setMobilePhone] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [region, setRegion] = useState('');
  const [postalCode, setPostalCode] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  async function load() {
    if (!token) return;
    setLoading(true);
    try {
      const data = await meProfileRequest(token);
      setProfile(data);
      setFirstName(data.firstName);
      setLastName(data.lastName);
      setMobilePhone(data.mobilePhone ?? '');
      setLine1(data.address?.line1 ?? '');
      setLine2(data.address?.line2 ?? '');
      setCity(data.address?.city ?? '');
      setRegion(data.address?.region ?? '');
      setPostalCode(data.address?.postalCode ?? '');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [token]);

  async function onSaveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    setSavedMsg(null);
    setError(null);
    try {
      await updateMeProfile(token, {
        firstName,
        lastName,
        mobilePhone,
        address: { line1, line2: line2 || null, city, region: region || null, postalCode },
      });
      setSavedMsg(t('profileSaved'));
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function onChangePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!token) return;
    setPasswordMsg(null);
    setPasswordError(null);
    if (newPassword !== confirmPassword) {
      setPasswordError(t('passwordMismatch'));
      return;
    }
    try {
      await changeMyPassword(token, currentPassword, newPassword);
      setPasswordMsg(t('passwordChanged'));
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (e) {
      setPasswordError((e as Error).message);
    }
  }

  async function onAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    try {
      await uploadMyAvatar(token, file);
      setAvatarVersion((v) => v + 1);
      setSavedMsg(t('avatarUpdated'));
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const Wrapper = user?.role === 'CLIENTE' ? Layout : AdminLayout;

  return (
    <Wrapper title={t('profile')}>
      <section className="page-heading">
        <h2>{t('profile')}</h2>
        <p>{t('myData')}</p>
      </section>

      {loading && <p>{t('loading')}</p>}
      {error && <p className="alert alert-error">{error}</p>}

      {profile && (
        <div className="profile-grid">
          <div className="app-card">
            <div className="profile-header">
              <div className="profile-avatar">
                {profile.avatarFileId ? (
                  <img src={`${avatarUrl(profile.id)}?v=${avatarVersion}`} alt={profile.name} />
                ) : (
                  profile.firstName.charAt(0)
                )}
              </div>
              <div className="profile-meta">
                <strong>{profile.name}</strong>
                <span className="profile-meta-line">{profile.email}</span>
                <span className="profile-meta-line">
                  {profile.role} · {profile.personType === 'COMPANY' ? 'PJ' : 'PF'} · {profile.countryCode}
                </span>
                <label className="profile-avatar-upload">
                  {t('uploadAvatar')}
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={onAvatarChange} />
                </label>
              </div>
            </div>

            <form className="app-form" onSubmit={onSaveProfile}>
              <div className="app-form-row">
                <label>{t('firstName')}<input value={firstName} onChange={(e) => setFirstName(e.target.value)} required /></label>
                <label>{t('lastName')}<input value={lastName} onChange={(e) => setLastName(e.target.value)} required /></label>
              </div>
              <label>{t('mobilePhone')}<input value={mobilePhone} onChange={(e) => setMobilePhone(e.target.value)} /></label>

              <h3 className="app-form-section">{t('userAddress')}</h3>
              <label>{t('addressLine1')}<input value={line1} onChange={(e) => setLine1(e.target.value)} /></label>
              <label>{t('addressLine2')}<input value={line2} onChange={(e) => setLine2(e.target.value)} /></label>
              <div className="app-form-row">
                <label className="wide">{t('addressCity')}<input value={city} onChange={(e) => setCity(e.target.value)} /></label>
                <label>{t('addressRegion')}<input value={region} onChange={(e) => setRegion(e.target.value)} /></label>
                <label>{t('addressPostal')}<input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} /></label>
              </div>

              {savedMsg && <p className="alert alert-success">{savedMsg}</p>}

              <div className="app-form-actions">
                <button type="submit" className="btn-primary" disabled={saving}>{saving ? '...' : t('save')}</button>
              </div>
            </form>

            {profile.client && (
              <div className="profile-company-card">
                <h3>{t('companyData')}</h3>
                <p><strong>{profile.client.businessName}</strong></p>
                <p>{t('taxId')}: {profile.client.taxId} · {profile.client.countryCode}</p>
                {profile.client.address && (
                  <p>{profile.client.address.line1}, {profile.client.address.city} {profile.client.address.postalCode}</p>
                )}
                <p className="muted">{t('companyEditNote')}</p>
              </div>
            )}
          </div>

          <div className="app-card">
            <h2>{t('changePassword')}</h2>
            <form className="app-form" onSubmit={onChangePassword}>
              <label>{t('currentPassword')}<input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required /></label>
              <label>{t('newPassword')}<input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={8} required /></label>
              <label>{t('confirmPassword')}<input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} minLength={8} required /></label>
              {passwordError && <p className="alert alert-error">{passwordError}</p>}
              {passwordMsg && <p className="alert alert-success">{passwordMsg}</p>}
              <div className="app-form-actions">
                <button type="submit" className="btn-primary">{t('save')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Wrapper>
  );
}
