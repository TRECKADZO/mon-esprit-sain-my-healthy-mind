
import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import {
  LayoutDashboard,
  Heart,
  ClipboardCheck,
  BookOpen,
  Stethoscope,
  Phone,
  Settings,
  Menu,
  Globe,
  LogOut,
  Target,
  MessageCircle,
  Home,
  DollarSign,
  Sparkles,
  BarChart3,
  Briefcase,
  Calendar, // Added Calendar icon
  Bell, // Added Bell icon
  User, // Added User icon for Portal
  Users // Added Users icon for Collaboration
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
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge"; // Added Badge import
import ChatBot from "@/components/chatbot/ChatBot";

const translations = {
  fr: {
    appTitle: "Mon Esprit Sain",
    appSubtitle: "Votre bien-être mental",
    navigation: "Navigation",
    dashboard: "Tableau de bord",
    portal: "Mon Portail",
    moodJournal: "Journal d'humeur",
    assessments: "Auto-évaluation",
    resources: "Ressources",
    therapy: "Consultations",
    emergency: "Urgence",
    goals: "Objectifs",
    community: "Communauté",
    treatmentPlans: "Plans de traitement",
    analytics: "Analyse",
    specialistDash: "Mon cabinet",
    messages: "Messages",
    appointments: "Rendez-vous",
    settings: "Paramètres",
    logout: "Déconnexion",
    home: "Accueil",
    pricing: "Tarifs",
    pathways: "Parcours",
    collaboration: "Collaboration"
  },
  en: {
    appTitle: "My Healthy Mind",
    appSubtitle: "Your mental wellness",
    navigation: "Navigation",
    dashboard: "Dashboard",
    portal: "My Portal",
    moodJournal: "Mood Journal",
    assessments: "Self-Assessment",
    resources: "Resources",
    therapy: "Therapy",
    emergency: "Emergency",
    goals: "Goals",
    community: "Community",
    treatmentPlans: "Treatment Plans",
    analytics: "Analytics",
    specialistDash: "My Practice",
    messages: "Messages",
    appointments: "Appointments",
    settings: "Settings",
    logout: "Logout",
    home: "Home",
    pricing: "Pricing",
    pathways: "Pathways",
    collaboration: "Collaboration"
  }
};

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0); // Added unreadCount state
  const t = translations[language];

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (error) {
        console.error("Error loading user:", error);
        setUser(null); // Ensure user is null if error occurs
      }
    };
    loadUser();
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

  // Load unread message count
  useEffect(() => {
    const loadUnreadCount = async () => {
      // Ensure user and email are available before trying to load conversations
      if (!user?.email) {
        setUnreadCount(0); // Reset count if user is not logged in or email is missing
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

    // Load immediately on mount and when user changes
    loadUnreadCount();

    // Refresh every 10 seconds
    const interval = setInterval(loadUnreadCount, 10000);
    return () => clearInterval(interval); // Cleanup on unmount
  }, [user]); // Rerun when user object changes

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

  const navigationItems = [
    {
      title: t.home,
      url: createPageUrl("Home"),
      icon: Home,
      show: !isSpecialist // Hide home for specialists
    },
    {
      title: t.dashboard,
      url: createPageUrl("Dashboard"),
      icon: LayoutDashboard,
      show: isPatient || !user?.profile_type // Show for patients and users without profile type
    },
    {
      title: t.portal,
      url: createPageUrl("PatientPortal"),
      icon: User,
      show: isPatient
    },
    {
      title: t.specialistDash,
      url: createPageUrl("SpecialistDashboard"),
      icon: Briefcase,
      show: isSpecialist
    },
    {
      title: t.collaboration,
      url: createPageUrl("Collaboration"), // Changed from createPageUrl("SpecialistDashboard")
      icon: Users,
      show: isSpecialist
    },
    {
      title: t.messages,
      url: createPageUrl("Messages"),
      icon: MessageCircle,
      show: true,
      badge: unreadCount
    },
    {
      title: t.appointments,
      url: createPageUrl("Appointments"),
      icon: Calendar,
      show: true
    },
    {
      title: t.moodJournal,
      url: createPageUrl("MoodJournal"),
      icon: Heart,
      show: isPatient
    },
    {
      title: t.assessments,
      url: createPageUrl("Assessments"),
      icon: ClipboardCheck,
      show: isPatient
    },
    {
      title: t.goals,
      url: createPageUrl("Goals"),
      icon: Target,
      show: isPatient
    },
    {
      title: t.treatmentPlans,
      url: createPageUrl("TreatmentPlans"),
      icon: Sparkles,
      show: isPatient
    },
    {
      title: t.pathways,
      url: createPageUrl("TherapeuticPathways"),
      icon: Sparkles,
      show: isPatient
    },
    {
      title: t.analytics,
      url: createPageUrl("MoodAnalytics"),
      icon: BarChart3,
      show: isPatient
    },
    {
      title: t.resources,
      url: createPageUrl("Resources"),
      icon: BookOpen,
      show: !isSpecialist // Hide resources for specialists
    },
    {
      title: t.therapy,
      url: createPageUrl("Therapy"),
      icon: Stethoscope,
      show: !isSpecialist // Hide therapy for specialists
    },
    {
      title: t.community,
      url: createPageUrl("Community"),
      icon: MessageCircle,
      show: true // Show for everyone including specialists
    },
    {
      title: t.emergency,
      url: createPageUrl("Emergency"),
      icon: Phone,
      show: !isSpecialist // Hide emergency for specialists
    },
    {
      title: t.pricing,
      url: createPageUrl("Pricing"),
      icon: DollarSign,
      show: !isSpecialist // Hide pricing for specialists
    },
  ].filter(item => item.show); // Filter out items that should not be shown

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
        }

        .gradient-bg {
          background: linear-gradient(135deg, var(--primary-blue) 0%, var(--primary-teal) 100%);
        }

        .glass-effect {
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(10px);
        }
      `}</style>

      <div className="min-h-screen flex w-full bg-gray-50">
        <Sidebar className="border-r border-gray-200">
          <SidebarHeader className="border-b border-gray-200 p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 gradient-bg rounded-2xl flex items-center justify-center shadow-lg">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-lg text-gray-900">{t.appTitle}</h2>
                <p className="text-xs text-gray-500">{t.appSubtitle}</p>
              </div>
            </div>
          </SidebarHeader>

          <SidebarContent className="p-3">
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
                        <Link to={item.url} className="flex items-center gap-3 px-4 py-3">
                          <div className="relative">
                            <item.icon className="w-5 h-5" />
                            {item.badge > 0 && (
                              <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                                {item.badge > 9 ? '9+' : item.badge}
                              </span>
                            )}
                          </div>
                          <span className="font-medium">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t border-gray-200 p-4 space-y-3">
            <Button
              variant="outline"
              size="sm"
              onClick={toggleLanguage}
              className="w-full justify-start gap-2"
            >
              <Globe className="w-4 h-4" />
              {language === "fr" ? "English" : "Français"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => base44.auth.logout()}
              className="w-full justify-start gap-2 text-gray-600 hover:text-red-600"
            >
              <LogOut className="w-4 h-4" />
              {t.logout}
            </Button>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col overflow-hidden">
          <header className="bg-white border-b border-gray-200 px-6 py-4 md:hidden glass-effect">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-gray-100 p-2 rounded-lg transition-colors duration-200">
                <Menu className="w-5 h-5" />
              </SidebarTrigger>
              <h1 className="text-xl font-bold">{t.appTitle}</h1>
              {unreadCount > 0 && (
                <div className="ml-auto flex items-center gap-2">
                  <Bell className="w-5 h-5 text-gray-600" />
                  <Badge className="bg-red-500 text-white min-w-[24px] h-[24px] flex items-center justify-center px-1">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </Badge>
                </div>
              )}
            </div>
          </header>

          <div className="flex-1 overflow-auto bg-gray-50">
            {children}
          </div>
        </main>
      </div>

      <ChatBot language={language} />
    </SidebarProvider>
  );
}
