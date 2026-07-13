import { CurrencySettings, Product } from '../api/client';

export type CatalogLanguage = 'pt' | 'es';

export const CATEGORY_IMAGES: Record<string, string> = {
  'Clorados':                  '/images/categories/clorados.jpg',
  'Amaciante Sanapy':          '/images/categories/amaciante.jpg',
  'Detergente Sanapy':         '/images/categories/detergente.jpg',
  'Lava Roupas Sanapy':        '/images/categories/lava-roupas.jpg',
  'Limpadores SANAPY':         '/images/categories/limpadores.jpg',
  'Limpadores':                '/images/categories/limpadores-nh.jpg',
  'Limpador Perfumado/Álcool': '/images/categories/limpador-perfumado.jpg',
  'Sabonete Líquido Sanapy':   '/images/categories/sabonete.jpg',
  'Cera Líquida Sanapy':       '/images/categories/cera-liquida.jpg',
  'Desinfetante Sanapy':       '/images/categories/desinfetante.jpg',
  'Outros':                    '/images/categories/limpeza-geral.png',
  'Linha Automotiva Sanapy':   '/images/categories/automotiva.png',
  'Linha Santop':              '/images/categories/limpadores.jpg',
};

export function getCategoryImage(category: string): string | null {
  return CATEGORY_IMAGES[category] ?? null;
}

const DEFAULT_BRL_TO_EUR_RATE = 0.16;

const CATEGORY_LABELS: Record<CatalogLanguage, Record<string, string>> = {
  pt: {
    Clorados: 'Clorados',
    'Amaciante Sanapy': 'Amaciante Sanapy',
    'Detergente Sanapy': 'Detergente Sanapy',
    'Lava Roupas Sanapy': 'Lava Roupas Sanapy',
    'Limpadores SANAPY': 'Limpadores Sanapy',
    Limpadores: 'Limpadores',
    'Limpador Perfumado/Álcool': 'Limpador Perfumado/Álcool',
    'Sabonete Líquido Sanapy': 'Sabonete Líquido Sanapy',
    'Cera Líquida Sanapy': 'Cera Líquida Sanapy',
    'Desinfetante Sanapy': 'Desinfetante Sanapy',
    Outros: 'Outros',
    'Linha Automotiva Sanapy': 'Linha Automotiva Sanapy',
    'Linha Santop': 'Linha Santop',
  },
  es: {
    Clorados: 'Clorados',
    'Amaciante Sanapy': 'Suavizante Sanapy',
    'Detergente Sanapy': 'Detergente Sanapy',
    'Lava Roupas Sanapy': 'Detergente para ropa Sanapy',
    'Limpadores SANAPY': 'Limpiadores Sanapy',
    Limpadores: 'Limpiadores',
    'Limpador Perfumado/Álcool': 'Limpiador perfumado/alcohol',
    'Sabonete Líquido Sanapy': 'Jabón líquido Sanapy',
    'Cera Líquida Sanapy': 'Cera líquida Sanapy',
    'Desinfetante Sanapy': 'Desinfectante Sanapy',
    Outros: 'Otros',
    'Linha Automotiva Sanapy': 'Línea automotriz Sanapy',
    'Linha Santop': 'Línea Santop',
  },
};

