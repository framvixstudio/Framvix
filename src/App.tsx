import { useEffect } from 'react';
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

// Password recovery for studio accounts
import { SetPasswordPage } from '@/pages/auth/SetPasswordPage';

// Admin Dashboard
import { AdminLoginPage } from '@/pages/admin/AdminLoginPage';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminInquiriesPage } from '@/pages/admin/AdminInquiriesPage';
import { AdminContentPage } from '@/pages/admin/AdminContentPage';
import { AdminPrivacyIncidentsPage } from '@/pages/admin/AdminPrivacyIncidentsPage';
import { AdminDataRequestsPage } from '@/pages/admin/AdminDataRequestsPage';
import { AdminSettingsPage } from '@/pages/admin/AdminSettingsPage';
import { AdminReviewsPage } from '@/pages/admin/AdminReviewsPage';
import { AdminWebsitePage } from '@/pages/admin/AdminWebsitePage';

function LegacyClientHandoff() {
  useEffect(() => {
    window.location.replace('https://lens.framvix.in/client');
  }, []);

  return (
    <main className="grid min-h-screen place-items-center bg-[#fffaf4] px-5 py-12 text-center text-[#302a35]">
      <section className="max-w-md rounded-3xl border border-[#e9e1e9] bg-white p-8 shadow-xl">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#9270bf]">FRAMVIX / Client access</p>
        <h1 className="mt-4 font-serif text-3xl">Your private galleries now live in Lens.</h1>
        <p className="mt-3 text-sm leading-6 text-[#776f7b]">Continue to FRAMVIX Lens to open your event gallery.</p>
        <a href="https://lens.framvix.in/client" className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[#7652b4] px-6 py-3 text-sm font-bold text-white">Open Client Gallery</a>
      </section>
    </main>
  );
}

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

              {/* Legacy client links hand off to the dedicated FRAMVIX Lens workspace. */}
              <Route path="/portal/*" element={<LegacyClientHandoff />} />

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
                path="/admin/inquiries"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login">
                    <AdminInquiriesPage />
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
                path="/admin/privacy"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} redirectTo="/admin/login">
                    <AdminPrivacyIncidentsPage />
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
