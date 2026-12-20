import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from '@/contexts/AuthContext';
import { ConsentProvider } from '@/contexts/ConsentContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { CookieConsentBanner } from '@/components/CookieConsentBanner';
import { PwaManager } from '@/components/PwaManager';
import { Layout } from '@/components/Layout';

// Public Website
import { HomePage } from '@/pages/HomePage';
import { WorkPage } from '@/pages/WorkPage';
import { StoriesPage } from '@/pages/StoriesPage';
import { StoryDetailPage } from '@/pages/StoryDetailPage';
import { PublicProjectStoryPage } from '@/pages/PublicProjectStoryPage';
import { FilmsPage } from '@/pages/FilmsPage';
import { AboutPage } from '@/pages/AboutPage';
import { ContactPage } from '@/pages/ContactPage';
import { ReviewsPage } from '@/pages/ReviewsPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

// Privacy & Legal Center
import { PrivacyPolicyPage } from '@/pages/legal/PrivacyPolicyPage';
import { CookiePolicyPage } from '@/pages/legal/CookiePolicyPage';
import { PrivacyCenterPage } from '@/pages/legal/PrivacyCenterPage';
import { PrivacyRequestsPage } from '@/pages/legal/PrivacyRequestsPage';
import { GrievanceRedressalPage } from '@/pages/legal/GrievanceRedressalPage';

// Client Portal
import { PortalLoginPage } from '@/pages/portal/PortalLoginPage';
import { SetPasswordPage } from '@/pages/auth/SetPasswordPage';
import { PortalForgotPasswordPage } from '@/pages/portal/PortalForgotPasswordPage';
import { PortalDashboardPage } from '@/pages/portal/PortalDashboardPage';
import { PortalEventsPage } from '@/pages/portal/PortalEventsPage';
import { PortalGalleriesPage } from '@/pages/portal/PortalGalleriesPage';
import { PortalGalleryDetailPage } from '@/pages/portal/PortalGalleryDetailPage';
import { PortalDownloadsPage } from '@/pages/portal/PortalDownloadsPage';
import { PortalSettingsPage } from '@/pages/portal/PortalSettingsPage';

// Admin Dashboard
import { AdminLoginPage } from '@/pages/admin/AdminLoginPage';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminBookingsPage } from '@/pages/admin/AdminBookingsPage';
import { AdminContentPage } from '@/pages/admin/AdminContentPage';
import { AdminCalendarPage } from '@/pages/admin/AdminCalendarPage';
import { AdminClientsPage } from '@/pages/admin/AdminClientsPage';
import { AdminProjectsPage } from '@/pages/admin/AdminProjectsPage';
import { AdminGalleriesPage } from '@/pages/admin/AdminGalleriesPage';
import { AdminMediaPage } from '@/pages/admin/AdminMediaPage';
import { AdminDeliveriesPage } from '@/pages/admin/AdminDeliveriesPage';
import { AdminPrivacyIncidentsPage } from '@/pages/admin/AdminPrivacyIncidentsPage';
import { AdminConsentsPage } from '@/pages/admin/AdminConsentsPage';
import { AdminDataRequestsPage } from '@/pages/admin/AdminDataRequestsPage';
import { AdminSettingsPage } from '@/pages/admin/AdminSettingsPage';
import { AdminReviewsPage } from '@/pages/admin/AdminReviewsPage';
import { AdminWebsitePage } from '@/pages/admin/AdminWebsitePage';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <ConsentProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Website + Legal Routes */}
              <Route element={<Layout />}>
                <Route path="/" element={window.location.hostname === "admin.framvix.in" ? <Navigate to="/admin/login" replace /> : <HomePage />} />
                <Route path="/work" element={<WorkPage />} />
                <Route path="/stories" element={<StoriesPage />} />
                <Route path="/stories/project/:slug" element={<PublicProjectStoryPage />} />
                <Route path="/stories/:slug" element={<StoryDetailPage />} />
                <Route path="/films" element={<FilmsPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/reviews" element={<ReviewsPage />} />

                <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                <Route path="/cookie-policy" element={<CookiePolicyPage />} />
                <Route path="/privacy-center" element={<PrivacyCenterPage />} />
                <Route path="/privacy-requests" element={<PrivacyRequestsPage />} />
                <Route path="/grievance-redressal" element={<GrievanceRedressalPage />} />
              </Route>

              {/* Invitation and password recovery completion */}
              <Route path="/auth/set-password" element={<SetPasswordPage />} />

              {/* Client Portal Authentication */}
              <Route path="/portal/login" element={<PortalLoginPage />} />
              <Route path="/portal/forgot-password" element={<PortalForgotPasswordPage />} />

              {/* Protected Client Portal Routes */}
              <Route
                path="/portal/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['CLIENT']} redirectTo="/portal/login">
                    <PortalDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal/my-events"
                element={
                  <ProtectedRoute allowedRoles={['CLIENT']} redirectTo="/portal/login">
                    <PortalEventsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal/galleries"
                element={
                  <ProtectedRoute allowedRoles={['CLIENT']} redirectTo="/portal/login">
                    <PortalGalleriesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal/gallery/:id"
                element={
                  <ProtectedRoute allowedRoles={['CLIENT']} redirectTo="/portal/login">
                    <PortalGalleryDetailPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal/downloads"
                element={
                  <ProtectedRoute allowedRoles={['CLIENT']} redirectTo="/portal/login">
                    <PortalDownloadsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal/settings"
                element={
                  <ProtectedRoute allowedRoles={['CLIENT']} redirectTo="/portal/login">
                    <PortalSettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Login */}
              <Route path="/admin/login" element={<AdminLoginPage />} />

              {/* Protected Admin / Staff Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login">
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/bookings"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login">
                    <AdminBookingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/content"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']} redirectTo="/admin/login">
                    <AdminContentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/calendar"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login">
                    <AdminCalendarPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/clients"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login">
                    <AdminClientsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/projects"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login">
                    <AdminProjectsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/galleries"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login">
                    <AdminGalleriesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/media"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login">
                    <AdminMediaPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/deliveries"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login">
                    <AdminDeliveriesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/privacy"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login">
                    <AdminPrivacyIncidentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/consents"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login">
                    <AdminConsentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/data-requests"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login">
                    <AdminDataRequestsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login">
                    <AdminSettingsPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/website"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login">
                    <AdminWebsitePage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/reviews"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login">
                    <AdminReviewsPage />
                  </ProtectedRoute>
                }
              />

              {/* 404 Catch-All inside public layout */}
              <Route element={<Layout />}>
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>

            <CookieConsentBanner />
            <PwaManager />
          </BrowserRouter>
        </ConsentProvider>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
