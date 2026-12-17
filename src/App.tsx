import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from '@/contexts/AuthContext';
import { ConsentProvider } from '@/contexts/ConsentContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { CookieConsentBanner } from '@/components/CookieConsentBanner';
import { PwaManager } from '@/components/PwaManager';
import { Layout } from '@/components/Layout';

const HomePage = lazy(() => import('@/pages/HomePage').then((module) => ({ default: module.HomePage })));
const WorkPage = lazy(() => import('@/pages/WorkPage').then((module) => ({ default: module.WorkPage })));
const ServicesPage = lazy(() => import('@/pages/ServicesPage').then((module) => ({ default: module.ServicesPage })));
const StoriesPage = lazy(() => import('@/pages/StoriesPage').then((module) => ({ default: module.StoriesPage })));
const StoryDetailPage = lazy(() => import('@/pages/StoryDetailPage').then((module) => ({ default: module.StoryDetailPage })));
const PublicProjectStoryPage = lazy(() => import('@/pages/PublicProjectStoryPage').then((module) => ({ default: module.PublicProjectStoryPage })));
const FilmsPage = lazy(() => import('@/pages/FilmsPage').then((module) => ({ default: module.FilmsPage })));
const AboutPage = lazy(() => import('@/pages/AboutPage').then((module) => ({ default: module.AboutPage })));
const ContactPage = lazy(() => import('@/pages/ContactPage').then((module) => ({ default: module.ContactPage })));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })));

const PrivacyPolicyPage = lazy(() => import('@/pages/legal/PrivacyPolicyPage').then((module) => ({ default: module.PrivacyPolicyPage })));
const CookiePolicyPage = lazy(() => import('@/pages/legal/CookiePolicyPage').then((module) => ({ default: module.CookiePolicyPage })));
const PrivacyCenterPage = lazy(() => import('@/pages/legal/PrivacyCenterPage').then((module) => ({ default: module.PrivacyCenterPage })));
const PrivacyRequestsPage = lazy(() => import('@/pages/legal/PrivacyRequestsPage').then((module) => ({ default: module.PrivacyRequestsPage })));
const GrievanceRedressalPage = lazy(() => import('@/pages/legal/GrievanceRedressalPage').then((module) => ({ default: module.GrievanceRedressalPage })));

const PortalLoginPage = lazy(() => import('@/pages/portal/PortalLoginPage').then((module) => ({ default: module.PortalLoginPage })));
const SetPasswordPage = lazy(() => import('@/pages/auth/SetPasswordPage').then((module) => ({ default: module.SetPasswordPage })));
const PortalForgotPasswordPage = lazy(() => import('@/pages/portal/PortalForgotPasswordPage').then((module) => ({ default: module.PortalForgotPasswordPage })));
const PortalDashboardPage = lazy(() => import('@/pages/portal/PortalDashboardPage').then((module) => ({ default: module.PortalDashboardPage })));
const PortalEventsPage = lazy(() => import('@/pages/portal/PortalEventsPage').then((module) => ({ default: module.PortalEventsPage })));
const PortalGalleriesPage = lazy(() => import('@/pages/portal/PortalGalleriesPage').then((module) => ({ default: module.PortalGalleriesPage })));
const PortalGalleryDetailPage = lazy(() => import('@/pages/portal/PortalGalleryDetailPage').then((module) => ({ default: module.PortalGalleryDetailPage })));
const PortalDownloadsPage = lazy(() => import('@/pages/portal/PortalDownloadsPage').then((module) => ({ default: module.PortalDownloadsPage })));
const PortalSettingsPage = lazy(() => import('@/pages/portal/PortalSettingsPage').then((module) => ({ default: module.PortalSettingsPage })));

