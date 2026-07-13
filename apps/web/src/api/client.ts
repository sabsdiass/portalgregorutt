import { AuthUser, CountryCode, PersonType, RecordStatus, Role } from '../auth/auth.types';

const API_URL = import.meta.env.VITE_API_URL ?? '/api';

export interface AddressPayload {
  line1: string;
  line2?: string | null;
  city: string;
  region?: string | null;
  postalCode: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  personType: PersonType;
  countryCode: CountryCode;
  mobilePhone: string;
  taxId: string;
  address: AddressPayload;
  company?: { businessName: string; address: AddressPayload };
}

export async function registerRequest(payload: RegisterPayload): Promise<{ user: AuthUser; message: string }> {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({ message: 'REGISTER_FAILED' }));
    throw new Error(data.message ?? 'REGISTER_FAILED');
  }
  return response.json() as Promise<{ user: AuthUser; message: string }>;
}

export async function forgotPasswordRequest(email: string): Promise<{ ok: true }> {
  const response = await fetch(`${API_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  if (!response.ok) throw new Error('FORGOT_FAILED');
  return response.json() as Promise<{ ok: true }>;
}

export async function resetPasswordRequest(token: string, password: string): Promise<{ ok: true }> {
  const response = await fetch(`${API_URL}/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, password }),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({ message: 'RESET_FAILED' }));
    throw new Error(data.message ?? 'RESET_FAILED');
  }
  return response.json() as Promise<{ ok: true }>;
}

export interface MeProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  name: string;
  role: Role;
  status: RecordStatus;
  personType: PersonType;
  countryCode: CountryCode;
  personalTaxId: string | null;
  mobilePhone: string | null;
  avatarFileId: string | null;
  address: {
    id: string;
    line1: string;
    line2: string | null;
    city: string;
    region: string | null;
    postalCode: string;
    countryCode: CountryCode;
  } | null;
  client: {
    id: string;
    businessName: string;
    taxId: string | null;
    countryCode: CountryCode;
    address: {
      id: string;
      line1: string;
      line2: string | null;
      city: string;
      region: string | null;
      postalCode: string;
      countryCode: CountryCode;
    } | null;
  } | null;
}

