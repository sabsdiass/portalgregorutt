import { ReactNode, useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { BrandLogo } from '../components/BrandLogo';
import { LanguageToggle } from '../components/LanguageToggle';
import { NotificationsWidget } from '../components/NotificationsWidget';
import { useTranslation } from 'react-i18next';

interface AdminLayoutProps {
  title: string;
  children: ReactNode;
}

export function AdminLayout({ title, children }: AdminLayoutProps) {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() { setScrolled(window.scrollY > 40); }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <BrandLogo />
        </div>
        <nav>
          <NavLink to="/admin" end className={({ isActive }) => isActive ? 'active' : ''}>{t('painel')}</NavLink>
          <NavLink to="/admin/pedidos" className={({ isActive }) => isActive ? 'active' : ''}>{t('pedidos')}</NavLink>
          <NavLink to="/admin/noticias" className={({ isActive }) => isActive ? 'active' : ''}>{t('noticias')}</NavLink>
          <NavLink to="/admin/usuarios" className={({ isActive }) => isActive ? 'active' : ''}>{t('usuarios')}</NavLink>
          <NavLink to="/admin/catalogo" className={({ isActive }) => isActive ? 'active' : ''}>{t('catalog')}</NavLink>
          <NavLink to="/admin/documentos" className={({ isActive }) => isActive ? 'active' : ''}>{t('documentos')}</NavLink>
          <NavLink to="/admin/configuracion" className={({ isActive }) => isActive ? 'active' : ''}>{t('settings')}</NavLink>
          <NavLink to="/admin/notificaciones" className={({ isActive }) => isActive ? 'active' : ''}>{t('notifications')}</NavLink>
          <NavLink to="/admin/perfil" className={({ isActive }) => isActive ? 'active' : ''}>{t('profile')}</NavLink>
        </nav>
        <div className="user-box">
          <strong>{user?.name}</strong>
          <span style={{ color: '#b54708', fontSize: 12, fontWeight: 600 }}>{user?.role}</span>
        </div>
      </aside>
      <section className="content-shell">
        <header className="topbar">
          <h1>{scrolled ? title : t('appName')}</h1>
          <div className="topbar-actions">
            <NotificationsWidget portalRoot="admin" />
            <LanguageToggle />
            <button onClick={logout}>{t('logout')}</button>
          </div>
        </header>
        <section className="content-area">{children}</section>
      </section>
    </main>
  );
}