const AdminLoginPage = lazy(() => import('@/pages/admin/AdminLoginPage').then((module) => ({ default: module.AdminLoginPage })));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage').then((module) => ({ default: module.AdminDashboardPage })));
const AdminBookingsPage = lazy(() => import('@/pages/admin/AdminBookingsPage').then((module) => ({ default: module.AdminBookingsPage })));
const AdminCalendarPage = lazy(() => import('@/pages/admin/AdminCalendarPage').then((module) => ({ default: module.AdminCalendarPage })));
const AdminClientsPage = lazy(() => import('@/pages/admin/AdminClientsPage').then((module) => ({ default: module.AdminClientsPage })));
const AdminProjectsPage = lazy(() => import('@/pages/admin/AdminProjectsPage').then((module) => ({ default: module.AdminProjectsPage })));
const AdminGalleriesPage = lazy(() => import('@/pages/admin/AdminGalleriesPage').then((module) => ({ default: module.AdminGalleriesPage })));
const AdminMediaPage = lazy(() => import('@/pages/admin/AdminMediaPage').then((module) => ({ default: module.AdminMediaPage })));
const AdminDeliveriesPage = lazy(() => import('@/pages/admin/AdminDeliveriesPage').then((module) => ({ default: module.AdminDeliveriesPage })));
const AdminPrivacyIncidentsPage = lazy(() => import('@/pages/admin/AdminPrivacyIncidentsPage').then((module) => ({ default: module.AdminPrivacyIncidentsPage })));
const AdminConsentsPage = lazy(() => import('@/pages/admin/AdminConsentsPage').then((module) => ({ default: module.AdminConsentsPage })));
const AdminDataRequestsPage = lazy(() => import('@/pages/admin/AdminDataRequestsPage').then((module) => ({ default: module.AdminDataRequestsPage })));
const AdminSettingsPage = lazy(() => import('@/pages/admin/AdminSettingsPage').then((module) => ({ default: module.AdminSettingsPage })));

function PageLoading() {
  return <div className="fvx-route-loading" role="status" aria-live="polite">FRAMVIX <span>Loading experience</span></div>;
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <ConsentProvider>
          <BrowserRouter>
            <Suspense fallback={<PageLoading />}>
              <Routes>
                <Route element={<Layout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/work" element={<WorkPage />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/stories" element={<StoriesPage />} />
                  <Route path="/stories/project/:slug" element={<PublicProjectStoryPage />} />
                  <Route path="/stories/:slug" element={<StoryDetailPage />} />
                  <Route path="/films" element={<FilmsPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                  <Route path="/cookie-policy" element={<CookiePolicyPage />} />
                  <Route path="/privacy-center" element={<PrivacyCenterPage />} />
                  <Route path="/privacy-requests" element={<PrivacyRequestsPage />} />
                  <Route path="/grievance-redressal" element={<GrievanceRedressalPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                <Route path="/auth/set-password" element={<SetPasswordPage />} />
                <Route path="/portal/login" element={<PortalLoginPage />} />
                <Route path="/portal/forgot-password" element={<PortalForgotPasswordPage />} />
                <Route path="/portal/dashboard" element={<ProtectedRoute allowedRoles={['CLIENT']} redirectTo="/portal/login"><PortalDashboardPage /></ProtectedRoute>} />
                <Route path="/portal/my-events" element={<ProtectedRoute allowedRoles={['CLIENT']} redirectTo="/portal/login"><PortalEventsPage /></ProtectedRoute>} />
                <Route path="/portal/galleries" element={<ProtectedRoute allowedRoles={['CLIENT']} redirectTo="/portal/login"><PortalGalleriesPage /></ProtectedRoute>} />
                <Route path="/portal/gallery/:id" element={<ProtectedRoute allowedRoles={['CLIENT']} redirectTo="/portal/login"><PortalGalleryDetailPage /></ProtectedRoute>} />
                <Route path="/portal/downloads" element={<ProtectedRoute allowedRoles={['CLIENT']} redirectTo="/portal/login"><PortalDownloadsPage /></ProtectedRoute>} />
                <Route path="/portal/settings" element={<ProtectedRoute allowedRoles={['CLIENT']} redirectTo="/portal/login"><PortalSettingsPage /></ProtectedRoute>} />

                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login"><AdminDashboardPage /></ProtectedRoute>} />
                <Route path="/admin/bookings" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login"><AdminBookingsPage /></ProtectedRoute>} />
                <Route path="/admin/calendar" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login"><AdminCalendarPage /></ProtectedRoute>} />
                <Route path="/admin/clients" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login"><AdminClientsPage /></ProtectedRoute>} />
                <Route path="/admin/projects" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login"><AdminProjectsPage /></ProtectedRoute>} />
                <Route path="/admin/galleries" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login"><AdminGalleriesPage /></ProtectedRoute>} />
                <Route path="/admin/media" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login"><AdminMediaPage /></ProtectedRoute>} />
                <Route path="/admin/deliveries" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login"><AdminDeliveriesPage /></ProtectedRoute>} />
                <Route path="/admin/privacy" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login"><AdminPrivacyIncidentsPage /></ProtectedRoute>} />
                <Route path="/admin/consents" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login"><AdminConsentsPage /></ProtectedRoute>} />
                <Route path="/admin/data-requests" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login"><AdminDataRequestsPage /></ProtectedRoute>} />
                <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login"><AdminSettingsPage /></ProtectedRoute>} />
              </Routes>
            </Suspense>
            <CookieConsentBanner />
            <PwaManager />
          </BrowserRouter>
        </ConsentProvider>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