const PRODUCT_NAME_LABELS: Record<CatalogLanguage, Record<string, string>> = {
  pt: {
    '7898905182623': 'Sabão Amoniacal (ajax)',
    '7898905182791': 'Living Pérola (Dove)',
    '7898905182203': 'Eucalipto (Verde)',
    '7898905182050': 'Eucalipto SANTOP (Verde)',
  },
  es: {
    '7898905182159': 'Lejía',
    '7898905182784': 'Cloraclor (cloro) 5%',
    '7898905182548': 'Cloraclor (cloro) 10%',
    '7898905182524': 'Suavizante Baby (Blanco)',
    '7898905182555': 'Suavizante Plus (Azul)',
    '7898905182432': 'Suavizante Tell (Azul)',
    '7898905182456': 'Detergente neutro',
    '7898905182579': 'Detergente limón',
    '7898905182586': 'Detergente manzana',
    '7898905182593': 'Detergente coco',
    '7898905182623': 'Jabón amoniacal (ajax)',
    '7898905182616': 'Detergente para ropa coco',
    '7898905182449': 'Jabón líquido Dimonex',
    '7898905182609': 'Detergente para ropa Omex',
    '7898905182470': 'Limpiador multiuso Clean Especial',
    '7898905182678': 'Limpiador multiuso Clean Tradicional',
    '7898905182807': 'Limpiador amoniacal perfumado (ajax)',
    '7898905182173': 'Limpia aluminio - LUMINIL',
    '7898905182166': 'Limpia piedra',
    '7898905182647': 'Limpiador perfumado Búzios',
    '7898905182739': 'Limpiador perfumado Fantasia',
    '7898905182654': 'Limpiador perfumado lavanda',
    '7898905182708': 'Jabón líquido Intense (hierba dulce)',
    '7898905182791': 'Jabón líquido Living Perla (Dove)',
    '7898905182234': 'Jabón líquido neutro',
    '7898905182395': 'Jabón líquido frutos rojos',
    '7898905182463': 'Cera líquida incolora',
    '7898905182357': 'Desinfectante algas marinas',
    '7898905182388': 'Desinfectante Cálice/Kaiak (verde)',
    '7898905182401': 'Desinfectante dama de noche (amarillo)',
    '7898905182180': 'Desinfectante Dovini (Dove)',
    '7898905182203': 'Desinfectante eucalipto (verde)',
    '7898905182227': 'Desinfectante floral (morado)',
    '7898905182098': 'Desinfectante lavanda (concentrado 5x250)',
    '7898905182272': 'Desinfectante lavanda (azul)',
    '7898905182289': 'Desinfectante Palmas/Palmolive (blanco-rosa)',
    '7898905182326': 'Desinfectante talco (azul/blanco)',
    '7898905182777': 'Blanqueador perfumado',
    '7898905182418': 'Cresap (creolina)',
    '7898905182500': 'Detergente automotriz',
    '7898905182630': 'Limpia baúl',
    '7898905182487': 'Limpia neumáticos',
    '7898905182494': 'Limpiacristales',
    '7898905182753': 'Desengrasante Sany-Pan',
    '7898905182128': 'Detergente neutro Santop',
    '7898905182111': 'Limpia aluminio - SANTOP',
    '7898905182104': 'Limpia piedra SANTOP',
    '7898905182050': 'Desinfectante eucalipto SANTOP (verde)',
    '7898905182531': 'Desinfectante floral SANTOP (morado)',
    '7898905182081': 'Desinfectante lavanda SANTOP (azul)',
    '7898905182142': 'Limpiador clorado Santop',
  },
};


const PACKAGING_LABELS: Record<CatalogLanguage, Record<string, string>> = {
  pt: {
    'GL BRANCO 5L': 'Galão branco 5 L',
    'GL BR 5L': 'Galão branco 5 L',
    'GL VD 5L': 'Galão verde 5 L',
  },
  es: {
    'GL BRANCO 5L': 'Galón blanco 5 L',
    'GL BR 5L': 'Galón blanco 5 L',
    'GL VD 5L': 'Galón verde 5 L',
  },
};

export function getCatalogLanguage(language: string): CatalogLanguage {
  return language.startsWith('es') ? 'es' : 'pt';
}

export function getProductName(product: Product, language: CatalogLanguage) {
  return PRODUCT_NAME_LABELS[language][product.gtin] ?? product.name;
}

export function getCategoryLabel(category: string, language: CatalogLanguage) {
  return CATEGORY_LABELS[language][category] ?? category;
}

export function getPackagingLabel(packaging: string, language: CatalogLanguage) {
  return PACKAGING_LABELS[language][packaging] ?? packaging;
}

export function getProductDescription(product: Product, language: CatalogLanguage, fallback: string) {
  const desc = language === 'es' ? product.descriptionEs : product.descriptionPt;
  if (!desc) return fallback;
  return desc;
}

export function getProductSearchText(product: Product, language: CatalogLanguage) {
  const desc = language === 'es' ? product.descriptionEs : product.descriptionPt;
  return [
    getProductName(product, language),
    getCategoryLabel(product.category, language),
    product.name,
    product.category,
    product.gtin,
    product.ncm,
    desc,
  ].filter(Boolean).join(' ').toLowerCase();
}

export function formatCatalogPrice(value: number | null, language: CatalogLanguage, settings?: CurrencySettings | null) {
  if (value === null) return '—';
  if (language === 'pt') {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  }
  // ES: convierte BRL → EUR con la tasa almacenada (última actualización)
  const rate = settings?.brlToEurRate ?? DEFAULT_BRL_TO_EUR_RATE;
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(value * rate);
}