export async function meProfileRequest(token: string): Promise<MeProfile> {
  const response = await fetch(`${API_URL}/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('FETCH_FAILED');
  return response.json() as Promise<MeProfile>;
}

export async function updateMeProfile(token: string, data: Partial<{
  firstName: string;
  lastName: string;
  mobilePhone: string;
  address: AddressPayload;
}>): Promise<MeProfile> {
  const response = await fetch(`${API_URL}/me`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ message: 'UPDATE_FAILED' }));
    throw new Error(err.message ?? 'UPDATE_FAILED');
  }
  return response.json() as Promise<MeProfile>;
}

export async function changeMyPassword(token: string, currentPassword: string, newPassword: string): Promise<{ ok: true }> {
  const response = await fetch(`${API_URL}/me/password`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ message: 'PASSWORD_FAILED' }));
    throw new Error(err.message ?? 'PASSWORD_FAILED');
  }
  return response.json() as Promise<{ ok: true }>;
}

export async function uploadMyAvatar(token: string, file: File): Promise<{ avatarFileId: string }> {
  const fd = new FormData();
  fd.append('file', file);
  const response = await fetch(`${API_URL}/me/avatar`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: fd,
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ message: 'UPLOAD_FAILED' }));
    throw new Error(err.message ?? 'UPLOAD_FAILED');
  }
  return response.json() as Promise<{ avatarFileId: string }>;
}

export function avatarUrl(userId: string): string {
  return `${API_URL}/users/${userId}/avatar`;
}

export interface AdminUserRow {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  name: string;
  role: Role;
  status: RecordStatus;
  personType: PersonType;
  countryCode: CountryCode;
  mobilePhone: string | null;
  createdAt: string;
  client: { id: string; businessName: string; taxId: string | null } | null;
}

export async function adminUsersRequest(
  token: string,
  filters?: { status?: string; role?: string; q?: string },
): Promise<AdminUserRow[]> {
  const params = new URLSearchParams();
  if (filters?.status) params.set('status', filters.status);
  if (filters?.role) params.set('role', filters.role);
  if (filters?.q) params.set('q', filters.q);
  const url = `${API_URL}/admin/users${params.toString() ? `?${params.toString()}` : ''}`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('FETCH_FAILED');
  return response.json() as Promise<AdminUserRow[]>;
}

export async function adminUserActivate(token: string, id: string): Promise<AdminUserRow> {
  const response = await fetch(`${API_URL}/admin/users/${id}/activate`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ message: 'UPDATE_FAILED' }));
    throw new Error(err.message ?? 'UPDATE_FAILED');
  }
  return response.json() as Promise<AdminUserRow>;
}

export async function adminUserDisable(token: string, id: string): Promise<AdminUserRow> {
  const response = await fetch(`${API_URL}/admin/users/${id}/disable`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ message: 'UPDATE_FAILED' }));
    throw new Error(err.message ?? 'UPDATE_FAILED');
  }
  return response.json() as Promise<AdminUserRow>;
}

export interface AdminUserDetail extends AdminUserRow {
  address: {
    line1: string; line2: string | null; city: string; region: string | null; postalCode: string; countryCode: string;
  } | null;
  client: {
    id: string; businessName: string; taxId: string | null;
    orders: Array<{ id: string; code: string; status: string; estimatedTotal: number; createdAt: string }>;
  } | null;
}

export async function adminUserDetailRequest(token: string, id: string): Promise<AdminUserDetail> {
  const response = await fetch(`${API_URL}/admin/users/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('FETCH_FAILED');
  return response.json() as Promise<AdminUserDetail>;
}

export async function adminUserUpdate(
  token: string,
  id: string,
  data: { firstName?: string; lastName?: string; mobilePhone?: string; role?: Role },
): Promise<AdminUserRow> {
  const response = await fetch(`${API_URL}/admin/users/${id}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ message: 'UPDATE_FAILED' }));
    throw new Error(err.message ?? 'UPDATE_FAILED');
  }
  return response.json() as Promise<AdminUserRow>;
}

export interface NotificationItem {
  id: string;
  type: 'ACCOUNT_ACTIVATED' | 'ACCOUNT_DISABLED' | 'PASSWORD_CHANGED' | 'ORDER_STATUS_CHANGED' | 'GENERIC';
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
  orderId: string | null;
}

export async function notificationsRequest(token: string, onlyUnread = false): Promise<{ notifications: NotificationItem[]; unreadCount: number }> {
  const url = `${API_URL}/me/notifications${onlyUnread ? '?unread=1' : ''}`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('FETCH_FAILED');
  return response.json() as Promise<{ notifications: NotificationItem[]; unreadCount: number }>;
}

export async function markNotificationRead(token: string, id: string): Promise<NotificationItem> {
  const response = await fetch(`${API_URL}/me/notifications/${id}/read`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('UPDATE_FAILED');
  return response.json() as Promise<NotificationItem>;
}

export async function markAllNotificationsRead(token: string): Promise<{ ok: true }> {
  const response = await fetch(`${API_URL}/me/notifications/read-all`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('UPDATE_FAILED');
  return response.json() as Promise<{ ok: true }>;
}

interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}

export async function loginRequest(email: string, password: string): Promise<LoginResponse> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({ message: 'LOGIN_FAILED' }));
    throw new Error(data.message ?? 'LOGIN_FAILED');
  }
  return response.json() as Promise<LoginResponse>;
}

export async function meRequest(token: string): Promise<{ user: AuthUser }> {
  const response = await fetch(`${API_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('SESSION_EXPIRED');
  return response.json() as Promise<{ user: AuthUser }>;
}

export async function clientSummaryRequest(token: string): Promise<{ activeOrders: number; newDocuments: number; completedOrders: number }> {
  const response = await fetch(`${API_URL}/client/summary`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('FETCH_FAILED');
  return response.json() as Promise<{ activeOrders: number; newDocuments: number; completedOrders: number }>;
}

export interface Order {
  id: string;
  code: string;
  status: string;
  description: string | null;
  estimatedTotal: number;
  createdAt: string;
  updatedAt: string;
  _count?: { documents: number };
  client?: { businessName: string };
}

export interface FileAsset {
  id: string;
  originalName: string;
  mimeType: string;
  size: number;
}

export interface ProductSummary {
  id: string;
  name: string;
  gtin: string;
  category: string;
}

export interface Document {
  id: string;
  name: string;
  type: string;
  version: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  fileAsset: FileAsset;
  product?: ProductSummary | null;
}

export interface OrderItem {
  id: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  product: {
    id: string;
    name: string;
    gtin: string;
    category: string;
    imageUrl: string | null;
    documents: Document[];
  };
}

export interface OrderDetail extends Order {
  documents: Document[];
  items: OrderItem[];
}

export interface NewsItem {
  id: string;
  title: string;
  content: string;
  type: string;
  status: string;
  visibleFrom: string | null;
  createdAt: string;
}

export async function ordersRequest(token: string): Promise<Order[]> {
  const response = await fetch(`${API_URL}/orders`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('FETCH_FAILED');
  return response.json() as Promise<Order[]>;
}

export async function orderDetailRequest(token: string, id: string): Promise<OrderDetail> {
  const response = await fetch(`${API_URL}/orders/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('FETCH_FAILED');
  return response.json() as Promise<OrderDetail>;
}

export async function documentsRequest(token: string, type?: string): Promise<Document[]> {
  const url = type ? `${API_URL}/documents?type=${type}` : `${API_URL}/documents`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('FETCH_FAILED');
  return response.json() as Promise<Document[]>;
}

export async function newsRequest(token: string): Promise<NewsItem[]> {
  const response = await fetch(`${API_URL}/news`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('FETCH_FAILED');
  return response.json() as Promise<NewsItem[]>;
}

export async function downloadDocument(token: string, id: string, originalName: string): Promise<void> {
  const response = await fetch(`${API_URL}/documents/${id}/download`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('DOWNLOAD_FAILED');
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = originalName;
  a.click();
  URL.revokeObjectURL(url);
}

export async function advanceOrderRequest(token: string, id: string): Promise<Order> {
  const response = await fetch(`${API_URL}/orders/${id}/advance`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('ADVANCE_FAILED');
  return response.json() as Promise<Order>;
}

export async function updateOrderItemRequest(
  token: string,
  orderId: string,
  itemId: string,
  data: { quantity?: number; unitPrice?: number },
): Promise<OrderDetail> {
  const response = await fetch(`${API_URL}/orders/${orderId}/items/${itemId}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('UPDATE_ITEM_FAILED');
  return response.json() as Promise<OrderDetail>;
}

export async function revertOrderRequest(token: string, id: string): Promise<Order> {
  const response = await fetch(`${API_URL}/orders/${id}/revert`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('REVERT_FAILED');
  return response.json() as Promise<Order>;
}

export async function cancelOrderRequest(token: string, id: string): Promise<Order> {
  const response = await fetch(`${API_URL}/orders/${id}/cancel`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ message: 'CANCEL_FAILED' }));
    throw new Error(err.message ?? 'CANCEL_FAILED');
  }
  return response.json() as Promise<Order>;
}

export async function adminSummaryRequest(token: string): Promise<{ clients: number; activeOrders: number }> {
  const response = await fetch(`${API_URL}/admin/summary`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('FETCH_FAILED');
  return response.json() as Promise<{ clients: number; activeOrders: number }>;
}

export async function adminNewsRequest(token: string): Promise<NewsItem[]> {
  const response = await fetch(`${API_URL}/news/admin/all`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('FETCH_FAILED');
  return response.json() as Promise<NewsItem[]>;
}

export async function createNews(token: string, data: { title: string; content: string; type: string }): Promise<NewsItem> {
  const response = await fetch(`${API_URL}/news`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('FETCH_FAILED');
  return response.json() as Promise<NewsItem>;
}

export async function publishNews(token: string, id: string): Promise<NewsItem> {
  const response = await fetch(`${API_URL}/news/${id}/publish`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('UPDATE_FAILED');
  return response.json() as Promise<NewsItem>;
}

export async function unpublishNews(token: string, id: string): Promise<NewsItem> {
  const response = await fetch(`${API_URL}/news/${id}/unpublish`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('UPDATE_FAILED');
  return response.json() as Promise<NewsItem>;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
  client?: { businessName: string };
}

export async function usersRequest(token: string): Promise<AdminUser[]> {
  const response = await fetch(`${API_URL}/users`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('FETCH_FAILED');
  return response.json() as Promise<AdminUser[]>;
}

export async function updateUserStatus(token: string, id: string, status: string): Promise<AdminUser> {
  const response = await fetch(`${API_URL}/users/${id}/status`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) throw new Error('UPDATE_FAILED');
  return response.json() as Promise<AdminUser>;
}

export interface Product {
  id: string;
  category: string;
  name: string;
  ncm: string;
  cest: string | null;
  ivaSt: string | null;
  packaging: string;
  price: number | null;
  priceWithTax: number | null;
  shelfLife: string | null;
  registrationNumber: string | null;
  gtin: string;
  gpc: string | null;
  descriptionPt: string | null;
  descriptionEs: string | null;
  imageUrl: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export async function productsRequest(token: string): Promise<Product[]> {
  const response = await fetch(`${API_URL}/products`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('FETCH_FAILED');
  return response.json() as Promise<Product[]>;
}

export async function adminProductsRequest(token: string): Promise<Product[]> {
  const response = await fetch(`${API_URL}/products/admin/all`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('FETCH_FAILED');
  return response.json() as Promise<Product[]>;
}

export async function updateProduct(
  token: string,
  id: string,
  data: {
    descriptionPt?: string | null;
    descriptionEs?: string | null;
    imageUrl?: string | null;
    status?: string;
    price?: number | null;
    priceWithTax?: number | null;
  },
): Promise<Product> {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('UPDATE_FAILED');
  return response.json() as Promise<Product>;
}

export async function createProduct(
  token: string,
  data: {
    category: string;
    name: string;
    ncm?: string;
    packaging?: string;
    gtin?: string;
    price?: number | null;
    priceWithTax?: number | null;
    descriptionPt?: string | null;
    descriptionEs?: string | null;
    imageUrl?: string | null;
  },
): Promise<Product> {
  const response = await fetch(`${API_URL}/products`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ message: 'CREATE_FAILED' }));
    throw new Error(err.message ?? 'CREATE_FAILED');
  }
  return response.json() as Promise<Product>;
}

export interface CurrencySettings {
  mode: 'AUTO_BDE' | 'MANUAL_EUR' | 'BRL';
  displayCurrency: 'EUR' | 'BRL';
  brlToEurRate: number;
  sourceName: string | null;
  sourceDate: string | null;
  sourceUrl: string | null;
  fetchedAt: string | null;
  updatedAt: string;
}

export async function currencySettingsRequest(token: string): Promise<CurrencySettings> {
  const response = await fetch(`${API_URL}/settings/currency`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('FETCH_FAILED');
  return response.json() as Promise<CurrencySettings>;
}

export interface CartProduct {
  id: string;
  name: string;
  category: string;
  gtin: string;
  imageUrl: string | null;
  price: number | null;
  priceWithTax: number | null;
}

export interface CartItem {
  id: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  product: CartProduct;
}

export interface CartOrder {
  id: string;
  code: string;
  status: string;
  estimatedTotal: number;
  createdAt: string;
  items: CartItem[];
}

export async function cartRequest(token: string): Promise<{ order: CartOrder | null }> {
  const response = await fetch(`${API_URL}/cart`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('FETCH_FAILED');
  return response.json() as Promise<{ order: CartOrder | null }>;
}

export async function addToCart(token: string, productId: string, quantity = 1): Promise<{ order: CartOrder | null }> {
  const response = await fetch(`${API_URL}/cart/items`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, quantity }),
  });
  if (!response.ok) throw new Error('CART_FAILED');
  return response.json() as Promise<{ order: CartOrder | null }>;
}

export async function updateCartItem(token: string, itemId: string, quantity: number): Promise<{ order: CartOrder | null }> {
  const response = await fetch(`${API_URL}/cart/items/${itemId}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity }),
  });
  if (!response.ok) throw new Error('CART_FAILED');
  return response.json() as Promise<{ order: CartOrder | null }>;
}

export async function removeCartItem(token: string, itemId: string): Promise<{ order: CartOrder | null }> {
  const response = await fetch(`${API_URL}/cart/items/${itemId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('CART_FAILED');
  return response.json() as Promise<{ order: CartOrder | null }>;
}

export async function checkoutCart(token: string): Promise<CartOrder> {
  const response = await fetch(`${API_URL}/cart/checkout`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ message: 'CHECKOUT_FAILED' }));
    throw new Error(err.message ?? 'CHECKOUT_FAILED');
  }
  return response.json() as Promise<CartOrder>;
}

export async function adminDocumentsRequest(
  token: string,
  filters?: { type?: string; productId?: string },
): Promise<Document[]> {
  const params = new URLSearchParams();
  if (filters?.type) params.set('type', filters.type);
  if (filters?.productId) params.set('productId', filters.productId);
  const url = `${API_URL}/documents${params.toString() ? `?${params.toString()}` : ''}`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('FETCH_FAILED');
  return response.json() as Promise<Document[]>;
}

export async function updateCurrencySettings(
  token: string,
  data: { mode: CurrencySettings['mode']; manualBrlToEurRate?: number | null },
): Promise<CurrencySettings> {
  const response = await fetch(`${API_URL}/settings/currency`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('UPDATE_FAILED');
  return response.json() as Promise<CurrencySettings>;
}

export async function refreshCurrencySettings(token: string): Promise<CurrencySettings> {
  const response = await fetch(`${API_URL}/settings/currency/refresh`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('UPDATE_FAILED');
  return response.json() as Promise<CurrencySettings>;
}

export interface DocOperationResult {
  document: Document;
  archivedPrevious: { id: string; name: string } | null;
}

export async function adminUploadDocument(
  token: string,
  data: { productId: string; type: string; name: string; file: File },
): Promise<DocOperationResult> {
  const form = new FormData();
  form.append('file', data.file);
  form.append('productId', data.productId);
  form.append('type', data.type);
  form.append('name', data.name);
  const response = await fetch(`${API_URL}/documents/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ message: 'UPLOAD_FAILED' }));
    throw new Error((err as { message?: string }).message ?? 'UPLOAD_FAILED');
  }
  return response.json() as Promise<DocOperationResult>;
}

export async function adminUpdateDocument(
  token: string,
  id: string,
  data: { status: string },
): Promise<DocOperationResult> {
  const response = await fetch(`${API_URL}/documents/${id}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ message: 'UPDATE_FAILED' }));
    throw new Error((err as { message?: string }).message ?? 'UPDATE_FAILED');
  }
  return response.json() as Promise<DocOperationResult>;
}
