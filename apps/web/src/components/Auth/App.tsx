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



// Shared pages
import Dashboard from '../Dashboard/Dashboard';

// Admin-only pages
import BulkUploadPage from '../../pages/admin/BulkUploadPage';
import MasterDataPage from '../../pages/admin/MasterDataPage';
import TestPlayer from '../../pages/user/TestPlayer';
import QuestionManagement from '../../pages/admin/QuestionManagement';
import ImageUpload from '../../pages/admin/ImageUpload';
import TestBuilder from '../../pages/admin/TestBuilder';
import ResultsDashboard from '../../pages/admin/ResultsDashboard';
import UserManagement from '../../pages/admin/UserManagement';
import UserDashboard from '../../pages/user/UserDashboard';
import QuizLibrary from '../../pages/user/QuizLibrary';
import SubscriptionPage from '../../pages/user/SubscriptionPage';
import ProfileSettingsPage from '../../pages/user/ProfileSettingsPage';
import ProgressAnalytics from '../../pages/user/ProgressAnalytics';
import Bookmarks from '../../pages/user/Bookmarks';
import Leaderboard from '../../pages/user/Leaderboard';
import Settings from '../../pages/admin/Settings';
import ArticleDisplay from '../../pages/user/ArticleDisplay';
import ArticleAdmin from '../../pages/admin/Article';

// Lazy-loaded pages (avoids loading heavy components upfront)
// const QuizPage = React.lazy(() => import('./components/Quiz/QuizPage'));

const UnauthorizedPage = React.lazy(() => import('../UnauthorizedPage'));

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <React.Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            {/* Authenticated area – single layout */}
            <Route
              path="/app"
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              {/* Shared */}
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<UserDashboard />} />

              {/* User routes */}
              <Route path="mock-tests" element={<TestPlayer />} />
              <Route path="quizzes" element={<QuizLibrary />} />
              <Route path="progress" element={<ProgressAnalytics />} />
              <Route path="bookmarks" element={<Bookmarks />} />
              <Route path="leaderboard" element={<Leaderboard />} />
              <Route path="subscription" element={<SubscriptionPage />} />
              <Route path="profile" element={<ProfileSettingsPage />} />
              <Route path="article" element={<ArticleDisplay />} />
              

              {/* Admin routes – protected by role */}
              <Route
                path="admin/bulk-upload"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <BulkUploadPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/questions"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <QuestionManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/image-upload"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <ImageUpload />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/test-builder"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <TestBuilder />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/results"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <ResultsDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/users"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <UserManagement />
                  </ProtectedRoute>
                }
              />

              <Route
                path="admin/settings"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <Settings />
                  </ProtectedRoute>
                }
              />

               <Route
                path="admin/article"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <ArticleAdmin />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/master-data"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <MasterDataPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="admin/dashboard"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
            
            </Route>
            

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </React.Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
};

const PageLoader = () => (
  <div style={{
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    height: '100vh', flexDirection: 'column', gap: '1rem', color: '#667eea'
  }}>
    <div style={{
      width: 48, height: 48,
      border: '4px solid #e5e7eb', borderTop: '4px solid #667eea',
      borderRadius: '50%', animation: 'spin 0.8s linear infinite'
    }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    <p style={{ margin: 0, color: '#6b7280' }}>Loading…</p>
  </div>
);

export default App;
