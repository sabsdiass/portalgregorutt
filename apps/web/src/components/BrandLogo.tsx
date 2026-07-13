const LOGO_SRC = '/images/logo/logo-gregorutt.png';

interface BrandLogoProps {
  variant?: 'sidebar' | 'login';
}

export function BrandLogo({ variant = 'sidebar' }: BrandLogoProps) {
  return (
    <img
      src={LOGO_SRC}
      className={`brand-logo ${variant === 'login' ? 'brand-logo-login' : 'brand-logo-sidebar'}`}
      alt="Gregorutt"
    />
  );
}
