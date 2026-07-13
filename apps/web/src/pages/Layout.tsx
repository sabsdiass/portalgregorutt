import { ReactNode, useEffect, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useCart } from '../contexts/CartContext';
import { BrandLogo } from '../components/BrandLogo';
import { LanguageToggle } from '../components/LanguageToggle';
import { NotificationsWidget } from '../components/NotificationsWidget';
import { useTranslation } from 'react-i18next';

interface LayoutProps {
  title: string;
  children: ReactNode;
}

export function Layout({ title, children }: LayoutProps) {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const { t } = useTranslation();
  const isClient = user?.role === 'CLIENTE';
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
          <NavLink to="/portal" end className={({ isActive }) => isActive ? 'active' : ''}>{t('painel')}</NavLink>
          <NavLink to="/portal/pedidos" className={({ isActive }) => isActive ? 'active' : ''}>{t('pedidos')}</NavLink>
          <NavLink to="/portal/fds" className={({ isActive }) => isActive ? 'active' : ''}>{t('fds')}</NavLink>
          <NavLink to="/portal/boletim" className={({ isActive }) => isActive ? 'active' : ''}>{t('boletim')}</NavLink>
          <NavLink to="/portal/catalogo" className={({ isActive }) => isActive ? 'active' : ''}>{t('catalog')}</NavLink>
          <NavLink to="/portal/notificaciones" className={({ isActive }) => isActive ? 'active' : ''}>{t('notifications')}</NavLink>
          <NavLink to="/portal/perfil" className={({ isActive }) => isActive ? 'active' : ''}>{t('profile')}</NavLink>
        </nav>
        <div className="user-box">
          <strong>{user?.name}</strong>
          <span>{user?.email}</span>
        </div>
      </aside>
      <section className="content-shell">
        <header className="topbar">
          <h1>{scrolled ? title : t('appName')}</h1>
          <div className="topbar-actions">
            <NotificationsWidget portalRoot="portal" />
            {isClient && (
              <Link to="/portal/carrinho" className="notif-bell" aria-label={t('cart')} style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                <ShoppingCart size={20} />
                {itemCount > 0 && <span className="notif-bell-badge">{itemCount > 9 ? '9+' : itemCount}</span>}
              </Link>
            )}
            <LanguageToggle />
            <button onClick={logout}>{t('logout')}</button>
          </div>
        </header>
        <section className="content-area">{children}</section>
      </section>
    </main>
  );
}
