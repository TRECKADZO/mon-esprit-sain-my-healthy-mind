import './App.css'
import { ThemeProvider } from '@/lib/ThemeContext'
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import VisualEditAgent from '@/lib/VisualEditAgent'
import NavigationTracker from '@/lib/NavigationTracker'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import SubscriptionGate from '@/components/SubscriptionGate';
import RGSSICompliance from '@/pages/RGSSICompliance';
import WHOPrograms from '@/pages/WHOPrograms';
import IntegrationsConfig from '@/pages/IntegrationsConfig';
import SuperAdminMetrics from '@/pages/SuperAdminMetrics';
import Home from '@/pages/Home';
import Signup from '@/pages/Signup';
import SecurityAudit from '@/pages/SecurityAudit';
import PanicSOS from '@/pages/PanicSOS';
import ThoughtJournal from '@/pages/ThoughtJournal';
import HabitTracker from '@/pages/HabitTracker';
import ConcernedForLovedOne from '@/pages/ConcernedForLovedOne';
import AdminGate from '@/components/security/AdminGate';
import AdminErrorBoundary from '@/components/admin/AdminErrorBoundary';
import GlobalErrorBoundary from '@/components/GlobalErrorBoundary';

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

const ProtectedRoute = ({ children, currentPageName }) => {
  const location = useLocation();
  return (
    <AdminErrorBoundary>
      <SubscriptionGate pathname={location.pathname}>
        <LayoutWrapper currentPageName={currentPageName}>
          {children}
        </LayoutWrapper>
      </SubscriptionGate>
    </AdminErrorBoundary>
  );
};

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, isAuthenticated, navigateToLogin } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
        <p className="mt-4 text-sm text-gray-600">Chargement de l'application...</p>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <Routes>
      <Route path="/" element={
        <LayoutWrapper currentPageName={mainPageKey}>
          <MainPage />
        </LayoutWrapper>
      } />
      {Object.entries(Pages).map(([path, Page]) => (
        <Route
          key={path}
          path={`/${path}`}
          element={
            <ProtectedRoute currentPageName={path}>
              <Page />
            </ProtectedRoute>
          }
        />
      ))}
      <Route path="/home" element={<Home />} />
      <Route path="/Signup" element={<Signup />} />
      <Route path="/RGSSICompliance" element={
        <LayoutWrapper currentPageName="RGSSICompliance">
          <RGSSICompliance />
        </LayoutWrapper>
      } />
      <Route path="/WHOPrograms" element={
        <LayoutWrapper currentPageName="WHOPrograms">
          <WHOPrograms />
        </LayoutWrapper>
      } />
      <Route path="/IntegrationsConfig" element={
        <ProtectedRoute currentPageName="IntegrationsConfig">
          <AdminGate>
            <IntegrationsConfig />
          </AdminGate>
        </ProtectedRoute>
      } />
      <Route path="/SuperAdminMetrics" element={
        <ProtectedRoute currentPageName="SuperAdminMetrics">
          <AdminGate>
            <SuperAdminMetrics />
          </AdminGate>
        </ProtectedRoute>
      } />
      <Route path="/SecurityAudit" element={
        <ProtectedRoute currentPageName="SecurityAudit">
          <AdminGate>
            <SecurityAudit />
          </AdminGate>
        </ProtectedRoute>
      } />
      <Route path="/PanicSOS" element={
        <ProtectedRoute currentPageName="PanicSOS">
          <PanicSOS />
        </ProtectedRoute>
      } />
      <Route path="/ThoughtJournal" element={
        <ProtectedRoute currentPageName="ThoughtJournal">
          <ThoughtJournal />
        </ProtectedRoute>
      } />
      <Route path="/HabitTracker" element={
        <ProtectedRoute currentPageName="HabitTracker">
          <HabitTracker />
        </ProtectedRoute>
      } />
      <Route path="/ConcernedForLovedOne" element={
        <ProtectedRoute currentPageName="ConcernedForLovedOne">
          <ConcernedForLovedOne />
        </ProtectedRoute>
      } />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <ThemeProvider>
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <GlobalErrorBoundary>
            <NavigationTracker />
            <AuthenticatedApp />
          </GlobalErrorBoundary>
        </Router>
        <Toaster />
        <VisualEditAgent />
      </QueryClientProvider>
    </AuthProvider>
    </ThemeProvider>
  )
}

export default App