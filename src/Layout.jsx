import React, { useState, useEffect, useRef, useCallback, lazy, Suspense } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ConsentBanner from "@/components/security/ConsentBanner";
import SuperAdminBanner from "@/components/admin/SuperAdminBanner";
import SessionTimeoutWarning from "@/components/security/SessionTimeoutWarning";
import { useDataLeakPrevention, useEndpointProtection, SecurityLogger } from "@/lib/SecurityManager";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { logoutToLanding } from "@/lib/logout";
import { useQuery } from "@tanstack/react-query";
import PWAUpdateNotification from "@/components/pwa/PWAUpdateNotification";
import PWAInstallButton from "@/components/pwa/PWAInstallButton";

// Composants secondaires chargés à la demande (performance au démarrage)
const OfflineManager = lazy(() => import("@/components/offline/OfflineManager"));
const PWAManager = lazy(() => import("@/components/pwa/PWAManager"));
const PWAInstallPrompt = lazy(() => import("@/components/pwa/PWAInstallPrompt"));
const PushPermissionPrompt = lazy(() => import("@/components/pwa/PushPermissionPrompt"));
import PushNotificationManager, { PushNotificationToggle } from "@/components/pwa/PushNotificationManager";
import { useQueryClient } from "@tanstack/react-query";
import { LiteModeProvider, useLiteMode, LiteModeToggle } from "@/components/lite/LiteMode";
import { useTheme } from "@/lib/ThemeContext";
const DailyHug = lazy(() => import("@/components/cute/DailyHug"));
import { CozyThemeProvider, CozyToggle } from "@/components/cute/CozyTheme";
import { SoundEffectsProvider, SoundToggle } from "@/components/cute/SoundEffects";
import {
  LayoutDashboard,
  Heart,
  ClipboardCheck,
  BookOpen,
  Stethoscope,
  Phone,
  Menu,
  Globe,
  LogOut,
  Target,
  MessageCircle,
  Home,
  Sparkles,
  BarChart3,
  Briefcase,
  Calendar,
  User,
  Users,
  Bot,
  X,
  Brain,
  Settings,
  Database,
  ChevronLeft,
  Moon,
  Sun,
  Plug,
  Shield,
  ScrollText,
  LifeBuoy,
  Flame,
  TrendingUp,
  Zap,
  Trash2,
  Compass,
  ClipboardList
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
const ChatBotEnhanced = lazy(() => import("@/components/chatbot/ChatBotEnhanced"));

// Coach IA masqué temporairement (mettre à true pour le réafficher)
const SHOW_AI_COACH = false;
import { motion } from "framer-motion";
import useUnreadConversations from "@/hooks/useUnreadConversations";
import useTabStacks from "@/hooks/useTabStacks";

const translations = {
  fr: {
    appTitle: "MonEspritSain",
    appSubtitle: "Bien-être",
    navigation: "Navigation",
    dashboard: "Tableau",
    portal: "Portail",
    moodJournal: "Journal",
    assessments: "Éval.",
    resources: "Ressources",
    therapy: "Consult.",
    emergency: "Urgence",
    goals: "Objectifs",
    community: "Communauté",
    treatmentPlans: "Plans",
    analytics: "Analyse",
    specialistDash: "Cabinet",
    messages: "Messages",
    appointments: "RDV",
    logout: "Déconnexion",
    home: "Accueil",
    pathways: "Parcours",
    collaboration: "Collab.",
    aiAssistant: "IA",
    moodInsights: "Insights",
    communityHub: "Hub",
    agenda: "Agenda",
    practiceManagement: "Gestion",
    profile: "Profil",
    adminAnalytics: "Admin",
    more: "Plus"
  },
  en: {
    appTitle: "MonEspritSain",
    appSubtitle: "Wellness",
    navigation: "Navigation",
    dashboard: "Dashboard",
    portal: "Portal",
    moodJournal: "Journal",
    assessments: "Assess.",
    resources: "Resources",
    therapy: "Therapy",
    emergency: "Emergency",
    goals: "Goals",
    community: "Community",
    treatmentPlans: "Plans",
    analytics: "Analytics",
    specialistDash: "Practice",
    messages: "Messages",
    appointments: "Appts",
    logout: "Logout",
    home: "Home",
    pathways: "Pathways",
    collaboration: "Collab.",
    aiAssistant: "AI",
    moodInsights: "Insights",
    communityHub: "Hub",
    agenda: "Schedule",
    practiceManagement: "Manage",
    profile: "Profile",
    adminAnalytics: "Admin",
    more: "More"
  }
};

function LayoutContent({ children, currentPageName }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [isStandaloneMode, setIsStandaloneMode] = useState(false);
  const [isPullingToRefresh, setIsPullingToRefresh] = useState(false);
  const [pullY, setPullY] = useState(0);
  const pullStartY = useRef(0);
  const scrollContainerRef = useRef(null);
  const queryClient = useQueryClient();
  const [navigationStacks, setNavigationStacks] = useState({
    Dashboard: [],
    Messages: [],
    Profile: [],
    PatientPortal: [],
    SpecialistDashboard: []
  });
  const t = translations[language];
  const { isDark, toggleDark } = useTheme();
  // Single shared poll (45s) shared with PushNotificationManager
  const { totalUnread: unreadCount } = useUnreadConversations(user);

  // ─── RGSSI 2025 : Mesures de sécurité actives ───────────────────────────
  useDataLeakPrevention();       // B10.6 : DLP
  useEndpointProtection();       // B3.5  : Protection terminaux

  const { data: organizations } = useQuery({
    queryKey: ['organizations', user?.email],
    queryFn: () => base44.entities.Organization.list(),
    initialData: [],
    enabled: !!user,
  });

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (error) {
        console.error("Error loading user:", error);
        setUser(null);
      }
    };
    loadUser();

    // Check if running in standalone mode (PWA or native app)
    const checkStandaloneMode = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
                          window.navigator.standalone || 
                          document.referrer.includes('android-app://') ||
                          window.isNativeApp === true;
      setIsStandaloneMode(isStandalone);
    };
    checkStandaloneMode();
  }, []);

  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const settings = await base44.entities.UserSettings.list();
        if (settings && settings[0]?.language) {
          setLanguage(settings[0].language);
        }
      } catch (error) {
        console.error("Error loading language:", error);
      }
    };
    loadLanguage();
  }, []);

  const toggleLanguage = async () => {
    const newLang = language === "fr" ? "en" : "fr";
    setLanguage(newLang);

    try {
      const settings = await base44.entities.UserSettings.list();
      if (settings && settings[0]) {
        await base44.entities.UserSettings.update(settings[0].id, { language: newLang });
      } else {
        await base44.entities.UserSettings.create({ language: newLang });
      }
    } catch (error) {
      console.error("Error saving language:", error);
    }
  };

  // Deep links (history length 1) fall back to the tab root instead of dead-ending
  const handleBack = useCallback(() => {
    if (window.history.length > 1) {
      window.history.back();
      return;
    }
    const fallback = user?.profile_type === "specialist"
      ? createPageUrl("SpecialistDashboard")
      : createPageUrl("Dashboard");
    navigate(fallback, { replace: true });
  }, [navigate, user?.profile_type]);

  const handlePullStart = useCallback((e) => {
    const el = scrollContainerRef.current;
    if (el && el.scrollTop === 0) {
      pullStartY.current = e.touches[0].clientY;
    }
  }, []);

  const handlePullMove = useCallback((e) => {
    const el = scrollContainerRef.current;
    if (!el || el.scrollTop > 0 || pullStartY.current === 0) return;
    const dy = Math.min(e.touches[0].clientY - pullStartY.current, 80);
    if (dy > 0) {
      e.preventDefault(); // only prevent default when actually pulling down
      setPullY(dy);
    }
  }, []);

  const handlePullEnd = useCallback(async () => {
    if (pullY >= 60 && !isPullingToRefresh) {
      setIsPullingToRefresh(true);
      await queryClient.invalidateQueries();
      setTimeout(() => {
        setIsPullingToRefresh(false);
        setPullY(0);
      }, 600);
    } else {
      setPullY(0);
    }
    pullStartY.current = 0;
  }, [pullY, isPullingToRefresh, queryClient]);

  const isPatient = user?.profile_type === 'patient';
  const isSpecialist = user?.profile_type === 'specialist';
  const isAdmin = user?.role === 'admin';

  const isOrgAdmin = user?.profile_type === 'organization' || (organizations && organizations.length > 0 && (organizations.some(org => org.admin_email === user?.email || org.created_by === user?.email)));

  // Root pages that don't show back button
  const rootPages = [
    "Home",
    "Dashboard",
    "EmployeeDashboard",
    "PatientPortal",
    "OrganizationDashboard",
    "SpecialistDashboard",
    "Messages",
    "Profile",
    "CommunityHub",
    "AIAssistant"
  ];
  const isRootPage = rootPages.includes(currentPageName);

  // Check if user is an employee
  const { data: memberData } = useQuery({
    queryKey: ['organizationMember', user?.email],
    queryFn: async () => {
      if (!user?.email) return null;
      try {
        const members = await base44.entities.OrganizationMember.list();
        return members.find(m => m.user_email === user.email) || null;
      } catch (error) {
        console.error('Error loading organization member:', error);
        return null;
      }
    },
    enabled: !!user?.email,
  });
  const isEmployee = !!memberData && !isOrgAdmin;

  const navigationItems = [
    {
      title: t.home,
      url: createPageUrl("Dashboard"),
      icon: Home,
      show: true,
      showInMobile: true
    },
    {
      title: t.assessments,
      url: createPageUrl("Assessments"),
      icon: ClipboardCheck,
      show: isPatient || !user?.profile_type,
      showInMobile: true,
      highlight: true
    },
    {
      title: t.dashboard,
      url: createPageUrl(isEmployee ? "EmployeeDashboard" : "Dashboard"),
      icon: LayoutDashboard,
      show: isPatient || isEmployee || !user?.profile_type,
      showInMobile: true
    },
    {
      title: t.portal,
      url: createPageUrl("PatientPortal"),
      icon: User,
      show: isPatient,
      showInMobile: true
    },
    {
      title: language === 'fr' ? 'Mon Entreprise' : 'My Organization',
      url: createPageUrl("OrganizationDashboard"),
      icon: Briefcase,
      show: isOrgAdmin && !isEmployee,
      showInMobile: true,
      badge: "B2B"
    },
    {
      title: t.specialistDash,
      url: createPageUrl("SpecialistDashboard"),
      icon: Briefcase,
      show: isSpecialist,
      showInMobile: true
    },
    {
      title: t.practiceManagement,
      url: createPageUrl("PracticeManagement"),
      icon: Settings,
      show: isSpecialist,
      showInMobile: true
    },
    {
      title: t.agenda,
      url: createPageUrl("Agenda"),
      icon: Calendar,
      show: isSpecialist,
      showInMobile: true
    },
    {
      title: t.collaboration,
      url: createPageUrl("Collaboration"),
      icon: Users,
      show: isSpecialist,
      showInMobile: true
    },
    {
      title: language === "fr" ? "Programmes OMS" : "WHO Programmes",
      url: createPageUrl("WHOPrograms"),
      icon: Sparkles,
      show: isPatient || !user?.profile_type,
      badge: "OMS",
      showInMobile: true,
      highlight: true
    },
    {
      title: language === "fr" ? "Anxiété — 7 jours" : "Anxiety — 7 days",
      url: createPageUrl("Anxiety7Days"),
      icon: Compass,
      show: isPatient || !user?.profile_type,
      showInMobile: false
    },
    {
      title: language === "fr" ? "Pensées négatives — 7 jours" : "Negative thoughts — 7 days",
      url: createPageUrl("PenseesNegatives7Days"),
      icon: Brain,
      show: isPatient || !user?.profile_type,
      showInMobile: false
    },
    {
      title: language === "fr" ? "Préparer ma 1re séance" : "Prepare first session",
      url: createPageUrl("FirstConsultation"),
      icon: ClipboardList,
      show: !isSpecialist,
      showInMobile: false
    },
    {
      title: t.aiAssistant,
      url: createPageUrl("AIAssistant"),
      icon: Bot,
      show: SHOW_AI_COACH,
      badge: "NEW",
      showInMobile: true
    },
    {
      title: t.messages,
      url: createPageUrl("Messages"),
      icon: MessageCircle,
      show: true,
      badge: unreadCount,
      showInMobile: true
    },
    {
      title: t.appointments,
      url: createPageUrl("Appointments"),
      icon: Calendar,
      show: true,
      showInMobile: true
    },
    {
      title: t.resources,
      url: createPageUrl("Resources"),
      icon: BookOpen,
      show: true,
      showInMobile: true
    },
    {
      title: language === 'fr' ? 'Spécialistes' : 'Specialists',
      url: createPageUrl("Therapy"),
      icon: Stethoscope,
      show: !isSpecialist,
      showInMobile: true
    },
    {
      title: 'SOS Panique',
      url: createPageUrl("PanicSOS"),
      icon: LifeBuoy,
      show: isPatient || !user?.profile_type,
      showInMobile: true,
      highlight: true
    },
    {
      title: language === 'fr' ? 'Comprendre mes pensées' : 'Understanding thoughts',
      url: createPageUrl("ComprendrePensees"),
      icon: Brain,
      show: isPatient || !user?.profile_type,
      showInMobile: false
    },
    {
      title: language === 'fr' ? 'Journal de pensées' : 'Thought journal',
      url: createPageUrl("ThoughtJournal"),
      icon: Brain,
      show: isPatient,
      showInMobile: false
    },
    {
      title: 'Habitudes',
      url: createPageUrl("HabitTracker"),
      icon: Flame,
      show: isPatient,
      showInMobile: false
    },
    {
      title: language === 'fr' ? 'Progression' : 'Progress',
      url: createPageUrl("ProgressTracking"),
      icon: TrendingUp,
      show: isPatient,
      showInMobile: false
    },
    {
      title: language === 'fr' ? 'Pleine conscience' : 'Mindfulness',
      url: createPageUrl("MindfulnessExercise"),
      icon: Sparkles,
      show: isPatient,
      showInMobile: false
    },
    {
      title: language === 'fr' ? 'Personnalisation' : 'Personalization',
      url: createPageUrl("Personalization"),
      icon: Settings,
      show: isPatient,
      showInMobile: false
    },
    {
      title: language === 'fr' ? 'Mode léger' : 'Lite mode',
      url: createPageUrl("LiteSettings"),
      icon: Zap,
      show: true,
      showInMobile: false
    },
    {
      title: language === 'fr' ? 'Avis utilisateurs' : 'User feedback',
      url: createPageUrl("AdminFeedback"),
      icon: MessageCircle,
      show: isAdmin,
      showInMobile: false,
      badge: "ADMIN"
    },
    {
      title: t.moodJournal,
      url: createPageUrl("MoodJournal"),
      icon: Heart,
      show: isPatient,
      showInMobile: false
    },
    {
      title: t.moodInsights,
      url: createPageUrl("MoodInsights"),
      icon: Brain,
      show: isPatient,
      showInMobile: false
    },

    {
      title: t.goals,
      url: createPageUrl("Goals"),
      icon: Target,
      show: isPatient,
      showInMobile: false
    },
    {
      title: t.treatmentPlans,
      url: createPageUrl("TreatmentPlans"),
      icon: Sparkles,
      show: isPatient,
      showInMobile: false
    },
    {
      title: t.pathways,
      url: createPageUrl("TherapeuticPathways"),
      icon: Sparkles,
      show: isPatient || isAdmin,
      showInMobile: false
    },
    {
      title: language === 'fr' ? 'Certificats' : 'Certificates',
      url: createPageUrl("Certificates"),
      icon: ClipboardCheck,
      show: true,
      showInMobile: false
    },
    {
      title: t.analytics,
      url: createPageUrl("MoodAnalytics"),
      icon: BarChart3,
      show: isPatient,
      showInMobile: false
    },
    {
      title: t.communityHub,
      url: createPageUrl("CommunityHub"),
      icon: Users,
      show: true,
      showInMobile: true
    },
    {
      title: t.community,
      url: createPageUrl("Community"),
      icon: MessageCircle,
      show: true,
      showInMobile: false
    },
      {
        title: t.profile,
        url: createPageUrl("Profile"),
        icon: User,
        show: true,
        showInMobile: true
      },
    {
      title: t.emergency,
      url: createPageUrl("Emergency"),
      icon: Phone,
      show: true,
      showInMobile: true
    },
    {
      title: language === 'fr' ? 'Support' : 'Support',
      url: createPageUrl("Support"),
      icon: MessageCircle,
      show: true,
      showInMobile: true
    },
    {
      title: t.adminAnalytics,
      url: createPageUrl("AdminAnalytics"),
      icon: Database,
      show: isAdmin,
      showInMobile: false,
      badge: "ADMIN"
    },
    {
      title: language === 'fr' ? 'Intégrations' : 'Integrations',
      url: createPageUrl("IntegrationsConfig"),
      icon: Plug,
      show: isAdmin,
      showInMobile: false,
      badge: "ADMIN"
    },
    {
      title: language === 'fr' ? 'Super Admin' : 'Super Admin',
      url: createPageUrl("SuperAdminMetrics"),
      icon: Shield,
      show: isAdmin,
      showInMobile: false,
      badge: "SUPER"
    },
    {
      title: language === 'fr' ? 'Journal sécurité' : 'Security Log',
      url: createPageUrl("SecurityAudit"),
      icon: ScrollText,
      show: isAdmin,
      showInMobile: false,
      badge: "ADMIN"
    }
  ].filter(item => item.show);

  // Fixed bottom nav tabs: Home, Assessments, Spécialistes, Emergency, More
  const fixedTabUrls = [createPageUrl("Dashboard"), createPageUrl("Assessments"), createPageUrl("Therapy"), createPageUrl("Emergency")];
  const fixedTabs = [
    { title: t.home, url: createPageUrl("Dashboard"), icon: Home },
    { title: t.assessments, url: createPageUrl("Assessments"), icon: ClipboardCheck, highlight: true },
    { title: language === 'fr' ? 'Spécialistes' : 'Specialists', url: createPageUrl("Therapy"), icon: Stethoscope },
    { title: t.emergency, url: createPageUrl("Emergency"), icon: Phone },
  ];
  // Toutes les pages restantes sont accessibles depuis le menu « Plus » sur mobile
  const moreItems = navigationItems.filter(item => !fixedTabUrls.includes(item.url));
  const { goToTab } = useTabStacks(fixedTabs);

  // Define pages where navigation should be hidden
  const hideNavigationPages = ["Intro", "OrganizationSignup", "Home"];
  const showNavigation = !hideNavigationPages.includes(currentPageName) && !!user;

  return (
    <SidebarProvider>
      <style>{`
        :root {
          --primary-blue: #6B9BD1;
          --primary-teal: #7DD3C0;
          --primary-lavender: #A78BFA;
          --soft-bg: #F8FAFB;
          --card-bg: #FFFFFF;
          --text-primary: #1E293B;
          --text-secondary: #64748B;
          --border-color: #E2E8F0;
        }

        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          overflow-x: hidden;
          width: 100%;
          max-width: 100vw;
        }

        /* Support multi-fenêtres et redimensionnement */
        @media (min-width: 600px) {
          .max-w-7xl {
            max-width: 100% !important;
          }
        }

        /* Support orientation paysage sur tablettes */
        @media (min-width: 768px) and (orientation: landscape) {
          .mobile-bottom-nav {
            display: none !important;
          }
        }

        * {
          box-sizing: border-box;
        }

        .gradient-bg {
          background: linear-gradient(135deg, var(--primary-blue) 0%, var(--primary-teal) 100%);
        }

        .glass-effect {
          background: hsl(var(--card) / 0.95);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
        }

        /* Mobile Bottom Navigation - IMPROVED */
        .mobile-bottom-nav {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          z-index: 50;
          background: hsl(var(--card) / 0.98);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-top: 1px solid hsl(var(--border));
          box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.12);
          padding-bottom: max(env(safe-area-inset-bottom), 8px);
        }

        .mobile-nav-scroll {
          display: flex;
          overflow-x: auto;
          overflow-y: hidden;
          scroll-snap-type: x mandatory;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
          -ms-overflow-style: none;
          padding: 8px 8px 0 8px;
          gap: 4px;
        }

        .mobile-nav-scroll::-webkit-scrollbar {
          display: none;
        }

        .mobile-nav-item {
          flex: 0 0 auto;
          scroll-snap-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-width: 64px;
          min-height: 48px;
          padding: 8px 6px;
          border-radius: 12px;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          text-decoration: none;
          position: relative;
          -webkit-tap-highlight-color: transparent;
          cursor: pointer;
          transform: translateZ(0);
          backface-visibility: hidden;
          will-change: transform;
        }

        .mobile-nav-item:active {
          transform: scale(0.92) translateZ(0);
          opacity: 0.7;
        }

        .mobile-nav-item-active {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          box-shadow: 0 4px 16px rgba(102, 126, 234, 0.4);
          transform: translateY(-3px) scale(1.05) translateZ(0);
        }

        .mobile-nav-item-active:active {
          transform: translateY(-2px) scale(0.98) translateZ(0);
        }

        .mobile-nav-icon {
          width: 20px;
          height: 20px;
          margin-bottom: 2px;
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .mobile-nav-item-active .mobile-nav-icon {
          color: white;
          transform: scale(1.15);
          filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
        }

        .mobile-nav-item:active .mobile-nav-icon {
          transform: scale(0.85);
        }

        .mobile-nav-label {
          font-size: 14px;
          font-weight: 600;
          text-align: center;
          white-space: nowrap;
          color: hsl(var(--muted-foreground));
          max-width: 86px;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .mobile-nav-item-active .mobile-nav-label {
          color: white;
        }

        .mobile-nav-badge {
          position: absolute;
          top: 2px;
          right: 4px;
          min-width: 18px;
          height: 18px;
          background: #ef4444;
          color: white;
          font-size: 14px;
          font-weight: 700;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 3px;
          box-shadow: 0 2px 6px rgba(239, 68, 68, 0.4);
        }

        .mobile-nav-new-badge {
          position: absolute;
          top: 1px;
          right: 2px;
          background: #10b981;
          color: white;
          font-size: 14px;
          font-weight: 700;
          padding: 1px 4px;
          border-radius: 4px;
        }

        /* No scrollbar utility */
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

        /* Content padding for bottom nav */
        @media (max-width: 768px) {
          .main-content-with-bottom-nav {
            padding-bottom: calc(68px + env(safe-area-inset-bottom));
          }

          * {
            -webkit-tap-highlight-color: transparent;
          }
          
          input, textarea, button {
            font-size: 16px !important;
          }
        }

        /* Desktop adjustments */
        @media (min-width: 769px) {
          .mobile-bottom-nav {
            display: none;
          }
        }
      `}</style>

      <div style={{ height: '100dvh', display: 'flex', flexDirection: 'column', width: '100%', overflow: 'hidden', maxWidth: '100%', backgroundColor: 'hsl(var(--background))' }}>
        <SuperAdminBanner language={language} />
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>
        {/* Desktop Sidebar */}
        {showNavigation && (
        <Sidebar className="border-r border-border hidden md:block">
          <SidebarHeader className="border-b border-border p-4 lg:p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 lg:w-12 lg:h-12 gradient-bg rounded-2xl flex items-center justify-center shadow-lg">
                <Heart className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-base lg:text-lg text-foreground">{t.appTitle}</h2>
                <p className="text-xs text-muted-foreground">{t.appSubtitle}</p>
              </div>
            </div>
          </SidebarHeader>

          <SidebarContent className="p-2 lg:p-3">
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 py-2 mb-1">
                {t.navigation}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navigationItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        className={`hover:bg-gradient-to-r hover:from-blue-50 hover:to-teal-50 hover:text-blue-700 transition-all duration-200 rounded-xl mb-1 ${
                          location.pathname === item.url ? 'bg-gradient-to-r from-blue-50 to-teal-50 text-blue-700 shadow-sm' : ''
                        }`}
                      >
                        <Link to={item.url} className="flex items-center gap-3 px-3 lg:px-4 py-2 lg:py-3">
                          <div className="relative">
                            <item.icon className={`w-4 h-4 lg:w-5 lg:h-5 ${item.highlight ? 'text-orange-500' : ''}`} />
                            {typeof item.badge === 'number' && item.badge > 0 && (
                                        <span className="absolute -top-2 -right-2 w-4 h-4 lg:w-5 lg:h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                                          {item.badge > 9 ? '9+' : item.badge}
                                        </span>
                                      )}
                                      {item.badge === "NEW" && (
                                        <span className="absolute -top-2 -right-2 px-1 bg-green-500 text-white text-xs rounded-full">
                                          NEW
                                        </span>
                                      )}
                                      {item.highlight && (
                                        <span className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
                                      )}
                          </div>
                          <span className={`font-medium text-sm lg:text-base ${item.highlight ? 'text-orange-600 font-semibold' : ''}`}>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t border-border p-3 lg:p-4 space-y-2 lg:space-y-3">
            {!isStandaloneMode && <PWAInstallButton language={language} />}
            <PushNotificationToggle language={language} />
            <Button
              variant="outline"
              size="sm"
              onClick={toggleDark}
              className="w-full justify-start gap-2 text-sm"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              {isDark ? (language === 'fr' ? 'Mode clair' : 'Light mode') : (language === 'fr' ? 'Mode sombre' : 'Dark mode')}
            </Button>
            <LiteModeToggle language={language} />
            <CozyToggle language={language} />
            <SoundToggle language={language} />
            <Button
              variant="outline"
              size="sm"
              onClick={toggleLanguage}
              className="w-full justify-start gap-2 text-sm"
            >
              <Globe className="w-4 h-4" />
              {language === "fr" ? "English" : "Français"}
            </Button>
            <Link
              to="/DeleteAccount"
              className="w-full inline-flex items-center justify-start gap-2 rounded-md px-3 h-11 md:h-9 text-sm font-medium text-muted-foreground hover:text-red-600 hover:bg-accent transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              {language === "fr" ? "Supprimer mon compte" : "Delete account"}
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={logoutToLanding}
              className="w-full justify-start gap-2 text-gray-600 hover:text-red-600 text-sm"
            >
              <LogOut className="w-4 h-4" />
              {t.logout}
            </Button>
          </SidebarFooter>
        </Sidebar>
        )}

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-primary focus:text-primary-foreground"
        >
          {language === "fr" ? "Aller au contenu principal" : "Skip to main content"}
        </a>
        <main id="main-content" className="flex-1 flex flex-col w-full overflow-hidden relative" style={{ minHeight: 0, height: '100%' }}>
          {/* Mobile Header - Ultra compact */}
          {showNavigation && (
            <header className="bg-card text-card-foreground border-b border-border px-3 py-2 md:hidden glass-effect sticky top-0 z-30 flex-shrink-0 safe-top" style={{ paddingTop: 'max(env(safe-area-inset-top), 0.5rem)' }}>
            <div className="space-y-2">
              {/* Top row */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-1 min-w-0">
                  {!isRootPage && (
                    <button
                      type="button"
                      onClick={handleBack}
                      className="flex items-center justify-center w-11 h-11 -ml-2 rounded-lg hover:bg-accent active:bg-accent transition-colors flex-shrink-0"
                      style={{ WebkitTapHighlightColor: 'transparent', minWidth: 44, minHeight: 44 }}
                      aria-label={language === "fr" ? "Retour" : "Back"}
                    >
                      <ChevronLeft className="w-6 h-6 text-foreground" />
                    </button>
                  )}
                  {isRootPage && (
                    <div className="w-9 h-9 gradient-bg rounded-lg flex items-center justify-center flex-shrink-0">
                      <Heart className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <h1 className="text-sm font-bold text-foreground truncate">{t.appTitle}</h1>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {unreadCount > 0 && (
                    <Badge className="bg-red-500 text-white h-6 px-1.5 flex items-center justify-center text-sm">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </Badge>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleLanguage();
                    }}
                    className="flex items-center justify-center gap-1 h-11 min-w-[44px] px-3 bg-blue-50 text-blue-700 rounded-full text-sm font-semibold btn-native shadow-sm"
                    style={{ WebkitTapHighlightColor: 'transparent', touchAction: 'manipulation', minHeight: 44 }}
                    aria-label={language === "fr" ? "Passer en anglais" : "Switch to French"}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>{language === "fr" ? "EN" : "FR"}</span>
                  </button>
                </div>
              </div>

              {/* Settings row */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={toggleDark}
                  className="flex items-center justify-center w-11 h-11 bg-muted text-foreground rounded-full flex-shrink-0"
                  style={{ WebkitTapHighlightColor: 'transparent', minWidth: 44, minHeight: 44 }}
                  aria-label={isDark ? (language === "fr" ? "Activer le mode clair" : "Switch to light mode") : (language === "fr" ? "Activer le mode sombre" : "Switch to dark mode")}
                >
                  {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
                <LiteModeToggle language={language} />
                <CozyToggle language={language} />
                <SoundToggle language={language} />
              </div>
            </div>
                  </header>
                  )}

          <div
            ref={scrollContainerRef}
            className="flex-1 bg-background main-content-with-bottom-nav w-full overflow-x-hidden no-overscroll"
            style={{ WebkitOverflowScrolling: 'touch', minHeight: 0, overflowY: 'auto', height: 0, flex: '1 1 0%', overscrollBehavior: 'contain', overscrollBehaviorY: 'contain' }}
            onTouchStart={handlePullStart}
            onTouchMove={handlePullMove}
            onTouchEnd={handlePullEnd}
          >
            {/* Pull-to-refresh indicator */}
            {(pullY > 0 || isPullingToRefresh) && (
              <div
                className="flex items-center justify-center overflow-hidden transition-all duration-200"
                style={{ height: isPullingToRefresh ? 48 : pullY * 0.6 }}
              >
                <div className={`w-8 h-8 rounded-full bg-card shadow-md flex items-center justify-center ${isPullingToRefresh ? 'animate-spin' : ''}`}
                  style={{ transform: isPullingToRefresh ? 'none' : `rotate(${pullY * 3}deg)` }}
                >
                  <svg className="w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                  </svg>
                </div>
              </div>
            )}
            {/* Une seule page montée à la fois : aucune animation de sortie,
                sinon l'ancienne page peut rester affichée par-dessus la nouvelle. */}
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="min-h-full"
            >
              {children}
            </motion.div>
          </div>

          {/* Mobile Bottom Navigation - 5 fixed tabs */}
          {showNavigation && (
            <>
            <nav className="mobile-bottom-nav md:hidden z-40">
            <div className="mobile-nav-scroll relative no-scrollbar" style={{ justifyContent: 'space-around' }}>
              {fixedTabs.map((item) => {
                const isActive = location.pathname === item.url;
                const Icon = item.icon;

                const handleClick = (e) => {
                  e.preventDefault();
                  // Per-tab stacks: restore the tab you left, or pop to its root
                  const atRoot = goToTab(item);
                  if (atRoot && scrollContainerRef.current) {
                    scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                };

                return (
                  <Link
                    key={item.title}
                    to={item.url}
                    onClick={handleClick}
                    aria-label={item.title}
                    aria-current={isActive ? 'page' : undefined}
                    className={`mobile-nav-item ${isActive ? 'mobile-nav-item-active' : ''}`}
                  >
                    <div className="relative">
                      <Icon className={`mobile-nav-icon ${item.highlight && !isActive ? 'text-orange-500' : ''}`} />
                      {typeof item.badge === 'number' && item.badge > 0 && (
                        <span className="mobile-nav-badge">
                          {item.badge > 99 ? '99' : item.badge}
                        </span>
                      )}
                      {item.highlight && !isActive && (
                        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
                      )}
                    </div>
                    <span className="mobile-nav-label">{item.title}</span>
                  </Link>
                );
              })}

              {/* More tab */}
              <button
                type="button"
                onClick={() => setMoreMenuOpen(true)}
                className={`mobile-nav-item ${moreMenuOpen ? 'mobile-nav-item-active' : ''}`}
                style={{ WebkitTapHighlightColor: 'transparent' }}
                aria-label={t.more}
                aria-expanded={moreMenuOpen}
              >
                <div className="relative">
                  <Menu className="mobile-nav-icon" />
                </div>
                <span className="mobile-nav-label">{t.more}</span>
              </button>
            </div>
            </nav>

            {/* More menu — slide-up drawer */}
            <Sheet open={moreMenuOpen} onOpenChange={setMoreMenuOpen}>
              <SheetContent side="bottom" className="h-[70vh] overflow-y-auto rounded-t-3xl p-4">
                <SheetHeader className="pb-4 border-b">
                  <SheetTitle>{t.more}</SheetTitle>
                </SheetHeader>
                <div className="grid grid-cols-3 gap-2 mt-4 pb-8">
                  {moreItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.url;
                    return (
                      <Link
                        key={item.title}
                        to={item.url}
                        onClick={() => setMoreMenuOpen(false)}
                        className={`flex flex-col items-center gap-2 p-3 rounded-2xl transition-colors ${isActive ? 'bg-gradient-to-br from-blue-50 to-teal-50 text-blue-700' : 'hover:bg-accent text-foreground'}`}
                      >
                        <div className="relative">
                          <Icon className="w-6 h-6" />
                          {typeof item.badge === 'number' && item.badge > 0 && (
                            <span className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                              {item.badge > 9 ? '9+' : item.badge}
                            </span>
                          )}
                          {item.badge === "NEW" && (
                            <span className="absolute -top-1.5 -right-1.5 px-1 bg-green-500 text-white text-[8px] rounded-full font-bold">
                              NEW
                            </span>
                          )}
                          {item.highlight && (
                            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
                          )}
                        </div>
                        <span className="text-sm font-medium text-center leading-tight">{item.title}</span>
                      </Link>
                    );
                  })}
                </div>
                <Link
                  to="/DeleteAccount"
                  onClick={() => setMoreMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-border text-muted-foreground font-semibold text-sm active:bg-accent mb-2"
                >
                  <Trash2 className="w-4 h-4" />
                  {language === "fr" ? "Supprimer mon compte" : "Delete account"}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    logoutToLanding();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-red-200 text-red-600 font-semibold text-sm active:bg-red-50"
                >
                  <LogOut className="w-4 h-4" />
                  {t.logout}
                </button>
              </SheetContent>
            </Sheet>
            </>
          )}
        </main>
        </div>
      </div>

      <Suspense fallback={null}>
        <OfflineManager language={language} />
        {SHOW_AI_COACH && user && currentPageName !== "AIAssistant" && <ChatBotEnhanced language={language} />}
        {user && <DailyHug language={language} />}
      </Suspense>
      {user && <PushNotificationManager user={user} language={language} />}

      {/* ─── RGSSI 2025 : Composants de sécurité ─── */}
      <ConsentBanner language={language} />
      <SessionTimeoutWarning isAuthenticated={!!user} language={language} />

      <Suspense fallback={null}>
        {!isStandaloneMode && <PWAManager />}
        <PWAInstallPrompt language={language} />
        {user && <PushPermissionPrompt language={language} />}
      </Suspense>
      <PWAUpdateNotification language={language} />
      </SidebarProvider>
      );
      }

      export default function Layout({ children, currentPageName }) {
        return (
          <SoundEffectsProvider>
            <CozyThemeProvider>
              <LiteModeProvider>
                <LayoutContent currentPageName={currentPageName}>
                  {children}
                </LayoutContent>
              </LiteModeProvider>
            </CozyThemeProvider>
          </SoundEffectsProvider>
        );
      }