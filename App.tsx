import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation, Outlet, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';

// Public Pages
import HomePage from './pages/Home';
import AboutPage from './pages/About';
import ServicesPage from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import ContactPage from './pages/Contact';
import FaqPage from './pages/FAQ';
import ResourcesPage from './pages/Resources';
import IntakePage from './pages/Intake';

// Admin Pages
import Login from './pages/Admin/Login';
import { DashboardLayout, DashboardOverview } from './pages/Admin/Dashboard';
import PagesManagement from './pages/Admin/PagesManagement';
import ServicesManagement from './pages/Admin/ServicesManagement';
import SettingsPage from './pages/Admin/Settings';

// Context Providers
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

// Wrapper for public routes to apply the main site Layout (Navbar/Footer)
const PublicLayout = () => (
  <Layout>
    <Outlet />
  </Layout>
);

const App = () => {
  return (
    <AuthProvider>
      <DataProvider>
        <HashRouter>
          <ScrollToTop />
          <Routes>
            {/* Public Website Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/services/:id" element={<ServiceDetail />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/intake" element={<IntakePage />} />
            </Route>

            {/* Admin Portal Routes */}
            <Route path="/admin/login" element={<Login />} />
            
            <Route path="/admin" element={<DashboardLayout />}>
              {/* Redirect /admin to /admin/dashboard */}
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<DashboardOverview />} />
              <Route path="pages" element={<PagesManagement />} />
              <Route path="services" element={<ServicesManagement />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>

          </Routes>
        </HashRouter>
      </DataProvider>
    </AuthProvider>
  );
};

export default App;