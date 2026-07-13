// PUBLIC PORTFOLIO SEED
// All prices, order totals, GTINs, regulatory identifiers, tax IDs, addresses
// and phone numbers in this file are fictional demonstration data.
// Demo login emails are intentionally preserved for the academic showcase.

const { PrismaClient } = require('@prisma/client');
const { mkdirSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { scryptSync } = require('node:crypto');

const prisma = new PrismaClient();
const demoPassword = 'demo1234';

function hashPassword(password, salt) {
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}

function decimal(value) {
  return parseFloat(value.toFixed(2));
}

const catalogProducts = [
  { category: 'Clorados', name: 'Água Sanitária', ncm: '0000.00.01', cest: '00.001.00', ivaSt: '8,00%', packaging: 'GL BRANCO 5L', price: 9.91, priceWithTax: 10.70, shelfLife: '6 meses', registrationNumber: 'DEMO-REG-001', gtin: '9999999999001', gpc: '00000001' },
  { category: 'Clorados', name: 'Cloraclor (cloro) 5%', ncm: '0000.00.02', cest: '00.002.00', ivaSt: '8,00%', packaging: 'GL BRANCO 5L', price: 10.70, priceWithTax: 11.56, shelfLife: '6 meses', registrationNumber: 'DEMO-REG-002', gtin: '9999999999002', gpc: '00000002' },
  { category: 'Clorados', name: 'Cloraclor (cloro) 10%', ncm: '0000.00.03', cest: '00.003.00', ivaSt: '8,00%', packaging: 'GL BRANCO 5L', price: 11.60, priceWithTax: 12.53, shelfLife: '6 meses', registrationNumber: 'DEMO-REG-003', gtin: '9999999999003', gpc: '00000003' },
  { category: 'Amaciante Sanapy', name: 'Baby (Branco)', ncm: '0000.00.04', cest: '00.004.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 12.40, priceWithTax: 13.39, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-004', gtin: '9999999999004', gpc: '00000004' },
  { category: 'Amaciante Sanapy', name: 'Plus (Azul)', ncm: '0000.00.05', cest: '00.005.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 13.30, priceWithTax: 14.36, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-005', gtin: '9999999999005', gpc: '00000005' },
  { category: 'Amaciante Sanapy', name: 'Tell (Azul)', ncm: '0000.00.06', cest: '00.006.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 14.10, priceWithTax: 15.23, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-006', gtin: '9999999999006', gpc: '00000006' },
  { category: 'Detergente Sanapy', name: 'Neutro', ncm: '0000.00.07', cest: '00.007.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 15.20, priceWithTax: 16.42, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-007', gtin: '9999999999007', gpc: '00000007' },
  { category: 'Detergente Sanapy', name: 'Limão', ncm: '0000.00.08', cest: '00.008.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 16.00, priceWithTax: 17.28, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-008', gtin: '9999999999008', gpc: '00000008' },
  { category: 'Detergente Sanapy', name: 'Maçã', ncm: '0000.00.09', cest: '00.009.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 17.10, priceWithTax: 18.47, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-009', gtin: '9999999999009', gpc: '00000009' },
  { category: 'Detergente Sanapy', name: 'Coco', ncm: '0000.00.10', cest: '00.010.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 18.30, priceWithTax: 19.76, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-010', gtin: '9999999999010', gpc: '00000010' },
  { category: 'Lava Roupas Sanapy', name: 'Sabao Amoniacal (ajax)', ncm: '0000.00.11', cest: '00.011.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 10.35, priceWithTax: 11.18, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-011', gtin: '9999999999011', gpc: '00000011' },
  { category: 'Lava Roupas Sanapy', name: 'Lava Roupas Coco', ncm: '0000.00.12', cest: '00.012.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 11.15, priceWithTax: 12.04, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-012', gtin: '9999999999012', gpc: '00000012' },
  { category: 'Lava Roupas Sanapy', name: 'Sabão Líquido Dimonex', ncm: '0000.00.13', cest: '00.013.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 12.05, priceWithTax: 13.01, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-013', gtin: '9999999999013', gpc: '00000013' },
  { category: 'Lava Roupas Sanapy', name: 'Lava Roupas Omex', ncm: '0000.00.14', cest: '00.014.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 12.85, priceWithTax: 13.88, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-014', gtin: '9999999999014', gpc: '00000014' },
  { category: 'Lava Roupas Sanapy', name: 'Multiuso Clean Especial', ncm: '0000.00.15', cest: '00.015.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 13.75, priceWithTax: 14.85, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-015', gtin: '9999999999015', gpc: '00000015' },
  { category: 'Limpadores SANAPY', name: 'Multi-Uso Clean Tradicional', ncm: '0000.00.16', cest: '00.016.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 14.55, priceWithTax: 15.71, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-016', gtin: '9999999999016', gpc: '00000016' },
  { category: 'Limpadores SANAPY', name: 'Amoniacal Perfumado (ajax)', ncm: '0000.00.17', cest: '00.017.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 15.65, priceWithTax: 16.90, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-017', gtin: '9999999999017', gpc: '00000017' },
  { category: 'Limpadores', name: 'Limpa Alumínio - LUMINIL', ncm: '0000.00.18', cest: '00.018.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 16.45, priceWithTax: 17.77, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-018', gtin: '9999999999018', gpc: '00000018' },
  { category: 'Limpadores', name: 'Limpa Pedra', ncm: '0000.00.19', cest: '00.019.00', ivaSt: 'DEMO', packaging: 'GL BR 5L', price: 17.55, priceWithTax: null, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-019', gtin: '9999999999019', gpc: '00000019' },
  { category: 'Limpador Perfumado/Álcool', name: 'Búzios', ncm: '0000.00.20', cest: '00.020.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 18.75, priceWithTax: 20.25, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-020', gtin: '9999999999020', gpc: '00000020' },
  { category: 'Limpador Perfumado/Álcool', name: 'Fantasia', ncm: '0000.00.21', cest: '00.021.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 10.80, priceWithTax: 11.66, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-021', gtin: '9999999999021', gpc: '00000021' },
  { category: 'Limpador Perfumado/Álcool', name: 'Lavanda', ncm: '0000.00.22', cest: '00.022.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 11.60, priceWithTax: 12.53, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-022', gtin: '9999999999022', gpc: '00000022' },
  { category: 'Sabonete Líquido Sanapy', name: 'Intense (Erva Doce)', ncm: '0000.00.23', cest: '00.023.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 12.50, priceWithTax: 13.50, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-023', gtin: '9999999999023', gpc: '00000023' },
  { category: 'Sabonete Líquido Sanapy', name: 'Living Perola (Dove)', ncm: '0000.00.24', cest: '00.024.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 13.30, priceWithTax: 14.36, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-024', gtin: '9999999999024', gpc: '00000024' },
  { category: 'Sabonete Líquido Sanapy', name: 'Neutro', ncm: '0000.00.25', cest: '00.025.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 14.20, priceWithTax: 15.34, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-025', gtin: '9999999999025', gpc: '00000025' },
  { category: 'Sabonete Líquido Sanapy', name: 'Frutas Vermelhas', ncm: '0000.00.26', cest: '00.026.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 15.01, priceWithTax: 16.21, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-026', gtin: '9999999999026', gpc: '00000026' },
  { category: 'Cera Líquida Sanapy', name: 'Incolor', ncm: '0000.00.27', cest: '00.027.00', ivaSt: null, packaging: 'GL BR 5L', price: 16.10, priceWithTax: null, shelfLife: '24 meses', registrationNumber: null, gtin: '9999999999027', gpc: '00000027' },
  { category: 'Desinfetante Sanapy', name: 'Algas Marinhas', ncm: '0000.00.28', cest: '00.028.00', ivaSt: null, packaging: 'GL BR 5L', price: 16.90, priceWithTax: null, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-028', gtin: '9999999999028', gpc: '00000028' },
  { category: 'Desinfetante Sanapy', name: 'Cálice/Kaiak (Verde)', ncm: '0000.00.29', cest: '00.029.00', ivaSt: null, packaging: 'GL BR 5L', price: 18.00, priceWithTax: null, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-029', gtin: '9999999999029', gpc: '00000029' },
  { category: 'Desinfetante Sanapy', name: 'Dama da Noite (Amarelo)', ncm: '0000.00.30', cest: '00.030.00', ivaSt: null, packaging: 'GL BR 5L', price: 19.20, priceWithTax: null, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-030', gtin: '9999999999030', gpc: '00000030' },
  { category: 'Desinfetante Sanapy', name: 'Dovini (Dove)', ncm: '0000.00.31', cest: '00.031.00', ivaSt: null, packaging: 'GL BR 5L', price: 11.25, priceWithTax: null, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-031', gtin: '9999999999031', gpc: '00000031' },
  { category: 'Desinfetante Sanapy', name: 'Eucalípto (Verde)', ncm: '0000.00.32', cest: '00.032.00', ivaSt: null, packaging: 'GL BR 5L', price: 12.05, priceWithTax: null, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-032', gtin: '9999999999032', gpc: '00000032' },
  { category: 'Desinfetante Sanapy', name: 'Floral (Roxo)', ncm: '0000.00.33', cest: '00.033.00', ivaSt: null, packaging: 'GL BR 5L', price: 12.96, priceWithTax: null, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-033', gtin: '9999999999033', gpc: '00000033' },
  { category: 'Desinfetante Sanapy', name: 'Lavanda (concentrado 5X250)', ncm: '0000.00.34', cest: '00.034.00', ivaSt: null, packaging: 'GL BR 5L', price: 13.75, priceWithTax: null, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-034', gtin: '9999999999034', gpc: '00000034' },
  { category: 'Desinfetante Sanapy', name: 'Lavanda (Azul)', ncm: '0000.00.35', cest: '00.035.00', ivaSt: null, packaging: 'GL BR 5L', price: 14.65, priceWithTax: null, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-035', gtin: '9999999999035', gpc: '00000035' },
  { category: 'Desinfetante Sanapy', name: 'Palmas/Palmolive (BR - ROSA)', ncm: '0000.00.36', cest: '00.036.00', ivaSt: null, packaging: 'GL BR 5L', price: 15.45, priceWithTax: null, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-036', gtin: '9999999999036', gpc: '00000036' },
  { category: 'Desinfetante Sanapy', name: 'Talco (Azul/Branco)', ncm: '0000.00.37', cest: '00.037.00', ivaSt: null, packaging: 'GL BR 5L', price: 16.55, priceWithTax: null, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-037', gtin: '9999999999037', gpc: '00000037' },
  { category: 'Outros', name: 'Alvejante Perfumado', ncm: '0000.00.38', cest: '00.038.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 17.35, priceWithTax: 18.74, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-038', gtin: '9999999999038', gpc: '00000038' },
  { category: 'Outros', name: 'Cresap (creolina)', ncm: '0000.00.39', cest: '00.039.00', ivaSt: null, packaging: 'GL BR 5L', price: 18.45, priceWithTax: null, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-039', gtin: '9999999999039', gpc: '00000039' },
  { category: 'Linha Automotiva Sanapy', name: 'Detergente Automotivo', ncm: '0000.00.40', cest: '00.040.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 19.65, priceWithTax: 21.22, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-040', gtin: '9999999999040', gpc: '00000040' },
  { category: 'Linha Automotiva Sanapy', name: 'Limpa Baú', ncm: '0000.00.41', cest: '00.041.00', ivaSt: null, packaging: 'GL BR 5L', price: 11.71, priceWithTax: null, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-041', gtin: '9999999999041', gpc: '00000041' },
  { category: 'Linha Automotiva Sanapy', name: 'Limpa Pneu', ncm: '0000.00.42', cest: '00.042.00', ivaSt: null, packaging: 'GL BR 5L', price: 12.50, priceWithTax: null, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-042', gtin: '9999999999042', gpc: '00000042' },
  { category: 'Linha Automotiva Sanapy', name: 'Limpa Vidro', ncm: '0000.00.43', cest: '00.043.00', ivaSt: '8,00%', packaging: 'GL BR 5L', price: 13.40, priceWithTax: 14.47, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-043', gtin: '9999999999043', gpc: '00000043' },
  { category: 'Linha Automotiva Sanapy', name: 'Desengraxante Sany-Pan', ncm: '0000.00.44', cest: '00.044.00', ivaSt: null, packaging: 'GL BR 5L', price: 14.20, priceWithTax: null, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-044', gtin: '9999999999044', gpc: '00000044' },
  { category: 'Linha Santop', name: 'Detergente Neutro', ncm: '0000.00.45', cest: '00.045.00', ivaSt: '8,00%', packaging: 'GL VD 5L', price: 15.10, priceWithTax: 16.31, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-045', gtin: '9999999999045', gpc: '00000045' },
  { category: 'Linha Santop', name: 'Limpa Alumínio - SANTOP', ncm: '0000.00.46', cest: '00.046.00', ivaSt: '8,00%', packaging: 'GL VD 5L', price: 15.90, priceWithTax: 17.17, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-046', gtin: '9999999999046', gpc: '00000046' },
  { category: 'Linha Santop', name: 'Limpa Pedra SANTOP', ncm: '0000.00.47', cest: '00.047.00', ivaSt: 'DEMO', packaging: 'GL VD 5L', price: 17.00, priceWithTax: null, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-047', gtin: '9999999999047', gpc: '00000047' },
  { category: 'Linha Santop', name: 'Eucalípto SANTOP (Verde)', ncm: '0000.00.48', cest: '00.048.00', ivaSt: null, packaging: 'GL VD 5L', price: 17.80, priceWithTax: null, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-048', gtin: '9999999999048', gpc: '00000048' },
  { category: 'Linha Santop', name: 'Floral SANTOP (Roxo)', ncm: '0000.00.49', cest: '00.049.00', ivaSt: null, packaging: 'GL VD 5L', price: 18.90, priceWithTax: null, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-049', gtin: '9999999999049', gpc: '00000049' },
  { category: 'Linha Santop', name: 'Lavanda SANTOP (Azul)', ncm: '0000.00.50', cest: '00.050.00', ivaSt: null, packaging: 'GL VD 5L', price: 20.10, priceWithTax: null, shelfLife: '24 meses', registrationNumber: 'DEMO-REG-050', gtin: '9999999999050', gpc: '00000050' },
  { category: 'Linha Santop', name: 'Limpador Clorado Santop', ncm: '0000.00.51', cest: '00.051.00', ivaSt: '8,00%', packaging: 'GL VD 5L', price: 12.15, priceWithTax: 13.12, shelfLife: '6 meses', registrationNumber: 'DEMO-REG-051', gtin: '9999999999051', gpc: '00000051' },
];

const PRODUCT_IMAGES = {
  // Clorados
  '9999999999001': '/images/products/agua-sanitaria.png',
  '9999999999002': '/images/products/cloraclor.png',
  '9999999999003': '/images/products/cloraclor-up.png',
  // Amaciante Sanapy
  '9999999999004': '/images/products/amaciante-baby.png',
  '9999999999005': '/images/products/amaciante-plus.png',
  '9999999999006': '/images/products/amaciante-tell.png',
  // Detergente Sanapy
  '9999999999007': '/images/products/detergente-neutro.png',
  '9999999999008': '/images/products/detergente-limao.png',
  '9999999999009': '/images/products/detergente-maca.png',
  '9999999999010': '/images/products/detergente-coco.png',
  // Lava Roupas Sanapy
  '9999999999011': '/images/products/sabao-liquido-amoniacal.png',
  '9999999999012': '/images/products/lava-roupas-coco.png',
  '9999999999013': '/images/products/lava-roupas-dimonex.png',
  '9999999999014': '/images/products/lava-roupas-omex.png',
  '9999999999015': '/images/products/multiuso-clean-especial.png',
  // Limpadores SANAPY
  '9999999999016': '/images/products/multiuso-clean-tradicional.png',
  '9999999999017': '/images/products/limpador-perf.png',
  // Limpadores
  '9999999999018': '/images/products/luminil.png',
  '9999999999019': '/images/products/limpa-pedras.png',
  // Limpador Perfumado/Álcool
  '9999999999020': '/images/products/limpador-perf-buzios.png',
  '9999999999021': '/images/products/limpador-perf-fantasia.png',
  '9999999999022': '/images/products/limpador-perf-lavanda.png',
  // Desinfetante Sanapy
  '9999999999028': '/images/products/desinfetante-algas-marinhas.png',
  '9999999999029': '/images/products/desinfetante-calice.png',
  '9999999999030': '/images/products/desinfetante-dama-da-noite.png',
  '9999999999031': '/images/products/desinfetante-dovini.png',
  '9999999999032': '/images/products/desinfetante-eucalipto.png',
  '9999999999033': '/images/products/desinfetante-floral.png',
  '9999999999035': '/images/products/desinfetante-lavanda.png',
  '9999999999036': '/images/products/desinfetante-palmas.png',
  '9999999999037': '/images/products/desinfetante-talco.png',
  // Outros
  '9999999999038': '/images/products/alvejante-perf.png',
  '9999999999039': '/images/products/desinfetante-cresap.png',
  // Sabonete Líquido Sanapy
  '9999999999023': '/images/products/sabonete-liq-erva-doce.png',
  '9999999999024': '/images/products/sabonete-liq-dovini.png',
  '9999999999026': '/images/products/sabonete-liq-frutas-vermelhas.png',
  // Linha Automotiva Sanapy
  '9999999999040': '/images/products/detergente-automotivo.png',
  '9999999999041': '/images/products/limpa-bau.png',
  '9999999999042': '/images/products/limpa-pneus.png',
  '9999999999044': '/images/products/desengraxante.png',
  // Linha Santop
  '9999999999045': '/images/products/santop-detergente-neutro.png',
  '9999999999046': '/images/products/santop-limpa-aluminio.png',
  '9999999999047': '/images/products/santop-limpa-pedras.png',
  '9999999999048': '/images/products/santop-desinfetante-eucalipto.png',
  '9999999999049': '/images/products/desinfetante-floral.png',
  '9999999999050': '/images/products/desinfetante-lavanda.png',
  '9999999999051': '/images/products/limpador-clorado.png',
};

const PRODUCT_DESCRIPTIONS = {
  '9999999999001': { pt: 'Produto de higiene e limpeza à base de hipoclorito de sódio. Indicado para desinfecção de superfícies, eliminação de bactérias e clareamento de roupas brancas. Fórmula eficaz para uso doméstico e industrial.', es: 'Producto de higiene y limpieza a base de hipoclorito de sodio. Indicado para la desinfección de superficies, eliminación de bacterias y blanqueamiento de ropa blanca. Fórmula eficaz para uso doméstico e industrial.' },
  '9999999999002': { pt: 'Desinfetante clorado com 5% de cloro ativo. Elimina vírus, fungos e bactérias em superfícies domésticas e hospitalares. Dilua conforme recomendação antes do uso.', es: 'Desinfectante clorado con 5% de cloro activo. Elimina virus, hongos y bacterias en superficies domésticas y hospitalarias. Diluir según recomendación antes del uso.' },
  '9999999999003': { pt: 'Solução clorada concentrada com 10% de cloro ativo. Ideal para desinfecção profissional em ambientes hospitalares, industriais e de alto risco. Alta eficácia contra microrganismos resistentes.', es: 'Solución clorada concentrada con 10% de cloro activo. Ideal para desinfección profesional en ambientes hospitalarios, industriales y de alto riesgo. Alta eficacia contra microorganismos resistentes.' },
  '9999999999004': { pt: 'Amaciante de roupas com fragrância delicada, formulado para tecidos de bebê e peles sensíveis. Deixa as roupas macias, perfumadas e com proteção antiestática. Embalagem de 5 litros.', es: 'Suavizante de ropa con fragancia delicada, formulado para telas de bebé y pieles sensibles. Deja la ropa suave, perfumada y con protección antiestática. Envase de 5 litros.' },
  '9999999999005': { pt: 'Amaciante concentrado com fragrância refrescante azul. Proporciona maciez duradoura e perfume intenso nas roupas. Fórmula avançada para uso em máquina e lavagem à mão.', es: 'Suavizante concentrado con fragancia refrescante azul. Proporciona suavidad duradera y perfume intenso en la ropa. Fórmula avanzada para lavadora y lavado a mano.' },
  '9999999999006': { pt: 'Amaciante com fragrância cítrica fresca da linha Tell. Reduz o esforço de passar roupa e proporciona maciez incomparável em todos os tecidos do dia a dia.', es: 'Suavizante con fragancia cítrica fresca de la línea Tell. Reduce el esfuerzo al planchar y proporciona suavidad incomparable en todos los tejidos del día a día.' },
  '9999999999007': { pt: 'Detergente líquido neutro de alta concentração para lavagem de louças e utensílios. Fórmula suave que não resseca as mãos, com grande poder desengordurante. Biodegradável.', es: 'Detergente líquido neutro de alta concentración para lavado de vajilla y utensilios. Fórmula suave que no reseca las manos, con gran poder desengrasante. Biodegradable.' },
  '9999999999008': { pt: 'Detergente concentrado com refrescante fragrância cítrica de limão. Elimina gordura com eficiência e deixa louças e superfícies brilhantes com aroma fresco e agradável.', es: 'Detergente concentrado con refrescante fragancia cítrica de limón. Elimina la grasa con eficiencia y deja vajilla y superficies brillantes con aroma fresco y agradable.' },
  '9999999999009': { pt: 'Detergente suave com aroma de maçã verde. Dissolve gorduras com facilidade e cuida das mãos durante a lavagem. Fórmula concentrada e econômica para o dia a dia.', es: 'Detergente suave con aroma de manzana verde. Disuelve grasas con facilidad y cuida las manos durante el lavado. Fórmula concentrada y económica para el día a día.' },
  '9999999999010': { pt: 'Detergente líquido com fragrância tropical de coco. Alta concentração para excelente limpeza de louças e superfícies, com espuma abundante e perfume duradouro.', es: 'Detergente líquido con fragancia tropical de coco. Alta concentración para una excelente limpieza de vajilla y superficies, con abundante espuma y perfume duradero.' },
  '9999999999011': { pt: 'Sabão líquido amoniacal para roupas com alto poder de limpeza. Remove manchas difíceis, gordura e impurezas de tecidos variados. Indicado para lavagem manual e em máquina.', es: 'Jabón líquido amoniacal para ropa con alto poder de limpieza. Elimina manchas difíciles, grasa e impurezas de distintos tejidos. Indicado para lavado manual y en lavadora.' },
  '9999999999012': { pt: 'Lava-roupas líquido com extrato de coco para remover sujidades com suavidade. Protege as fibras e garante ótima performance mesmo em água fria.', es: 'Detergente líquido para ropa con extracto de coco para eliminar suciedad con suavidad. Protege las fibras y garantiza óptimo rendimiento incluso en agua fría.' },
  '9999999999013': { pt: 'Sabão líquido neutro de alta performance Dimonex. Agentes ativos penetram nas fibras para remover manchas e impurezas com eficiência e suavidade nos tecidos.', es: 'Jabón líquido neutro de alto rendimiento Dimonex. Agentes activos penetran en las fibras para eliminar manchas e impurezas con eficiencia y suavidad en los tejidos.' },
  '9999999999014': { pt: 'Lava-roupas concentrado Omex para remoção profunda de manchas. Indicado para uso doméstico e profissional, garante roupas limpas e com excelente perfume após cada lavagem.', es: 'Detergente concentrado Omex para eliminación profunda de manchas. Indicado para uso doméstico y profesional, garantiza ropa limpia y con excelente perfume tras cada lavado.' },
  '9999999999015': { pt: 'Limpador multiuso de alta concentração para cozinhas, banheiros e superfícies diversas. Fórmula especial com agentes desengordurantes e propriedades higienizantes avançadas.', es: 'Limpiador multiusos de alta concentración para cocinas, baños y diversas superficies. Fórmula especial con agentes desengrasantes y propiedades higienizantes avanzadas.' },
  '9999999999016': { pt: 'Limpador multiuso para superfícies domésticas. Fórmula tradicional que remove sujidades com facilidade, deixando os ambientes limpos e com aroma fresco e agradável.', es: 'Limpiador multiusos para superficies domésticas. Fórmula tradicional que elimina la suciedad con facilidad, dejando los ambientes limpios y con aroma fresco y agradable.' },
  '9999999999017': { pt: 'Limpador amoniacal perfumado de uso profissional para pisos e superfícies difíceis. Alta concentração de ativos com fragância agradável e duradoura para ambientes exigentes.', es: 'Limpiador amoniacal perfumado de uso profesional para suelos y superficies difíciles. Alta concentración de activos con fragancia agradable y duradera para ambientes exigentes.' },
  '9999999999018': { pt: 'Limpador LUMINIL especial para alumínio, inox e metais. Recupera o brilho de panelas, pias e revestimentos metálicos sem riscar. Ação rápida e eficiente sem necessidade de enxágue.', es: 'Limpiador LUMINIL especial para aluminio, acero inoxidable y metales. Recupera el brillo de ollas, fregaderos y revestimientos metálicos sin rayar. Acción rápida y eficiente sin necesidad de aclarado.' },
  '9999999999019': { pt: 'Produto específico para limpeza de pedras naturais como granito, mármore e calcário. Remove manchas e eflorescências sem danificar superfícies porosas. Ideal para pisos e revestimentos.', es: 'Producto específico para la limpieza de piedras naturales como granito, mármol y caliza. Elimina manchas y eflorescencias sin dañar superficies porosas. Ideal para suelos y revestimientos.' },
  '9999999999020': { pt: 'Limpador perfumado com essência marinha de Búzios para pisos e superfícies. Combina limpeza eficaz com aroma fresco que evoca o frescor do mar. Ideal para ambientes internos.', es: 'Limpiador perfumado con esencia marina de Búzios para suelos y superficies. Combina limpieza eficaz con aroma fresco que evoca la frescura del mar. Ideal para interiores.' },
  '9999999999021': { pt: 'Limpador com fragrância floral intensa e envolvente Fantasia. Ideal para pisos, banheiros e ambientes que precisam de limpeza eficaz e aroma marcante no ar.', es: 'Limpiador con fragancia floral intensa y envolvente Fantasia. Ideal para suelos, baños y ambientes que necesitan limpieza eficaz y aroma intenso en el aire.' },
  '9999999999022': { pt: 'Limpador perfumado com essência de lavanda, reconhecida por propriedades relaxantes e antibacterianas. Limpeza eficiente com aroma terapêutico suave e duradouro.', es: 'Limpiador perfumado con esencia de lavanda, reconocida por sus propiedades relajantes y antibacterianas. Limpieza eficiente con aroma terapéutico suave y duradero.' },
  '9999999999023': { pt: 'Sabonete líquido Intense com fragrância de erva-doce para higiene das mãos. Fórmula suave hidratante que limpa em profundidade sem ressecar a pele. Dermatologicamente testado.', es: 'Jabón líquido Intense con fragancia de anís dulce para la higiene de manos. Fórmula hidratante suave que limpia en profundidad sin resecar la piel. Dermatológicamente testado.' },
  '9999999999024': { pt: 'Sabonete líquido premium com essência inspirada no perfume Dove, com notas de pérola e floral. Proporciona sensação de maciez e cuidado durante e após a lavagem das mãos.', es: 'Jabón líquido premium con esencia inspirada en el perfume Dove, con notas de perla y floral. Proporciona sensación de suavidad y cuidado durante y después del lavado de manos.' },
  '9999999999025': { pt: 'Sabonete líquido neutro sem fragrância, indicado para peles sensíveis e uso em ambientes de alimentação. Fórmula hipoalergênica que respeita o pH natural da pele.', es: 'Jabón líquido neutro sin fragancia, indicado para pieles sensibles y uso en ambientes de alimentación. Fórmula hipoalergénica que respeta el pH natural de la piel.' },
  '9999999999026': { pt: 'Sabonete líquido com delicada fragrância de frutas vermelhas. Limpa as mãos com suavidade, deixando a pele hidratada e perfumada com aroma vibrante e marcante.', es: 'Jabón líquido con delicada fragancia de frutos rojos. Limpia las manos con suavidad, dejando la piel hidratada y perfumada con aroma vibrante e intenso.' },
  '9999999999027': { pt: 'Cera líquida incolor de alta performance para pisos de madeira, vinílicos e laminados. Proporciona brilho duradouro e proteção contra arranhões. Formulação de longa duração.', es: 'Cera líquida incolora de alto rendimiento para suelos de madera, vinílicos y laminados. Proporciona brillo duradero y protección contra arañazos. Formulación de larga duración.' },
  '9999999999028': { pt: 'Desinfetante líquido com fragrância de algas marinhas. Elimina 99,9% das bactérias em superfícies domésticas e hospitalares com ativos desinfetantes de comprovada eficácia.', es: 'Desinfectante líquido con fragancia de algas marinas. Elimina el 99,9% de las bacterias en superficies domésticas y hospitalarias con activos desinfectantes de comprobada eficacia.' },
  '9999999999029': { pt: 'Desinfetante Cálice com aroma verde refrescante e marcante. Alta eficácia bactericida em pisos, banheiros e superfícies para uso doméstico e coletivo.', es: 'Desinfectante Cálice con aroma verde refrescante e intenso. Alta eficacia bactericida en suelos, baños y superficies para uso doméstico y colectivo.' },
  '9999999999030': { pt: 'Desinfetante com fragrância floral de dama da noite, aroma delicado e envolvente. Combina eficiência bactericida com perfumação intensa para ambientes agradáveis.', es: 'Desinfectante con fragancia floral de dama de noche, aroma delicado y envolvente. Combina eficiencia bactericida con perfumación intensa para ambientes agradables.' },
  '9999999999031': { pt: 'Desinfetante com aroma inspirado no clássico Dove, com notas frescas e florais. Ação bactericida de amplo espectro para uso em pisos, banheiros e superfícies de toda a casa.', es: 'Desinfectante con aroma inspirado en el clásico Dove, con notas frescas y florales. Acción bactericida de amplio espectro para suelos, baños y superficies de todo el hogar.' },
  '9999999999032': { pt: 'Desinfetante com essência de eucalipto de propriedades antissépticas naturais. Limpeza profunda com aroma fresco e revigorante indicado para todo tipo de superfície.', es: 'Desinfectante con esencia de eucalipto de propiedades antisépticas naturales. Limpieza profunda con aroma fresco y revitalizante indicado para todo tipo de superficie.' },
  '9999999999033': { pt: 'Desinfetante floral roxo de amplo espectro para pisos e banheiros. Ação prolongada com aroma floral intenso que perfuma e higieniza os ambientes simultaneamente.', es: 'Desinfectante floral morado de amplio espectro para suelos y baños. Acción prolongada con aroma floral intenso que perfuma e higieniza los ambientes simultáneamente.' },
  '9999999999034': { pt: 'Desinfetante de lavanda em formato concentrado 5x250ml para diluição. Maior rendimento por embalagem com a mesma eficácia bactericida. Ideal para uso profissional e industrial.', es: 'Desinfectante de lavanda en formato concentrado 5x250ml para dilución. Mayor rendimiento por envase con la misma eficacia bactericida. Ideal para uso profesional e industrial.' },
  '9999999999035': { pt: 'Desinfetante com suave fragrância de lavanda azul. Higieniza pisos e superfícies com eficiência, deixando aroma floral relaxante e duradouro nos ambientes.', es: 'Desinfectante con suave fragancia de lavanda azul. Higieniza suelos y superficies con eficiencia, dejando aroma floral relajante y duradero en los ambientes.' },
  '9999999999036': { pt: 'Desinfetante com aroma inspirado em Palmolive, notas de palmeira e flores. Embalagem branca e rosa com fórmula bactericida para o uso diário em toda a casa.', es: 'Desinfectante con aroma inspirado en Palmolive, notas de palmera y flores. Envase blanco y rosa con fórmula bactericida para el uso diario en todo el hogar.' },
  '9999999999037': { pt: 'Desinfetante com aroma de talco clássico, suave e fresco. Higieniza e desinfeta pisos e superfícies domésticas com eficácia comprovada e perfume discreto.', es: 'Desinfectante con aroma a talco clásico, suave y fresco. Higieniza y desinfecta suelos y superficies domésticas con eficacia comprobada y perfume discreto.' },
  '9999999999038': { pt: 'Alvejante perfumado com ação branqueadora e antibacteriana. Remove manchas amareladas e devolve o branco original às roupas com aroma fresco e agradável.', es: 'Blanqueador perfumado con acción blanqueadora y antibacteriana. Elimina manchas amarillentas y devuelve el blanco original a la ropa con aroma fresco y agradable.' },
  '9999999999039': { pt: 'Desinfetante à base de creolina para uso em áreas externas, canis e instalações agropecuárias. Alta eficiência contra bactérias, larvas e parasitas. Uso profissional e rural.', es: 'Desinfectante a base de creolina para uso en áreas exteriores, perreras e instalaciones agropecuarias. Alta eficiencia contra bacterias, larvas y parásitos. Uso profesional y rural.' },
  '9999999999040': { pt: 'Detergente concentrado para lavagem de veículos. Remove sujidade, insetos e resíduos sem agredir a pintura ou os plásticos. Alta espuma e excelente rendimento por litro.', es: 'Detergente concentrado para el lavado de vehículos. Elimina suciedad, insectos y residuos sin agredir la pintura ni los plásticos. Alta espuma y excelente rendimiento por litro.' },
  '9999999999041': { pt: 'Limpador especial para baús e caçambas de caminhões e veículos pesados. Remove resíduos orgânicos e inorgânicos difíceis. Fórmula resistente para logística e transporte.', es: 'Limpiador especial para baúles y cajones de camiones y vehículos pesados. Elimina residuos orgánicos e inorgánicos difíciles. Fórmula resistente para logística y transporte.' },
  '9999999999042': { pt: 'Produto para limpeza e renovação de pneus. Devolve aparência nova e elimina resíduos de asfalto impregnados, deixando os pneus escuros e com aspecto de cuidado.', es: 'Producto para la limpieza y renovación de neumáticos. Devuelve apariencia nueva y elimina residuos de asfalto incrustados, dejando los neumáticos oscuros y cuidados.' },
  '9999999999043': { pt: 'Limpador para vidros e parabrisa de veículos. Agentes antiembaçantes removem gordura e resíduos do caminho, deixando vidros transparentes e sem manchas.', es: 'Limpiador para cristales y parabrisas de vehículos. Agentes antiempañantes eliminan grasa y residuos del camino, dejando los cristales transparentes y sin manchas.' },
  '9999999999044': { pt: 'Desengraxante industrial Sany-Pan para remoção de graxas, óleos e impurezas em motores e peças metálicas. Alta concentração para uso profissional em oficinas e frotas.', es: 'Desengrasante industrial Sany-Pan para eliminación de grasas, aceites e impurezas en motores y piezas metálicas. Alta concentración para uso profesional en talleres y flotas.' },
  '9999999999045': { pt: 'Detergente neutro da linha econômica Santop em embalagem verde. Alta concentração para lavagem de louças e superfícies, com suavidade nas mãos e eficiência desengordurante.', es: 'Detergente neutro de la línea económica Santop en envase verde. Alta concentración para lavado de vajilla y superficies, con suavidad en las manos y eficiencia desengrasante.' },
  '9999999999046': { pt: 'Limpador para alumínio e metais Santop. Remove oxidação e manchas, restaurando o brilho de panelas, pias e superfícies metálicas de forma econômica e eficiente.', es: 'Limpiador para aluminio y metales Santop. Elimina oxidación y manchas, restaurando el brillo de ollas, fregaderos y superficies metálicas de forma económica y eficiente.' },
  '9999999999047': { pt: 'Limpador de pedras naturais Santop. Remove manchas e resíduos de granito, mármore e materiais porosos com segurança. Alternativa econômica sem comprometer a eficiência.', es: 'Limpiador de piedras naturales Santop. Elimina manchas y residuos de granito, mármol y materiales porosos con seguridad. Alternativa económica sin comprometer la eficiencia.' },
  '9999999999048': { pt: 'Desinfetante com fragrância de eucalipto da linha econômica Santop. Mesma eficácia bactericida com custo acessível para uso doméstico, escolar e corporativo.', es: 'Desinfectante con fragancia de eucalipto de la línea económica Santop. Misma eficacia bactericida con coste accesible para uso doméstico, escolar y corporativo.' },
  '9999999999049': { pt: 'Desinfetante floral roxo Santop com aroma suave e bactericida de amplo espectro. Fórmula econômica ideal para escolas, empresas e condomínios.', es: 'Desinfectante floral morado Santop con aroma suave y bactericida de amplio espectro. Fórmula económica ideal para escuelas, empresas y comunidades.' },
  '9999999999050': { pt: 'Desinfetante com fragrância de lavanda da linha Santop. Bactericida eficiente com excelente custo-benefício para ambientes de grande circulação e limpeza profissional.', es: 'Desinfectante con fragancia de lavanda de la línea Santop. Bactericida eficiente con excelente relación calidad-precio para ambientes de gran circulación y limpieza profesional.' },
  '9999999999051': { pt: 'Limpador clorado Santop para higienização de superfícies e combate a microrganismos. Ação bactericida e branqueadora para banheiros, cozinhas e áreas de serviço.', es: 'Limpiador clorado Santop para higienización de superficies y combate de microorganismos. Acción bactericida y blanqueadora para baños, cocinas y áreas de servicio.' },
};

async function main() {
  const storageDir = join(__dirname, '..', 'storage', 'demo');
  mkdirSync(storageDir, { recursive: true });

  const fileContents = {
    'fds-gregorutt-demo.pdf': 'PDF demo FDS Gregorutt\nContenido simulado para presentacion MVP.\n',
    'boletim-tecnico-demo.pdf': 'PDF demo Boletim Tecnico\nContenido simulado para presentacion MVP.\n',
    'pedido-ksh68g-demo.pdf': 'PDF demo pedido KSH68G\nContenido simulado para presentacion MVP.\n',
  };

  for (const [filename, content] of Object.entries(fileContents)) {
    writeFileSync(join(storageDir, filename), content, 'utf8');
  }

  const addressClientCompany = await prisma.address.upsert({
    where: { id: 'addr-client-company-demo' },
    update: {
      line1: 'Calle Demo 100',
      line2: 'Planta Demo',
      city: 'Madrid',
      region: 'Comunidad de Madrid',
      postalCode: '00001',
      countryCode: 'ES',
    },
    create: {
      id: 'addr-client-company-demo',
      line1: 'Calle Demo 100',
      line2: 'Planta Demo',
      city: 'Madrid',
      region: 'Comunidad de Madrid',
      postalCode: '00001',
      countryCode: 'ES',
    },
  });

  const addressClientUser = await prisma.address.upsert({
    where: { id: 'addr-client-user-demo' },
    update: {
      line1: 'Calle Ejemplo 200',
      line2: null,
      city: 'Madrid',
      region: 'Comunidad de Madrid',
      postalCode: '00002',
      countryCode: 'ES',
    },
    create: {
      id: 'addr-client-user-demo',
      line1: 'Calle Ejemplo 200',
      city: 'Madrid',
      region: 'Comunidad de Madrid',
      postalCode: '00002',
      countryCode: 'ES',
    },
  });

  const addressAdmin = await prisma.address.upsert({
    where: { id: 'addr-admin-demo' },
    update: {
      line1: 'Avenida Demo 300',
      line2: 'Conjunto Demo',
      city: 'São Paulo',
      region: 'SP',
      postalCode: '00000003',
      countryCode: 'BR',
    },
    create: {
      id: 'addr-admin-demo',
      line1: 'Avenida Demo 300',
      line2: 'Conjunto Demo',
      city: 'São Paulo',
      region: 'SP',
      postalCode: '00000003',
      countryCode: 'BR',
    },
  });

  const addressSuperAdmin = await prisma.address.upsert({
    where: { id: 'addr-superadmin-demo' },
    update: {
      line1: 'Calle Muestra 400',
      line2: null,
      city: 'Madrid',
      region: 'Comunidad de Madrid',
      postalCode: '00004',
      countryCode: 'ES',
    },
    create: {
      id: 'addr-superadmin-demo',
      line1: 'Calle Muestra 400',
      city: 'Madrid',
      region: 'Comunidad de Madrid',
      postalCode: '00004',
      countryCode: 'ES',
    },
  });

  const client = await prisma.client.upsert({
    where: { id: 'client-gregorutt-demo' },
    update: {
      businessName: 'Gregorutt Demo',
      taxId: 'DEMO-CLIENT-ES',
      countryCode: 'ES',
      contactEmail: 'cliente@gregorutt.com',
      phone: null,
      addressId: addressClientCompany.id,
      status: 'ACTIVE',
    },
    create: {
      id: 'client-gregorutt-demo',
      businessName: 'Gregorutt Demo',
      taxId: 'DEMO-CLIENT-ES',
      countryCode: 'ES',
      contactEmail: 'cliente@gregorutt.com',
      addressId: addressClientCompany.id,
      status: 'ACTIVE',
    },
  });

  // Rename emails if DB has old values (idempotent)
  const oldAdmin = await prisma.user.findUnique({ where: { id: 'usr-admin-demo' }, select: { email: true } });
  if (oldAdmin && oldAdmin.email !== 'comercial@gregorutt.com') {
    await prisma.user.update({ where: { id: 'usr-admin-demo' }, data: { email: '__tmp__seed@gregorutt.com' } });
  }
  const oldSuperadmin = await prisma.user.findUnique({ where: { id: 'usr-superadmin-demo' }, select: { email: true } });
  if (oldSuperadmin && oldSuperadmin.email !== 'admin@gregorutt.com') {
    await prisma.user.update({ where: { id: 'usr-superadmin-demo' }, data: { email: 'admin@gregorutt.com' } });
    await prisma.user.update({ where: { id: 'usr-admin-demo' }, data: { email: 'comercial@gregorutt.com' } });
  } else if (oldAdmin && oldAdmin.email !== 'comercial@gregorutt.com') {
    await prisma.user.update({ where: { id: 'usr-admin-demo' }, data: { email: 'comercial@gregorutt.com' } });
  }

  const clientUser = await prisma.user.upsert({
    where: { email: 'cliente@gregorutt.com' },
    update: {
      firstName: 'Maria', lastName: 'Lopez Garcia', role: 'CLIENTE', status: 'ACTIVE',
      personType: 'COMPANY', countryCode: 'ES', personalTaxId: null,
      mobilePhone: '+34 000 000 001', addressId: addressClientUser.id, clientId: client.id,
      passwordHash: hashPassword(demoPassword, 'p001-client-demo-salt'),
    },
    create: {
      id: 'usr-client-demo', email: 'cliente@gregorutt.com',
      firstName: 'Maria', lastName: 'Lopez Garcia',
      passwordHash: hashPassword(demoPassword, 'p001-client-demo-salt'),
      role: 'CLIENTE', status: 'ACTIVE', personType: 'COMPANY', countryCode: 'ES',
      mobilePhone: '+34 000 000 001', addressId: addressClientUser.id, clientId: client.id,
    },
  });

  const adminUser = await prisma.user.upsert({
    where: { email: 'comercial@gregorutt.com' },
    update: {
      firstName: 'Joao', lastName: 'Santos Almeida', role: 'COMERCIAL', status: 'ACTIVE',
      personType: 'INDIVIDUAL', countryCode: 'BR', personalTaxId: 'DEMO-USER-BR',
      mobilePhone: '+55 00 00000 0002', addressId: addressAdmin.id, clientId: null,
      passwordHash: hashPassword(demoPassword, 'p001-admin-demo-salt'),
    },
    create: {
      id: 'usr-admin-demo', email: 'comercial@gregorutt.com',
      firstName: 'Joao', lastName: 'Santos Almeida',
      passwordHash: hashPassword(demoPassword, 'p001-admin-demo-salt'),
      role: 'COMERCIAL', status: 'ACTIVE', personType: 'INDIVIDUAL', countryCode: 'BR',
      personalTaxId: 'DEMO-USER-BR', mobilePhone: '+55 00 00000 0002', addressId: addressAdmin.id,
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin@gregorutt.com' },
    update: {
      firstName: 'Carmen', lastName: 'Ruiz Fernandez', role: 'ADMIN', status: 'ACTIVE',
      personType: 'INDIVIDUAL', countryCode: 'ES', personalTaxId: 'DEMO-USER-ES',
      mobilePhone: '+34 000 000 003', addressId: addressSuperAdmin.id, clientId: null,
      passwordHash: hashPassword(demoPassword, 'p001-superadmin-demo-salt'),
    },
    create: {
      id: 'usr-superadmin-demo', email: 'admin@gregorutt.com',
      firstName: 'Carmen', lastName: 'Ruiz Fernandez',
      passwordHash: hashPassword(demoPassword, 'p001-superadmin-demo-salt'),
      role: 'ADMIN', status: 'ACTIVE', personType: 'INDIVIDUAL', countryCode: 'ES',
      personalTaxId: 'DEMO-USER-ES', mobilePhone: '+34 000 000 003', addressId: addressSuperAdmin.id,
    },
  });

  const orders = await Promise.all([
    prisma.order.upsert({
      where: { code: 'KSH68G' },
      update: { status: 'RECEIVED', estimatedTotal: decimal(9230.00), clientId: client.id },
      create: {
        code: 'KSH68G',
        clientId: client.id,
        status: 'RECEIVED',
        description: 'Pedido recurrente de productos profesionales.',
        estimatedTotal: decimal(9230.00),
      },
    }),
    prisma.order.upsert({
      where: { code: 'IND790' },
      update: { status: 'PAYMENT_CONFIRMED', estimatedTotal: decimal(20440.00), clientId: client.id },
      create: {
        code: 'IND790',
        clientId: client.id,
        status: 'PAYMENT_CONFIRMED',
        description: 'Pedido industrial con documentacion asociada.',
        estimatedTotal: decimal(20440.00),
      },
    }),
    prisma.order.upsert({
      where: { code: 'KDN83S' },
      update: { status: 'DRAFT', estimatedTotal: decimal(4200.00), clientId: client.id },
      create: {
        code: 'KDN83S',
        clientId: client.id,
        status: 'DRAFT',
        description: 'Borrador de pedido para revision interna.',
        estimatedTotal: decimal(4200.00),
      },
    }),
    prisma.order.upsert({
      where: { code: 'GAFS68' },
      update: { status: 'DELIVERED', estimatedTotal: decimal(6800.00), clientId: client.id },
      create: {
        code: 'GAFS68',
        clientId: client.id,
        status: 'DELIVERED',
        description: 'Pedido completado para demo de historial.',
        estimatedTotal: decimal(6800.00),
      },
    }),
  ]);

  const fileAssets = await Promise.all([
    prisma.fileAsset.upsert({
      where: { internalName: 'fds-gregorutt-demo.pdf' },
      update: {
        originalName: 'FDS_Gregorutt_Atualizada.pdf',
        mimeType: 'application/pdf',
        size: 2048,
        path: 'storage/demo/fds-gregorutt-demo.pdf',
        ownerId: adminUser.id,
      },
      create: {
        originalName: 'FDS_Gregorutt_Atualizada.pdf',
        internalName: 'fds-gregorutt-demo.pdf',
        mimeType: 'application/pdf',
        size: 2048,
        path: 'storage/demo/fds-gregorutt-demo.pdf',
        ownerId: adminUser.id,
      },
    }),
    prisma.fileAsset.upsert({
      where: { internalName: 'boletim-tecnico-demo.pdf' },
      update: {
        originalName: 'Boletim_Tecnico_Produto.pdf',
        mimeType: 'application/pdf',
        size: 2048,
        path: 'storage/demo/boletim-tecnico-demo.pdf',
        ownerId: adminUser.id,
      },
      create: {
        originalName: 'Boletim_Tecnico_Produto.pdf',
        internalName: 'boletim-tecnico-demo.pdf',
        mimeType: 'application/pdf',
        size: 2048,
        path: 'storage/demo/boletim-tecnico-demo.pdf',
        ownerId: adminUser.id,
      },
    }),
    prisma.fileAsset.upsert({
      where: { internalName: 'pedido-ksh68g-demo.pdf' },
      update: {
        originalName: 'Documento_Pedido_KSH68G.pdf',
        mimeType: 'application/pdf',
        size: 1024,
        path: 'storage/demo/pedido-ksh68g-demo.pdf',
        ownerId: adminUser.id,
      },
      create: {
        originalName: 'Documento_Pedido_KSH68G.pdf',
        internalName: 'pedido-ksh68g-demo.pdf',
        mimeType: 'application/pdf',
        size: 1024,
        path: 'storage/demo/pedido-ksh68g-demo.pdf',
        ownerId: adminUser.id,
      },
    }),
  ]);

  await Promise.all([
    upsertDocument('doc-fds-demo', {
      name: 'FDS Gregorutt Atualizada',
      type: 'FDS',
      version: '2',
      fileAssetId: fileAssets[0].id,
      orderId: null,
    }),
    upsertDocument('doc-boletim-demo', {
      name: 'Boletim Tecnico Produto',
      type: 'TECHNICAL_BULLETIN',
      version: '2',
      fileAssetId: fileAssets[1].id,
      orderId: null,
    }),
    upsertDocument('doc-ksh68g-demo', {
      name: 'Documento do pedido KSH68G',
      type: 'ORDER_DOCUMENT',
      version: '1',
      fileAssetId: fileAssets[2].id,
      orderId: orders[0].id,
    }),
  ]);

  const ticket = await prisma.ticket.upsert({
    where: { id: 'ticket-demo-001' },
    update: {
      clientId: client.id,
      createdById: clientUser.id,
      subject: 'Consulta sobre documentacion',
      type: 'DOCUMENTATION',
      description: 'Necesito confirmar la ultima version del documento tecnico.',
      status: 'IN_PROGRESS',
      priority: 'MEDIUM',
    },
    create: {
      id: 'ticket-demo-001',
      clientId: client.id,
      createdById: clientUser.id,
      subject: 'Consulta sobre documentacion',
      type: 'DOCUMENTATION',
      description: 'Necesito confirmar la ultima version del documento tecnico.',
      status: 'IN_PROGRESS',
      priority: 'MEDIUM',
    },
  });

  await prisma.ticketResponse.upsert({
    where: { id: 'ticket-response-demo-001' },
    update: {
      ticketId: ticket.id,
      userId: adminUser.id,
      message: 'Hemos actualizado la ficha tecnica en el portal.',
    },
    create: {
      id: 'ticket-response-demo-001',
      ticketId: ticket.id,
      userId: adminUser.id,
      message: 'Hemos actualizado la ficha tecnica en el portal.',
    },
  });

  await prisma.news.upsert({
    where: { id: 'news-demo-001' },
    update: {
      title: 'Nueva documentacion disponible',
      content: 'Se han actualizado documentos tecnicos para consulta de clientes.',
      type: 'DOCUMENTS',
      status: 'PUBLISHED',
      visibleFrom: new Date('2026-02-15T09:00:00.000Z'),
      createdById: adminUser.id,
    },
    create: {
      id: 'news-demo-001',
      title: 'Nueva documentacion disponible',
      content: 'Se han actualizado documentos tecnicos para consulta de clientes.',
      type: 'DOCUMENTS',
      status: 'PUBLISHED',
      visibleFrom: new Date('2026-02-15T09:00:00.000Z'),
      createdById: adminUser.id,
    },
  });

  await prisma.news.upsert({
    where: { id: 'news-demo-002' },
    update: {
      title: 'Vacaciones colectivas — julio 2026',
      content: 'Informamos que Gregorutt permanecerá cerrado por vacaciones colectivas del 14 al 25 de julio de 2026. Durante este período no se procesarán pedidos ni se atenderán consultas. Retomaremos la actividad normal el lunes 28 de julio. Agradecemos su comprensión.',
      type: 'NOTICE',
      status: 'PUBLISHED',
      visibleFrom: new Date('2026-06-20T08:00:00.000Z'),
      createdById: adminUser.id,
    },
    create: {
      id: 'news-demo-002',
      title: 'Vacaciones colectivas — julio 2026',
      content: 'Informamos que Gregorutt permanecerá cerrado por vacaciones colectivas del 14 al 25 de julio de 2026. Durante este período no se procesarán pedidos ni se atenderán consultas. Retomaremos la actividad normal el lunes 28 de julio. Agradecemos su comprensión.',
      type: 'NOTICE',
      status: 'PUBLISHED',
      visibleFrom: new Date('2026-06-20T08:00:00.000Z'),
      createdById: adminUser.id,
    },
  });

  await prisma.news.upsert({
    where: { id: 'news-demo-003' },
    update: {
      title: 'Mantenimiento del portal — 18 de mayo',
      content: 'El próximo domingo 18 de mayo el portal estará fuera de servicio entre las 02:00 y las 08:00 (hora peninsular) por tareas de mantenimiento programado. Durante ese período no será posible acceder al sistema ni descargar documentos. Pedimos disculpas por los inconvenientes.',
      type: 'MAINTENANCE',
      status: 'PUBLISHED',
      visibleFrom: new Date('2026-05-14T10:00:00.000Z'),
      createdById: adminUser.id,
    },
    create: {
      id: 'news-demo-003',
      title: 'Mantenimiento del portal — 18 de mayo',
      content: 'El próximo domingo 18 de mayo el portal estará fuera de servicio entre las 02:00 y las 08:00 (hora peninsular) por tareas de mantenimiento programado. Durante ese período no será posible acceder al sistema ni descargar documentos. Pedimos disculpas por los inconvenientes.',
      type: 'MAINTENANCE',
      status: 'PUBLISHED',
      visibleFrom: new Date('2026-05-14T10:00:00.000Z'),
      createdById: adminUser.id,
    },
  });

  await prisma.news.upsert({
    where: { id: 'news-demo-004' },
    update: {
      title: 'Nuevos productos en el catálogo',
      content: 'Hemos incorporado 12 nuevas referencias al catálogo Gregorutt, incluyendo la línea de limpiadores industriales de alta concentración y los desengrasantes de uso alimentario certificados. Puede consultar las fichas técnicas y FDS actualizadas desde la sección Catálogo.',
      type: 'PRODUCTS',
      status: 'PUBLISHED',
      visibleFrom: new Date('2026-04-28T09:00:00.000Z'),
      createdById: adminUser.id,
    },
    create: {
      id: 'news-demo-004',
      title: 'Nuevos productos en el catálogo',
      content: 'Hemos incorporado 12 nuevas referencias al catálogo Gregorutt, incluyendo la línea de limpiadores industriales de alta concentración y los desengrasantes de uso alimentario certificados. Puede consultar las fichas técnicas y FDS actualizadas desde la sección Catálogo.',
      type: 'PRODUCTS',
      status: 'PUBLISHED',
      visibleFrom: new Date('2026-04-28T09:00:00.000Z'),
      createdById: adminUser.id,
    },
  });

  // Extra news (005-009)
  const extraNews = [
    { id: 'news-demo-005', title: 'Actualización de precios — junio 2026', content: 'Informamos que a partir del 1 de junio se aplicarán los nuevos precios de tarifa. Consulte el catálogo actualizado para ver las referencias afectadas.', type: 'NOTICE', visibleFrom: new Date('2026-04-01'), createdById: adminUser.id },
    { id: 'news-demo-006', title: 'Nuevo representante comercial en zona norte', content: 'Presentamos a nuestro nuevo representante para la zona norte. Estará disponible para visitas a partir del 15 de abril. Contacte con nosotros para agendar una reunión.', type: 'NOTICE', visibleFrom: new Date('2026-03-20'), createdById: adminUser.id },
    { id: 'news-demo-007', title: 'Certificación ISO 9001 renovada', content: 'Nos complace anunciar la renovación de nuestra certificación ISO 9001:2015, reafirmando nuestro compromiso con la calidad en todos nuestros procesos y productos.', type: 'NOTICE', visibleFrom: new Date('2026-03-05'), createdById: adminUser.id },
    { id: 'news-demo-008', title: 'Promoción primavera: 10% en productos de limpieza', content: 'Durante el mes de abril, todos los productos de la línea SANTOP tienen un 10% de descuento para pedidos superiores a 500 €. La promoción se aplica automáticamente en el pedido.', type: 'PRODUCTS', visibleFrom: new Date('2026-02-15'), createdById: adminUser.id },
    { id: 'news-demo-009', title: 'Apertura nueva sede en Madrid', content: 'Gregorutt abre una nueva sede en Madrid para dar mejor servicio a nuestros clientes de la zona centro. La nueva oficina está operativa desde el 1 de febrero de 2026.', type: 'NOTICE', visibleFrom: new Date('2026-02-01'), createdById: adminUser.id },
  ];
  for (const n of extraNews) {
    await prisma.news.upsert({
      where: { id: n.id },
      create: { ...n, status: 'PUBLISHED' },
      update: { ...n, status: 'PUBLISHED' },
    });
  }

  await seedProducts();
  await seedProductDocuments(adminUser.id);
  await seedOrderItems(orders);
  await seedCurrencySettings();

  // Nuevos clientes y usuarios
  await seedExtraUsersAndOrders(adminUser.id, clientUser.id);

  console.log('Seed completo: usuarios, pedidos, comunicados y notificaciones generados.');
}

function upsertDocument(id, data) {
  return prisma.document.upsert({
    where: { id },
    update: {
      name: data.name,
      type: data.type,
      version: data.version,
      status: 'PUBLISHED',
      fileAssetId: data.fileAssetId,
      orderId: data.orderId ?? null,
      productId: data.productId ?? null,
    },
    create: {
      id,
      name: data.name,
      type: data.type,
      version: data.version,
      status: 'PUBLISHED',
      fileAssetId: data.fileAssetId,
      orderId: data.orderId ?? null,
      productId: data.productId ?? null,
    },
  });
}

async function seedProductDocuments(ownerId) {
  const productDocumentsDir = join(__dirname, '..', 'storage', 'product-documents');
  mkdirSync(productDocumentsDir, { recursive: true });

  const boletimGtins = [
    '9999999999001', '9999999999038', '9999999999004', '9999999999005', '9999999999006',
    '9999999999027', '9999999999002', '9999999999003', '9999999999044', '9999999999028',
    '9999999999029', '9999999999030', '9999999999031', '9999999999032', '9999999999033',
    '9999999999034', '9999999999035', '9999999999036', '9999999999037', '9999999999040',
    '9999999999010', '9999999999008', '9999999999009', '9999999999007', '9999999999012',
    '9999999999011', '9999999999013', '9999999999014', '9999999999041', '9999999999019',
    '9999999999042', '9999999999043', '9999999999020', '9999999999021', '9999999999022',
    '9999999999018', '9999999999015', '9999999999016', '9999999999023', '9999999999024',
    '9999999999048', '9999999999045', '9999999999046', '9999999999047', '9999999999051',
  ];

  const fdsGtins = [
    '9999999999001', '9999999999038', '9999999999004', '9999999999005', '9999999999006',
    '9999999999027', '9999999999002', '9999999999003', '9999999999044', '9999999999028',
    '9999999999029', '9999999999030', '9999999999031', '9999999999032', '9999999999033',
    '9999999999034', '9999999999035', '9999999999036', '9999999999037', '9999999999040',
    '9999999999010', '9999999999008', '9999999999009', '9999999999007', '9999999999012',
    '9999999999011', '9999999999013', '9999999999014', '9999999999041', '9999999999019',
    '9999999999042', '9999999999043', '9999999999020', '9999999999021', '9999999999022',
    '9999999999018', '9999999999015', '9999999999016', '9999999999023', '9999999999024',
    '9999999999025',
    '9999999999048', '9999999999049', '9999999999050', '9999999999045', '9999999999046',
    '9999999999047', '9999999999051',
  ];

  for (const gtin of boletimGtins) {
    const internalName = `boletim-${gtin}.pdf`;
    writeFileSync(
      join(productDocumentsDir, internalName),
      `PDF demo - Boletim Tecnico ${gtin}\nConteudo ficticio para portfolio.\n`,
      'utf8',
    );
    const asset = await prisma.fileAsset.upsert({
      where: { internalName },
      update: { size: 150000, ownerId },
      create: {
        originalName: `Boletim_Tecnico_${gtin}.pdf`,
        internalName,
        mimeType: 'application/pdf',
        size: 150000,
        path: `storage/product-documents/${internalName}`,
        ownerId,
      },
    });
    const product = await prisma.product.findFirst({ where: { gtin } });
    if (product) {
      await upsertDocument(`doc-boletim-${gtin}`, {
        name: `Boletim Técnico - ${product.name}`,
        type: 'TECHNICAL_BULLETIN',
        version: '2',
        fileAssetId: asset.id,
        productId: product.id,
      });
    }
  }

  for (const gtin of fdsGtins) {
    const internalName = `fds-${gtin}.pdf`;
    writeFileSync(
      join(productDocumentsDir, internalName),
      `PDF demo - FDS ${gtin}\nConteudo ficticio para portfolio.\n`,
      'utf8',
    );
    const asset = await prisma.fileAsset.upsert({
      where: { internalName },
      update: { size: 150000, ownerId },
      create: {
        originalName: `FDS_${gtin}.pdf`,
        internalName,
        mimeType: 'application/pdf',
        size: 150000,
        path: `storage/product-documents/${internalName}`,
        ownerId,
      },
    });
    const product = await prisma.product.findFirst({ where: { gtin } });
    if (product) {
      await upsertDocument(`doc-fds-${gtin}`, {
        name: `FDS - ${product.name}`,
        type: 'FDS',
        version: '3',
        fileAssetId: asset.id,
        productId: product.id,
      });
    }
  }
}

async function seedOrderItems(orders) {
  const [orderKsh68g, orderInd790] = orders;

  const kshItems = [
    { gtin: '9999999999001', quantity: 100, unitPrice: 9.91 },
    { gtin: '9999999999032', quantity: 200, unitPrice: 12.05 },
    { gtin: '9999999999035', quantity: 200, unitPrice: 14.65 },
    { gtin: '9999999999007', quantity: 150, unitPrice: 15.20 },
    { gtin: '9999999999004', quantity: 50, unitPrice: 12.40 },
  ];

  for (const item of kshItems) {
    const product = await prisma.product.findFirst({ where: { gtin: item.gtin } });
    if (!product) continue;
    await prisma.orderItem.upsert({
      where: { orderId_productId: { orderId: orderKsh68g.id, productId: product.id } },
      update: { quantity: item.quantity, unitPrice: item.unitPrice, subtotal: decimal(item.quantity * item.unitPrice) },
      create: {
        orderId: orderKsh68g.id,
        productId: product.id,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: decimal(item.quantity * item.unitPrice),
      },
    });
  }

  const indItems = [
    { gtin: '9999999999002', quantity: 500, unitPrice: 10.70 },
    { gtin: '9999999999028', quantity: 400, unitPrice: 16.90 },
    { gtin: '9999999999012', quantity: 300, unitPrice: 11.15 },
    { gtin: '9999999999045', quantity: 200, unitPrice: 15.10 },
    { gtin: '9999999999040', quantity: 100, unitPrice: 19.65 },
  ];

  for (const item of indItems) {
    const product = await prisma.product.findFirst({ where: { gtin: item.gtin } });
    if (!product) continue;
    await prisma.orderItem.upsert({
      where: { orderId_productId: { orderId: orderInd790.id, productId: product.id } },
      update: { quantity: item.quantity, unitPrice: item.unitPrice, subtotal: decimal(item.quantity * item.unitPrice) },
      create: {
        orderId: orderInd790.id,
        productId: product.id,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: decimal(item.quantity * item.unitPrice),
      },
    });
  }
}

async function seedProducts() {
  for (const product of catalogProducts) {
    const desc = PRODUCT_DESCRIPTIONS[product.gtin] ?? {
      pt: 'Descrição em preparação.',
      es: 'Descripción en preparación.',
    };
    const imageUrl = PRODUCT_IMAGES[product.gtin] ?? null;
    await prisma.product.upsert({
      where: { gtin: product.gtin },
      update: {
        ...product,
        descriptionPt: desc.pt,
        descriptionEs: desc.es,
        imageUrl,
      },
      create: {
        id: `product-${product.gtin}`,
        ...product,
        descriptionPt: desc.pt,
        descriptionEs: desc.es,
        imageUrl,
        status: 'ACTIVE',
      },
    });
  }
}

function seedCurrencySettings() {
  return prisma.currencySettings.upsert({
    where: { id: 'catalog-currency' },
    update: {},
    create: {
      id: 'catalog-currency',
      mode: 'AUTO_BDE',
      manualBrlToEurRate: 0.20, // Demo fallback rate; not a live exchange quotation.
      sourceName: 'Banco de España - Cambios oficiales del euro del BCE',
      sourceUrl: 'https://www.bde.es/webbe/es/estadisticas/compartido/datos/csv/tc_1_1.csv',
    },
  });
}

const STATUS_LABEL = {
  RECEIVED: 'Pedido recebido',
  PAYMENT_CONFIRMED: 'Pagamento confirmado',
  IN_PREPARATION: 'Pedido em preparação',
  PACKED: 'Pedido embalado',
  DISPATCHED: 'Enviado / Despachado',
  IN_TRANSIT: 'Em trânsito',
  AT_DISTRIBUTION: 'No centro de distribuição',
  OUT_FOR_DELIVERY: 'Em rota de entrega',
  DELIVERED: 'Pedido entregue',
  CANCELLED: 'Pedido cancelado',
};

const STATUS_SEQ = [
  'RECEIVED', 'PAYMENT_CONFIRMED', 'IN_PREPARATION', 'PACKED',
  'DISPATCHED', 'IN_TRANSIT', 'AT_DISTRIBUTION', 'OUT_FOR_DELIVERY', 'DELIVERED',
];

const SEED_PRODUCTS = [
  { id: 'product-9999999999048', price: 17.80 },
  { id: 'product-9999999999050', price: 20.10 },
  { id: 'product-9999999999045', price: 15.10 },
  { id: 'product-9999999999047', price: 17.00 },
  { id: 'product-9999999999046', price: 15.90 },
  { id: 'product-9999999999001', price: 9.91 },
  { id: 'product-9999999999051', price: 12.15 },
  { id: 'product-9999999999019', price: 17.55 },
  { id: 'product-9999999999018', price: 16.45 },
];

function generateCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

async function createDemoOrder(clientId, clientUserId, staffUserIds, status, daysAgo) {
  let code = generateCode();
  while (await prisma.order.findUnique({ where: { code } })) code = generateCode();

  const prod = SEED_PRODUCTS[Math.floor(Math.random() * SEED_PRODUCTS.length)];
  const qty = Math.floor(Math.random() * 5) + 1;
  const subtotal = decimal(qty * prod.price);
  const createdAt = new Date(Date.now() - daysAgo * 86400000);

  const order = await prisma.order.create({
    data: {
      code, clientId, status, estimatedTotal: subtotal, createdAt, updatedAt: createdAt,
      items: { create: { productId: prod.id, quantity: qty, unitPrice: prod.price, subtotal } },
    },
  });

  // Notificar staff: nuevo pedido
  for (const uid of staffUserIds) {
    await prisma.notification.create({
      data: { userId: uid, type: 'ORDER_STATUS_CHANGED', title: `Nuevo pedido ${order.code}`, body: 'Nuevo pedido recibido', orderId: order.id, createdAt },
    });
  }

  // Notificar cliente: por cada estado recorrido
  if (clientUserId) {
    const idx = STATUS_SEQ.indexOf(status);
    if (idx >= 0) {
      for (let i = 0; i <= idx; i++) {
        await prisma.notification.create({
          data: { userId: clientUserId, type: 'ORDER_STATUS_CHANGED', title: `Pedido ${order.code}`, body: STATUS_LABEL[STATUS_SEQ[i]], orderId: order.id, createdAt: new Date(createdAt.getTime() + i * 3600000) },
        });
      }
    } else if (status === 'CANCELLED') {
      await prisma.notification.create({
        data: { userId: clientUserId, type: 'ORDER_STATUS_CHANGED', title: `Pedido ${order.code}`, body: STATUS_LABEL.CANCELLED, orderId: order.id, createdAt },
      });
    }
  }

  // Si DELIVERED: notificar staff también
  if (status === 'DELIVERED') {
    for (const uid of staffUserIds) {
      await prisma.notification.create({
        data: { userId: uid, type: 'ORDER_STATUS_CHANGED', title: `Pedido ${order.code}`, body: STATUS_LABEL.DELIVERED, orderId: order.id, createdAt },
      });
    }
  }

  return order;
}

async function seedExtraUsersAndOrders(adminUserId, clienteUserId) {
  const staff = await prisma.user.findMany({
    where: { role: { in: ['ADMIN', 'COMERCIAL'] }, status: 'ACTIVE' },
    select: { id: true },
  });
  const staffIds = staff.map((u) => u.id);

  // Notificaciones para pedidos existentes de cliente@gregorutt.com
  const existingOrders = await prisma.order.findMany({
    where: { clientId: 'client-gregorutt-demo', status: { not: 'DRAFT' } },
  });
  for (const o of existingOrders) {
    const already = await prisma.notification.count({ where: { orderId: o.id } });
    if (already === 0) {
      for (const uid of staffIds) {
        await prisma.notification.create({ data: { userId: uid, type: 'ORDER_STATUS_CHANGED', title: `Nuevo pedido ${o.code}`, body: 'Nuevo pedido recibido', orderId: o.id } });
      }
      const idx = STATUS_SEQ.indexOf(o.status);
      if (idx >= 0) {
        for (let i = 0; i <= idx; i++) {
          await prisma.notification.create({ data: { userId: clienteUserId, type: 'ORDER_STATUS_CHANGED', title: `Pedido ${o.code}`, body: STATUS_LABEL[STATUS_SEQ[i]], orderId: o.id } });
        }
      }
      if (o.status === 'DELIVERED') {
        for (const uid of staffIds) {
          await prisma.notification.create({ data: { userId: uid, type: 'ORDER_STATUS_CHANGED', title: `Pedido ${o.code}`, body: STATUS_LABEL.DELIVERED, orderId: o.id } });
        }
      }
    }
  }

  // Pedidos extra para cliente@gregorutt.com (target ~13)
  const clienteOrderCount = await prisma.order.count({ where: { clientId: 'client-gregorutt-demo', status: { not: 'DRAFT' } } });
  if (clienteOrderCount < 10) {
    const statuses = ['RECEIVED', 'RECEIVED', 'RECEIVED', 'PAYMENT_CONFIRMED', 'PAYMENT_CONFIRMED', 'IN_PREPARATION', 'PACKED', 'DISPATCHED', 'IN_TRANSIT', 'CANCELLED'];
    for (let i = 0; i < statuses.length; i++) {
      await createDemoOrder('client-gregorutt-demo', clienteUserId, staffIds, statuses[i], 60 - i * 3);
    }
  }

  // Cliente PJ: Distribuidora Horizonte Ltda (30 pedidos)
  const horizonte = await prisma.client.upsert({
    where: { id: 'client-horizonte-demo' },
    create: { id: 'client-horizonte-demo', businessName: 'Distribuidora Horizonte Ltda', taxId: 'DEMO-HORIZONTE', countryCode: 'ES', contactEmail: 'horizonte@empresa.com', status: 'ACTIVE' },
    update: { businessName: 'Distribuidora Horizonte Ltda', status: 'ACTIVE' },
  });
  const horizonteUser = await prisma.user.upsert({
    where: { email: 'horizonte@empresa.com' },
    create: { id: 'usr-horizonte-demo', email: 'horizonte@empresa.com', passwordHash: hashPassword('demo1234', 'p001-horizonte-demo-salt'), firstName: 'Horizonte', lastName: 'Distribuidora', role: 'CLIENTE', status: 'ACTIVE', countryCode: 'ES', clientId: horizonte.id },
    update: { passwordHash: hashPassword('demo1234', 'p001-horizonte-demo-salt'), firstName: 'Horizonte', lastName: 'Distribuidora', status: 'ACTIVE', clientId: horizonte.id },
  });
  const horizonteOrderCount = await prisma.order.count({ where: { clientId: horizonte.id } });
  if (horizonteOrderCount < 25) {
    const allStatuses = [
      'RECEIVED', 'RECEIVED', 'RECEIVED',
      'PAYMENT_CONFIRMED', 'PAYMENT_CONFIRMED', 'PAYMENT_CONFIRMED',
      'IN_PREPARATION', 'IN_PREPARATION', 'IN_PREPARATION',
      'PACKED', 'PACKED', 'PACKED',
      'DISPATCHED', 'DISPATCHED', 'DISPATCHED',
      'IN_TRANSIT', 'IN_TRANSIT', 'IN_TRANSIT',
      'AT_DISTRIBUTION', 'AT_DISTRIBUTION', 'AT_DISTRIBUTION',
      'OUT_FOR_DELIVERY', 'OUT_FOR_DELIVERY', 'OUT_FOR_DELIVERY',
      'DELIVERED', 'DELIVERED', 'DELIVERED',
      'CANCELLED', 'CANCELLED', 'CANCELLED',
    ];
    for (let i = 0; i < allStatuses.length; i++) {
      await createDemoOrder(horizonte.id, horizonteUser.id, staffIds, allStatuses[i], 120 - i * 3);
    }
  }

  // Cliente PF: Lucas Fernández (10 pedidos)
  const lucas = await prisma.client.upsert({
    where: { id: 'client-lucas-demo' },
    create: { id: 'client-lucas-demo', businessName: 'Lucas Fernández', taxId: 'DEMO-LUCAS', countryCode: 'ES', contactEmail: 'lucas.fernandez@personal.com', status: 'ACTIVE' },
    update: { businessName: 'Lucas Fernández', status: 'ACTIVE' },
  });
  const lucasUser = await prisma.user.upsert({
    where: { email: 'lucas.fernandez@personal.com' },
    create: { id: 'usr-lucas-demo', email: 'lucas.fernandez@personal.com', passwordHash: hashPassword('demo1234', 'p001-lucas-demo-salt'), firstName: 'Lucas', lastName: 'Fernández', role: 'CLIENTE', status: 'ACTIVE', countryCode: 'ES', clientId: lucas.id },
    update: { passwordHash: hashPassword('demo1234', 'p001-lucas-demo-salt'), firstName: 'Lucas', lastName: 'Fernández', status: 'ACTIVE', clientId: lucas.id },
  });
  const lucasOrderCount = await prisma.order.count({ where: { clientId: lucas.id } });
  if (lucasOrderCount < 8) {
    const lucasStatuses = ['RECEIVED', 'RECEIVED', 'PAYMENT_CONFIRMED', 'PAYMENT_CONFIRMED', 'IN_PREPARATION', 'PACKED', 'DISPATCHED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'];
    for (let i = 0; i < lucasStatuses.length; i++) {
      await createDemoOrder(lucas.id, lucasUser.id, staffIds, lucasStatuses[i], 90 - i * 7);
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
