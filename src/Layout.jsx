import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import PWAUpdateNotification from "@/components/pwa/PWAUpdateNotification";
import { useTabNavigationStack } from "@/hooks/useTabNavigationStack";
import OfflineManager from "@/components/offline/OfflineManager";
import PWAManager from "@/components/pwa/PWAManager";
import PWAInstallButton from "@/components/pwa/PWAInstallButton";
import PWAInstallPromptBanner from "@/components/pwa/PWAInstallPromptBanner";
import PushNotificationManager, { PushNotificationToggle } from "@/components/pwa/PushNotificationManager";
import { LiteModeProvider, useLiteMode, LiteModeToggle } from "@/components/lite/LiteMode";
import DailyHug from "@/components/cute/DailyHug";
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
  ChevronLeft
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
import ChatBotEnhanced from "@/components/chatbot/ChatBotEnhanced";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    appTitle: "Mon Esprit Sain",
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
    adminAnalytics: "Admin"
  },
  en: {
    appTitle: "Healthy Mind",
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
    adminAnalytics: "Admin"
  }
};

function LayoutContent({ children, currentPageName }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isStandaloneMode, setIsStandaloneMode] = useState(false);

  // Per-tab navigation stacks are managed by useTabNavigationStack hook below
  const t = translations[language];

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

  useEffect(() => {
    const loadUnreadCount = async () => {
      if (!user?.email) {
        setUnreadCount(0);
        return;
      }
      try {
        const conversations = await base44.entities.Conversation.list();
        const userConversations = conversations.filter(c =>
          c.patient_email === user.email || c.specialist_email === user.email
        );
        const isPatient = user.profile_type === 'patient';
        const total = userConversations.reduce((sum, conv) => {
          return sum + (isPatient ? conv.unread_count_patient : conv.unread_count_specialist);
        }, 0);
        setUnreadCount(total);
      } catch (error) {
        console.error("Error loading unread count:", error);
      }
    };

    loadUnreadCount();
    const interval = setInterval(loadUnreadCount, 10000);
    return () => clearInterval(interval);
  }, [user]);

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
      url: createPageUrl("Home"),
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
      title: t.aiAssistant,
      url: createPageUrl("AIAssistant"),
      icon: Bot,
      show: true,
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
      show: isPatient || !user?.profile_type,
      showInMobile: true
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
      show: isPatient,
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
      title: t.therapy,
      url: createPageUrl("Therapy"),
      icon: Stethoscope,
      show: !isSpecialist,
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
    }
  ].filter(item => item.show);

  // Items pour le menu mobile (limités aux plus importants)
  const mobileNavigationItems = navigationItems.filter(item => item.showInMobile);

  // Build tabRoots from mobile nav items (stable key = url)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tabRoots = useMemo(() => {
    return Object.fromEntries(mobileNavigationItems.map(item => [item.url, item.url]));
  }, [mobileNavigationItems.map(i => i.url).join(',')]);

  const { handleTabPress, getTabForPath } = useTabNavigationStack(tabRoots);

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
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
        }

        /* Mobile Bottom Navigation - Android Material You style */
        .mobile-bottom-nav {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          z-index: 50;
          background: rgba(255, 255, 255, 0.98);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-top: 1px solid rgba(226, 232, 240, 0.6);
          box-shadow: 0 -2px 16px rgba(0, 0, 0, 0.06);
          padding-bottom: max(env(safe-area-inset-bottom, 0px), 4px);
          padding-left: env(safe-area-inset-left, 0px);
          padding-right: env(safe-area-inset-right, 0px);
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

        /* Android Material You — pill indicator nav item */
        .mobile-nav-item {
          flex: 0 0 auto;
          scroll-snap-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-width: 56px;
          padding: 6px 8px 4px;
          border-radius: 0;
          transition: none;
          text-decoration: none;
          position: relative;
          -webkit-tap-highlight-color: transparent;
          cursor: pointer;
          transform: translateZ(0);
          backface-visibility: hidden;
        }

        .mobile-nav-item:active {
          opacity: 0.6;
        }

        /* Android nav: pill indicator behind icon */
        .mobile-nav-icon-wrap {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 48px;
          height: 28px;
          border-radius: 14px;
          transition: background 0.2s ease, transform 0.15s ease;
          margin-bottom: 2px;
        }

        .mobile-nav-item-active .mobile-nav-icon-wrap {
          background: #e8eaff;
        }

        .mobile-nav-item:active .mobile-nav-icon-wrap {
          transform: scale(0.92);
        }

        .mobile-nav-icon {
          width: 20px;
          height: 20px;
          color: #64748B;
          transition: color 0.15s ease, transform 0.15s ease;
        }

        .mobile-nav-item-active .mobile-nav-icon {
          color: #4f46e5;
          transform: scale(1.1);
        }

        .mobile-nav-label {
          font-size: 10px;
          font-weight: 500;
          text-align: center;
          white-space: nowrap;
          color: #64748B;
          max-width: 64px;
          overflow: hidden;
          text-overflow: ellipsis;
          letter-spacing: 0.01em;
        }

        .mobile-nav-item-active .mobile-nav-label {
          color: #4f46e5;
          font-weight: 600;
        }

        .mobile-nav-badge {
          position: absolute;
          top: 2px;
          right: 4px;
          min-width: 16px;
          height: 16px;
          background: #ef4444;
          color: white;
          font-size: 9px;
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
          font-size: 7px;
          font-weight: 700;
          padding: 1px 3px;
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

        /* Content padding — handled by index.css .main-content-with-bottom-nav */

        @media (max-width: 768px) {
          * { -webkit-tap-highlight-color: transparent; }
          input, textarea, button { font-size: 16px !important; }
        }

        /* Desktop adjustments */
        @media (min-width: 769px) {
          .mobile-bottom-nav { display: none; }
        }
      `}</style>

      <div className="flex w-full bg-gray-50 overflow-x-hidden max-w-full" style={{ height: showNavigation ? '100dvh' : 'auto', minHeight: showNavigation ? '100dvh' : '100vh' }}>
        {/* Desktop Sidebar */}
        {showNavigation && (
        <Sidebar className="border-r border-gray-200 hidden md:block">
          <SidebarHeader className="border-b border-gray-200 p-4 lg:p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 lg:w-12 lg:h-12 gradient-bg rounded-2xl flex items-center justify-center shadow-lg">
                <Heart className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-base lg:text-lg text-gray-900">{t.appTitle}</h2>
                <p className="text-xs text-gray-500">{t.appSubtitle}</p>
              </div>
            </div>
          </SidebarHeader>

          <SidebarContent className="p-2 lg:p-3">
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3 py-2 mb-1">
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

          <SidebarFooter className="border-t border-gray-200 p-3 lg:p-4 space-y-2 lg:space-y-3">
            {!isStandaloneMode && <PWAInstallButton language={language} />}
            <PushNotificationToggle language={language} />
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
            <Button
              variant="ghost"
              size="sm"
              onClick={() => base44.auth.logout()}
              className="w-full justify-start gap-2 text-gray-600 hover:text-red-600 text-sm"
            >
              <LogOut className="w-4 h-4" />
              {t.logout}
            </Button>
          </SidebarFooter>
        </Sidebar>
        )}

        <main className="flex-1 flex flex-col w-full relative" style={{ minHeight: showNavigation ? 0 : 'auto', overflow: showNavigation ? 'hidden' : 'auto' }}>
          {/* Mobile Header - Ultra compact, accounts for status bar safe area */}
          {showNavigation && (
            <header
              className="bg-white border-b border-gray-200 px-3 py-2 md:hidden glass-effect sticky top-0 z-30 flex-shrink-0"
              style={{ paddingTop: `max(env(safe-area-inset-top, 0px), 8px)` }}
            >
            <div className="space-y-2">
              {/* Top row */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-1 min-w-0">
                  {!isRootPage && (
                    <button
                      type="button"
                      onClick={() => navigate(-1)}
                      className="flex items-center justify-center w-7 h-7 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors flex-shrink-0"
                      style={{ WebkitTapHighlightColor: 'transparent' }}
                    >
                      <ChevronLeft className="w-5 h-5 text-gray-700" />
                    </button>
                  )}
                  {isRootPage && (
                    <div className="w-7 h-7 gradient-bg rounded-lg flex items-center justify-center flex-shrink-0">
                      <Heart className="w-3.5 h-3.5 text-white" />
                    </div>
                  )}
                  <h1 className="text-sm font-bold text-gray-900 truncate">{t.appTitle}</h1>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {unreadCount > 0 && (
                    <Badge className="bg-red-500 text-white h-5 px-1.5 flex items-center justify-center text-[10px]">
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
                    className="flex items-center gap-1 h-8 px-2.5 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold btn-native shadow-sm"
                    style={{ WebkitTapHighlightColor: 'transparent', touchAction: 'manipulation' }}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>{language === "fr" ? "EN" : "FR"}</span>
                  </button>
                </div>
              </div>

              {/* Settings row */}
              <div className="flex items-center gap-2 flex-wrap">
                <LiteModeToggle language={language} />
                <CozyToggle language={language} />
                <SoundToggle language={language} />
              </div>
            </div>
                  </header>
                  )}

          <div className="flex-1 bg-gray-50 main-content-with-bottom-nav w-full overflow-y-auto overflow-x-hidden" style={{ WebkitOverflowScrolling: 'touch', overscrollBehavior: 'contain', minHeight: 0 }}>
            {children}
          </div>

          {/* Mobile Bottom Navigation - Compact */}
          {showNavigation && (
            <nav className="mobile-bottom-nav md:hidden z-40" role="navigation" aria-label={language === 'fr' ? 'Navigation principale' : 'Main navigation'}>
            <div className="mobile-nav-scroll relative no-scrollbar" role="tablist" aria-label={language === 'fr' ? 'Onglets principaux' : 'Main tabs'}>
              {mobileNavigationItems.map((item) => {
                const isActive = location.pathname === item.url;
                const Icon = item.icon;

                const handleClick = (e) => {
                  e.preventDefault();
                  if (isActive) {
                    // Re-tapping active tab: scroll to top
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                  handleTabPress(item.url);
                };

                return (
                  <Link
                    key={item.title}
                    to={item.url}
                    onClick={handleClick}
                    role="tab"
                    aria-selected={isActive}
                    aria-label={item.title}
                    className={`mobile-nav-item ${isActive ? 'mobile-nav-item-active' : ''}`}
                  >
                    <div className="mobile-nav-icon-wrap">
                      <div className="relative">
                        <Icon className={`mobile-nav-icon ${item.highlight && !isActive ? '!text-orange-500' : ''}`} />
                        {typeof item.badge === 'number' && item.badge > 0 && (
                          <span className="mobile-nav-badge">
                            {item.badge > 99 ? '99' : item.badge}
                          </span>
                        )}
                        {item.badge === "NEW" && (
                          <span className="mobile-nav-new-badge">NEW</span>
                        )}
                        {item.highlight && !isActive && (
                          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
                        )}
                      </div>
                    </div>
                    <span className="mobile-nav-label">{item.title}</span>
                  </Link>
                );
              })}
            </div>
            </nav>
            )}
        </main>
      </div>

      <OfflineManager language={language} />
      {user && <PushNotificationManager user={user} language={language} />}
      {user && currentPageName !== "AIAssistant" && <ChatBotEnhanced language={language} />}
      {user && <DailyHug language={language} />}

      {!isStandaloneMode && (
        <>
          <PWAManager />
          <PWAUpdateNotification language={language} />
          <PWAInstallPromptBanner language={language} />
        </>
      )}
      {/* PWA Install Prompt removed - users can install via browser menu */}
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