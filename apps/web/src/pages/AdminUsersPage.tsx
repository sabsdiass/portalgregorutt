import { FormEvent, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../auth/AuthContext';
import {
  AdminUserRow,
  AdminUserDetail,
  adminUsersRequest,
  adminUserActivate,
  adminUserDisable,
  adminUserUpdate,
  adminUserDetailRequest,
} from '../api/client';
import { AdminLayout } from './AdminLayout';

const STATUS_OPTIONS = ['', 'PENDING', 'ACTIVE', 'DISABLED', 'ARCHIVED'];
const ROLE_OPTIONS = ['', 'CLIENTE', 'COMERCIAL', 'ADMIN'];

export function AdminUsersPage() {
  const { t } = useTranslation();
  const { token, user: currentUser } = useAuth();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [updating, setUpdating] = useState<string | null>(null);
  const [editing, setEditing] = useState<AdminUserRow | null>(null);
  const [viewing, setViewing] = useState<AdminUserDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState<string | null>(null);

  async function loadUsers(params?: { status?: string; role?: string; q?: string }) {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const rows = await adminUsersRequest(token, params ?? {
        status: statusFilter || undefined,
        role: roleFilter || undefined,
        q: search || undefined,
      });
      setUsers(rows);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setStatusFilter('');
    setRoleFilter('');
    setSearch('');
    loadUsers({});
  }

  useEffect(() => { loadUsers(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [token]);

  async function handleView(id: string) {
    if (!token) return;
    setLoadingDetail(id);
    try {
      const detail = await adminUserDetailRequest(token, id);
      setViewing(detail);
    } catch { /* ignore */ }
    finally { setLoadingDetail(null); }
  }

  async function handleActivate(id: string) {
    if (!token) return;
    setUpdating(id);
    try {
      await adminUserActivate(token, id);
      await loadUsers();
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setUpdating(null);
    }
  }

  async function handleDisable(id: string) {
    if (!token) return;
    setUpdating(id);
    try {
      await adminUserDisable(token, id);
      await loadUsers();
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setUpdating(null);
    }
  }

  return (
    <AdminLayout title={t('usuarios')}>
      <section className="page-heading">
        <h2>{t('adminUsersTitle')}</h2>
        <p>{t('adminUsersSubtitle')}</p>
      </section>

      <form onSubmit={(e) => { e.preventDefault(); loadUsers(); }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end', marginTop: 20, padding: '14px 16px', background: '#f9fafb', border: '1px solid #e9edf3', borderRadius: 10 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 140px', minWidth: 120 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('userStatus')}</span>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, background: '#fff', outline: 'none' }}>
              {STATUS_OPTIONS.map((s) => (
                <option key={s || 'all'} value={s}>{s || t('all')}</option>
              ))}
            </select>
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 140px', minWidth: 120 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('userRole')}</span>
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, background: '#fff', outline: 'none' }}>
              {ROLE_OPTIONS.map((r) => (
                <option key={r || 'all'} value={r}>{r || t('all')}</option>
              ))}
            </select>
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '2 1 180px', minWidth: 160 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t('search')}</span>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="email / nombre" style={{ padding: '6px 10px', border: '1px solid #d0d5dd', borderRadius: 7, fontSize: 13, outline: 'none' }} />
          </label>
          <button type="submit" className="btn-primary btn-row-sm" style={{ alignSelf: 'flex-end', marginBottom: 1 }}>{t('apply')}</button>
          {(statusFilter || roleFilter || search) && (
            <button type="button" className="btn-secondary btn-row-sm" onClick={handleClear} style={{ alignSelf: 'flex-end', marginBottom: 1 }}>{t('clearFilters')}</button>
          )}
        </div>
      </form>

      <div>
        {loading && <p>{t('loading')}</p>}
        {error && <p className="alert alert-error">{error}</p>}
        {!loading && !error && users.length === 0 && <p>{t('noData')}</p>}
        {!loading && !error && users.length > 0 && (
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('userName')}</th>
                <th>{t('email')}</th>
                <th>{t('userRole')}</th>
                <th>Tipo</th>
                <th>País</th>
                <th>{t('client')}</th>
                <th>{t('userStatus')}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isSelf = u.id === currentUser?.id;
                const canManage = currentUser?.role === 'ADMIN' || (currentUser?.role === 'COMERCIAL' && u.role === 'CLIENTE');
                return (
                  <tr key={u.id}>
                    <td><strong>{u.name}</strong></td>
                    <td className="text-muted">{u.email}</td>
                    <td><span className="type-badge">{u.role}</span></td>
                    <td>{u.personType === 'COMPANY' ? 'PJ' : 'PF'}</td>
                    <td>{u.countryCode}</td>
                    <td>{u.client?.businessName ?? '—'}</td>
                    <td><span className={`status-badge status-${u.status}`}>{u.status}</span></td>
                    <td>
                      <div className="row-actions">
                        <button className="btn-ghost btn-row-sm" disabled={loadingDetail === u.id} onClick={() => handleView(u.id)}>
                          {t('view')}
                        </button>
                        {canManage && !isSelf && u.status !== 'ACTIVE' && (
                          <button className="btn-success btn-row-sm" disabled={updating === u.id} onClick={() => handleActivate(u.id)}>
                            {t('activate')}
                          </button>
                        )}
                        {canManage && !isSelf && u.status === 'ACTIVE' && (
                          <button className="btn-danger btn-row-sm" disabled={updating === u.id} onClick={() => handleDisable(u.id)}>
                            {t('disable')}
                          </button>
                        )}
                        {canManage && (
                          <button className="btn-ghost btn-row-sm" onClick={() => setEditing(u)}>
                            {t('edit')}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <EditModal
          user={editing}
          isSuperAdmin={currentUser?.role === 'ADMIN'}
          onClose={() => setEditing(null)}
          onSaved={async () => { setEditing(null); await loadUsers(); }}
        />
      )}
      {viewing && (
        <UserDetailModal user={viewing} onClose={() => setViewing(null)} />
      )}
    </AdminLayout>
  );
}

interface EditModalProps {
  user: AdminUserRow;
  isSuperAdmin: boolean;
  onClose: () => void;
  onSaved: () => void;
}

function EditModal({ user, isSuperAdmin, onClose, onSaved }: EditModalProps) {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [mobilePhone, setMobilePhone] = useState(user.mobilePhone ?? '');
  const [role, setRole] = useState(user.role);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    setError(null);
    try {
      const data: { firstName?: string; lastName?: string; mobilePhone?: string; role?: typeof user.role } = {};
      if (firstName !== user.firstName) data.firstName = firstName;
      if (lastName !== user.lastName) data.lastName = lastName;
      if (mobilePhone !== (user.mobilePhone ?? '')) data.mobilePhone = mobilePhone;
      if (isSuperAdmin && role !== user.role) data.role = role;
      if (Object.keys(data).length === 0) {
        onClose();
        return;
      }
      await adminUserUpdate(token, user.id, data);
      onSaved();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal-card app-form" onClick={(e) => e.stopPropagation()} onSubmit={onSubmit}>
        <h3>{t('editUser')}: {user.email}</h3>
        <label>{t('firstName')}<input value={firstName} onChange={(e) => setFirstName(e.target.value)} required /></label>
        <label>{t('lastName')}<input value={lastName} onChange={(e) => setLastName(e.target.value)} required /></label>
        <label>{t('mobilePhone')}<input value={mobilePhone} onChange={(e) => setMobilePhone(e.target.value)} /></label>
        {isSuperAdmin && (
          <label>{t('userRole')}
            <select value={role} onChange={(e) => setRole(e.target.value as typeof role)}>
              <option value="CLIENTE">CLIENTE</option>
              <option value="COMERCIAL">COMERCIAL</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </label>
        )}
        {error && <p className="alert alert-error">{error}</p>}
        <div className="app-form-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>{t('cancel')}</button>
          <button type="submit" className="btn-primary" disabled={saving}>{saving ? '...' : t('save')}</button>
        </div>
      </form>
    </div>
  );
}

function UserDetailModal({ user, onClose }: { user: AdminUserDetail; onClose: () => void }) {
  const { t } = useTranslation();
  const orders = user.client?.orders ?? [];
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ width: 'min(100%, 620px)', maxHeight: 'calc(100vh - 48px)', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>{user.name}</h3>
          <button className="btn-ghost btn-row-sm" onClick={onClose}>{t('cancel')}</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 13, color: '#344054' }}>
          <div><span style={{ color: '#667085', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>{t('email')}</span><p style={{ margin: '2px 0 0' }}>{user.email}</p></div>
          <div><span style={{ color: '#667085', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>{t('userRole')}</span><p style={{ margin: '2px 0 0' }}><span className="type-badge">{user.role}</span></p></div>
          <div><span style={{ color: '#667085', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>{t('userStatus')}</span><p style={{ margin: '2px 0 0' }}><span className={`status-badge status-${user.status}`}>{user.status}</span></p></div>
          <div><span style={{ color: '#667085', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>{t('mobilePhone')}</span><p style={{ margin: '2px 0 0' }}>{user.mobilePhone ?? '—'}</p></div>
          {user.client && <div style={{ gridColumn: '1 / -1' }}><span style={{ color: '#667085', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>{t('client')}</span><p style={{ margin: '2px 0 0' }}>{user.client.businessName}</p></div>}
        </div>
        <div style={{ borderTop: '1px solid #e6e8ee', paddingTop: 14 }}>
          <strong style={{ fontSize: 14, display: 'block', marginBottom: 10 }}>{t('pedidos')} ({orders.length})</strong>
          {orders.length === 0 ? (
            <p style={{ color: '#667085', fontSize: 13 }}>{t('noData')}</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('orderCode')}</th>
                  <th>{t('orderStatus')}</th>
                  <th>{t('orderDate')}</th>
                  <th>{t('orderTotal')}</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.code}</strong></td>
                    <td><span className={`status-badge status-${o.status}`}>{o.status}</span></td>
                    <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td>R$ {o.estimatedTotal.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
