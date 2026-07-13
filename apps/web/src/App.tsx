import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminOrdersPage } from './pages/AdminOrdersPage';
import { AdminNewsPage } from './pages/AdminNewsPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { AdminCatalogPage } from './pages/AdminCatalogPage';
import { AdminCurrencySettingsPage } from './pages/AdminCurrencySettingsPage';
import { AdminDocumentsPage } from './pages/AdminDocumentsPage';
import { ClientDashboard } from './pages/ClientDashboard';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { ProfilePage } from './pages/ProfilePage';
import { NotificationsPage } from './pages/NotificationsPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';
import { OrdersPage } from './pages/OrdersPage';
import { OrderDetailPage } from './pages/OrderDetailPage';
import { FdsPage } from './pages/FdsPage';
import { BulletinPage } from './pages/BulletinPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { NewsPage } from './pages/NewsPage';
import { CatalogPage } from './pages/CatalogPage';
import { CartPage } from './pages/CartPage';
import { ProtectedRoute } from './routes/ProtectedRoute';

const admin = (element: React.ReactElement) => (
  <ProtectedRoute roles={['ADMIN', 'COMERCIAL']}>{element}</ProtectedRoute>
);

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route path="/portal" element={<ProtectedRoute><ClientDashboard /></ProtectedRoute>} />
      <Route path="/portal/pedidos" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
      <Route path="/portal/pedidos/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
      <Route path="/portal/fds" element={<ProtectedRoute><FdsPage /></ProtectedRoute>} />
      <Route path="/portal/boletim" element={<ProtectedRoute><BulletinPage /></ProtectedRoute>} />
      <Route path="/portal/documentos" element={<ProtectedRoute><DocumentsPage /></ProtectedRoute>} />
      <Route path="/portal/novidades" element={<ProtectedRoute><NewsPage /></ProtectedRoute>} />
      <Route path="/portal/catalogo" element={<ProtectedRoute><CatalogPage /></ProtectedRoute>} />
      <Route path="/portal/carrinho" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
      <Route path="/portal/perfil" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/portal/notificaciones" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />

      <Route path="/admin" element={admin(<AdminDashboard />)} />
      <Route path="/admin/pedidos" element={admin(<AdminOrdersPage />)} />
      <Route path="/admin/pedidos/:id" element={admin(<OrderDetailPage />)} />
      <Route path="/admin/noticias" element={admin(<AdminNewsPage />)} />
      <Route path="/admin/usuarios" element={admin(<AdminUsersPage />)} />
      <Route path="/admin/catalogo" element={admin(<AdminCatalogPage />)} />
      <Route path="/admin/documentos" element={admin(<AdminDocumentsPage />)} />
      <Route path="/admin/configuracion" element={admin(<AdminCurrencySettingsPage />)} />
      <Route path="/admin/perfil" element={admin(<ProfilePage />)} />
      <Route path="/admin/notificaciones" element={admin(<NotificationsPage />)} />

      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="*" element={<Navigate to="/portal" replace />} />
    </Routes>
  );
}
