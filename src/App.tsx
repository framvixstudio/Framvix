import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from '@/contexts/AuthContext';
import { ConsentProvider } from '@/contexts/ConsentContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { CookieConsentBanner } from '@/components/CookieConsentBanner';
import { PwaManager } from '@/components/PwaManager';
import { Layout } from '@/components/Layout';

const HomePage = lazy(() => import('@/pages/HomePage').then(m => ({ default:m.HomePage })));
const WorkPage = lazy(() => import('@/pages/WorkPage').then(m => ({ default:m.WorkPage })));
const StoriesPage = lazy(() => import('@/pages/StoriesPage').then(m => ({ default:m.StoriesPage })));
const StoryDetailPage = lazy(() => import('@/pages/StoryDetailPage').then(m => ({ default:m.StoryDetailPage })));
const PublicProjectStoryPage = lazy(() => import('@/pages/PublicProjectStoryPage').then(m => ({ default:m.PublicProjectStoryPage })));
const FilmsPage = lazy(() => import('@/pages/FilmsPage').then(m => ({ default:m.FilmsPage })));
const ServicesPage = lazy(() => import('@/pages/ServicesPage').then(m => ({ default:m.ServicesPage })));
const AboutPage = lazy(() => import('@/pages/AboutPage').then(m => ({ default:m.AboutPage })));
const ContactPage = lazy(() => import('@/pages/ContactPage').then(m => ({ default:m.ContactPage })));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then(m => ({ default:m.NotFoundPage })));
const PrivacyPolicyPage = lazy(() => import('@/pages/legal/PrivacyPolicyPage').then(m => ({ default:m.PrivacyPolicyPage })));
const CookiePolicyPage = lazy(() => import('@/pages/legal/CookiePolicyPage').then(m => ({ default:m.CookiePolicyPage })));
const PrivacyCenterPage = lazy(() => import('@/pages/legal/PrivacyCenterPage').then(m => ({ default:m.PrivacyCenterPage })));
const PrivacyRequestsPage = lazy(() => import('@/pages/legal/PrivacyRequestsPage').then(m => ({ default:m.PrivacyRequestsPage })));
const GrievanceRedressalPage = lazy(() => import('@/pages/legal/GrievanceRedressalPage').then(m => ({ default:m.GrievanceRedressalPage })));
const PortalLoginPage = lazy(() => import('@/pages/portal/PortalLoginPage').then(m => ({ default:m.PortalLoginPage })));
const SetPasswordPage = lazy(() => import('@/pages/auth/SetPasswordPage').then(m => ({ default:m.SetPasswordPage })));
const PortalForgotPasswordPage = lazy(() => import('@/pages/portal/PortalForgotPasswordPage').then(m => ({ default:m.PortalForgotPasswordPage })));
const PortalDashboardPage = lazy(() => import('@/pages/portal/PortalDashboardPage').then(m => ({ default:m.PortalDashboardPage })));
const PortalEventsPage = lazy(() => import('@/pages/portal/PortalEventsPage').then(m => ({ default:m.PortalEventsPage })));
const PortalGalleriesPage = lazy(() => import('@/pages/portal/PortalGalleriesPage').then(m => ({ default:m.PortalGalleriesPage })));
const PortalGalleryDetailPage = lazy(() => import('@/pages/portal/PortalGalleryDetailPage').then(m => ({ default:m.PortalGalleryDetailPage })));
const PortalDownloadsPage = lazy(() => import('@/pages/portal/PortalDownloadsPage').then(m => ({ default:m.PortalDownloadsPage })));
const PortalSettingsPage = lazy(() => import('@/pages/portal/PortalSettingsPage').then(m => ({ default:m.PortalSettingsPage })));
const AdminLoginPage = lazy(() => import('@/pages/admin/AdminLoginPage').then(m => ({ default:m.AdminLoginPage })));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage').then(m => ({ default:m.AdminDashboardPage })));
const AdminBookingsPage = lazy(() => import('@/pages/admin/AdminBookingsPage').then(m => ({ default:m.AdminBookingsPage })));
const AdminCalendarPage = lazy(() => import('@/pages/admin/AdminCalendarPage').then(m => ({ default:m.AdminCalendarPage })));
const AdminClientsPage = lazy(() => import('@/pages/admin/AdminClientsPage').then(m => ({ default:m.AdminClientsPage })));
const AdminProjectsPage = lazy(() => import('@/pages/admin/AdminProjectsPage').then(m => ({ default:m.AdminProjectsPage })));
const AdminGalleriesPage = lazy(() => import('@/pages/admin/AdminGalleriesPage').then(m => ({ default:m.AdminGalleriesPage })));
const AdminMediaPage = lazy(() => import('@/pages/admin/AdminMediaPage').then(m => ({ default:m.AdminMediaPage })));
const AdminDeliveriesPage = lazy(() => import('@/pages/admin/AdminDeliveriesPage').then(m => ({ default:m.AdminDeliveriesPage })));
const AdminPrivacyIncidentsPage = lazy(() => import('@/pages/admin/AdminPrivacyIncidentsPage').then(m => ({ default:m.AdminPrivacyIncidentsPage })));
const AdminConsentsPage = lazy(() => import('@/pages/admin/AdminConsentsPage').then(m => ({ default:m.AdminConsentsPage })));
const AdminDataRequestsPage = lazy(() => import('@/pages/admin/AdminDataRequestsPage').then(m => ({ default:m.AdminDataRequestsPage })));
const AdminSettingsPage = lazy(() => import('@/pages/admin/AdminSettingsPage').then(m => ({ default:m.AdminSettingsPage })));

