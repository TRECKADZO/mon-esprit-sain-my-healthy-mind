import './App.css'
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
import { AnimatePresence, motion } from 'framer-motion';
import { Suspense } from 'react';

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey && Pages[mainPageKey] ? Pages[mainPageKey] : null;

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

const PageLoadFallback = () => (
  <div className="fixed inset-0 flex items-center justify-center bg-background">
    <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
  </div>
);

// Wraps each page content with a subtle fade/slide transition
// Layout (sidebar, bottom nav) is outside this so it doesn't re-animate
const PageAnimationWrapper = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -6 }}
    transition={{ duration: 0.2, ease: "easeInOut" }}
    style={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column' }}
  >
    {children}
  </motion.div>
);

const AnimatedLayoutWrapper = ({ currentPageName, Page, LayoutWrapper, location }) => (
  <LayoutWrapper currentPageName={currentPageName}>
    <AnimatePresence mode="wait" initial={false}>
      <PageAnimationWrapper key={location.pathname}>
        <Suspense fallback={<PageLoadFallback />}>
          <Page />
        </Suspense>
      </PageAnimationWrapper>
    </AnimatePresence>
  </LayoutWrapper>
);

const AnimatedRoutes = ({ Pages, mainPageKey, MainPage, LayoutWrapper }) => {
  const location = useLocation();
  
  if (!MainPage) {
    return (
      <Routes>
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    );
  }

  return (
    <Suspense fallback={<PageLoadFallback />}>
      <Routes location={location}>
        <Route path="/" element={
          <AnimatedLayoutWrapper
            currentPageName={mainPageKey}
            Page={MainPage}
            LayoutWrapper={LayoutWrapper}
            location={location}
          />
        } />
        {Object.entries(Pages).map(([path, Page]) => (
          <Route
            key={path}
            path={`/${path}`}
            element={
              <AnimatedLayoutWrapper
                currentPageName={path}
                Page={Page}
                LayoutWrapper={LayoutWrapper}
                location={location}
              />
            }
          />
        ))}
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </Suspense>
  );
};

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, isAuthenticated, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return <PageLoadFallback />;
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <AnimatedRoutes
      Pages={Pages}
      mainPageKey={mainPageKey}
      MainPage={MainPage}
      LayoutWrapper={LayoutWrapper}
    />
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <NavigationTracker />
          <AuthenticatedApp />
        </Router>
        <Toaster />
        <VisualEditAgent />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App