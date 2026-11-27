import { Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import { AdminAuthProvider } from './admin/useAdminAuth';
import AdminGuard from './admin/AdminGuard';
import AdminShell from './admin/AdminShell';
import Overview from './admin/pages/Overview';
import Appointments from './admin/pages/Appointments';
import ServicesPage from './admin/pages/Services';
import HoursPage from './admin/pages/Hours';
import BlockedPage from './admin/pages/Blocked';
import SettingsPage from './admin/pages/Settings';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route
        path="/admin"
        element={
          <AdminAuthProvider>
            <AdminGuard>
              <AdminShell />
            </AdminGuard>
          </AdminAuthProvider>
        }
      >
        <Route index element={<Overview />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="hours" element={<HoursPage />} />
        <Route path="blocked" element={<BlockedPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
