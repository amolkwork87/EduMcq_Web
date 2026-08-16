import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// PrimeReact theme and icons
import 'primereact/resources/themes/lara-light-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';

// Context
import { AuthProvider } from '../../context/AuthContext';

// Layout
import AppLayout from '../AppLayout';
import ProtectedRoute from '../../routes/ProtectedRoute';

import LandingPage from '../LandingPage';

// Auth pages
import LoginPage from '../Auth/LoginPage';
import SignupPage from '../Auth/SignupPage';
import ForgotPasswordPage from '../Auth/ForgotPasswordPage';

// Shared pages
import Dashboard from '../Dashboard/Dashboard';

// Admin-only pages
import BulkUploadPage from '../BulkUpload/BulkUploadPage';
import MasterDataPage from '../Admin/MasterDataPage';
import TestPlayer from '../Test/TestPlayer';

// Lazy-loaded pages (avoids loading heavy components upfront)
// const QuizPage = React.lazy(() => import('./components/Quiz/QuizPage'));
// const ProgressPage = React.lazy(() => import('./components/Progress/ProgressPage'));
// const LeaderboardPage = React.lazy(() => import('./components/Leaderboard/LeaderboardPage'));
// const SubscriptionPage = React.lazy(() => import('./components/Subscription/SubscriptionPage'));
// const ProfilePage = React.lazy(() => import('./components/Profile/ProfilePage'));
// const AdminQuestionsPage = React.lazy(() => import('../Admin/AdminQuestionsPage'));
// const AdminResultsPage = React.lazy(() => import('../Admin/AdminResultsPage'));
// const AdminUsersPage = React.lazy(() => import('../Admin/AdminUsersPage'));
const UnauthorizedPage = React.lazy(() => import('../UnauthorizedPage'));

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <React.Suspense fallback={<PageLoader />}>
          <Routes>
            {/* ── Public routes ── */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            {/* ── Authenticated routes (both Admin + User) ── */}
            <Route
              path="/app"
              element={
                // <ProtectedRoute>
                  <AppLayout />
                // </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              {/* <Route path="quiz" element={<QuizPage />} />
              <Route path="progress" element={<ProgressPage />} />
              <Route path="leaderboard" element={<LeaderboardPage />} />
              <Route path="subscription" element={<SubscriptionPage />} />
              <Route path="profile" element={<ProfilePage />} /> */}
              </Route>

              {/* ── Admin-only routes ── */}
              <Route
                path="admin/bulk-upload"
                element={
                  // <ProtectedRoute requiredRole="Admin">
                    <BulkUploadPage />
                  // </ProtectedRoute>
                }
              />
              {/* <Route
                path="admin/questions"
                element={
                  <ProtectedRoute requiredRole="Admin">
                    <AdminQuestionsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/results"
                element={
                  <ProtectedRoute requiredRole="Admin">
                    <AdminResultsPage />
                  </ProtectedRoute>
                }
              /> 
              <Route
                path="admin/users"
                element={
                  <ProtectedRoute requiredRole="Admin">
                    <AdminUsersPage />
                  </ProtectedRoute>
                }
              />
            </Route> */}
            <Route path="admin/masterdata" element={<MasterDataPage />} />
             <Route path="user/test" element={<TestPlayer />} />
            {/* ── Fallback ── */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </React.Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
};

const PageLoader: React.FC = () => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    flexDirection: 'column',
    gap: '1rem',
    color: '#667eea',
    fontFamily: 'system-ui, sans-serif',
  }}>
    <div style={{
      width: 48,
      height: 48,
      border: '4px solid #e5e7eb',
      borderTop: '4px solid #667eea',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
    }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    <p style={{ margin: 0, color: '#6b7280' }}>Loading…</p>
  </div>
);

export default App;