function LoadingView() {
  return <div className="grid min-h-screen place-items-center bg-[#0b0b0c] text-[10px] font-bold uppercase tracking-[.2em] text-white/50">Loading FRAMVIX…</div>;
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <ConsentProvider>
          <BrowserRouter>
            <Suspense fallback={<LoadingView />}>
              <Routes>
                <Route element={<Layout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/work" element={<WorkPage />} />
                  <Route path="/stories" element={<StoriesPage />} />
                  <Route path="/stories/project/:slug" element={<PublicProjectStoryPage />} />
                  <Route path="/stories/:slug" element={<StoryDetailPage />} />
                  <Route path="/films" element={<FilmsPage />} />
                  <Route path="/services" element={<ServicesPage />} />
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
                <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN','STAFF']} redirectTo="/admin/login"><AdminDashboardPage /></ProtectedRoute>} />
                <Route path="/admin/bookings" element={<ProtectedRoute allowedRoles={['ADMIN','STAFF']} redirectTo="/admin/login"><AdminBookingsPage /></ProtectedRoute>} />
                <Route path="/admin/calendar" element={<ProtectedRoute allowedRoles={['ADMIN','STAFF']} redirectTo="/admin/login"><AdminCalendarPage /></ProtectedRoute>} />
                <Route path="/admin/clients" element={<ProtectedRoute allowedRoles={['ADMIN','STAFF']} redirectTo="/admin/login"><AdminClientsPage /></ProtectedRoute>} />
                <Route path="/admin/projects" element={<ProtectedRoute allowedRoles={['ADMIN','STAFF']} redirectTo="/admin/login"><AdminProjectsPage /></ProtectedRoute>} />
                <Route path="/admin/galleries" element={<ProtectedRoute allowedRoles={['ADMIN','STAFF']} redirectTo="/admin/login"><AdminGalleriesPage /></ProtectedRoute>} />
                <Route path="/admin/media" element={<ProtectedRoute allowedRoles={['ADMIN','STAFF']} redirectTo="/admin/login"><AdminMediaPage /></ProtectedRoute>} />
                <Route path="/admin/deliveries" element={<ProtectedRoute allowedRoles={['ADMIN','STAFF']} redirectTo="/admin/login"><AdminDeliveriesPage /></ProtectedRoute>} />
                <Route path="/admin/privacy" element={<ProtectedRoute allowedRoles={['ADMIN','STAFF']} redirectTo="/admin/login"><AdminPrivacyIncidentsPage /></ProtectedRoute>} />
                <Route path="/admin/consents" element={<ProtectedRoute allowedRoles={['ADMIN','STAFF']} redirectTo="/admin/login"><AdminConsentsPage /></ProtectedRoute>} />
                <Route path="/admin/data-requests" element={<ProtectedRoute allowedRoles={['ADMIN','STAFF']} redirectTo="/admin/login"><AdminDataRequestsPage /></ProtectedRoute>} />
                <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={['ADMIN','STAFF']} redirectTo="/admin/login"><AdminSettingsPage /></ProtectedRoute>} />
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
