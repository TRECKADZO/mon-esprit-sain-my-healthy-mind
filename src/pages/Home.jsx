import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Brain, 
  Heart, 
  Users, 
  Shield, 
  MessageCircle, 
  Calendar,
  CheckCircle,
  ArrowRight,
  Star,
  Globe,
  Phone,
  Video,
  Target,
  TrendingUp,
  Award,
  ChevronRight,
  Menu,
  X,
  LogOut,
  User,
  FileText,
  ClipboardCheck,
  Bot,
  BarChart3,
  Sparkles,
  Lock,
  Wifi,
  Smartphone,
  LineChart,
  Building2,
  Briefcase
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    tagline: "Votre bien-être mental, notre priorité",
    subtitle: "Une plateforme complète pour prendre soin de votre santé mentale",
    cta: "Commencer maintenant",
    login: "Se connecter",
    dashboard: "Mon Tableau de bord",
    logout: "Déconnexion",
    features: "Fonctionnalités",
    pricing: "Tarifs",
    about: "À propos",
    contact: "Contact",
    slide1: {
      title: "Prenez soin de votre santé mentale",
      description: "Accédez à des outils professionnels et des thérapeutes qualifiés près de chez vous"
    },
    slide2: {
      title: "Des spécialistes à votre écoute",
      description: "Trouvez le thérapeute qui vous correspond parmi nos professionnels certifiés"
    },
    slide3: {
      title: "Un suivi personnalisé",
      description: "Suivez votre évolution avec des outils d'auto-évaluation et de suivi d'humeur"
    },
    slide4: {
      title: "Une communauté bienveillante",
      description: "Partagez votre expérience dans un espace sécurisé et bienveillant"
    },
    featuresTitle: "Tout ce dont vous avez besoin",
    feature1: {
      title: "Consultations en ligne",
      description: "Consultez nos thérapeutes par vidéo, téléphone ou chat"
    },
    feature2: {
      title: "Suivi d'humeur",
      description: "Enregistrez votre humeur quotidienne et suivez votre évolution"
    },
    feature3: {
      title: "Auto-évaluations",
      description: "Tests validés scientifiquement pour évaluer votre bien-être"
    },
    feature4: {
      title: "Ressources éducatives",
      description: "Accédez à des articles, vidéos et outils pratiques"
    },
    feature5: {
      title: "Communauté de soutien",
      description: "Partagez et échangez avec d'autres personnes"
    },
    feature6: {
      title: "Objectifs personnalisés",
      description: "Définissez et suivez vos objectifs de bien-être"
    },
    feature7: {
      title: "Rapports personnalisés",
      description: "Générez des rapports détaillés de vos évaluations exportables en PDF"
    },
    feature8: {
      title: "20+ tests validés",
      description: "PHQ-9, GAD-7, DASS, COPSOQ, JCQ et bien d'autres tests scientifiques"
    },
    feature9: {
      title: "Assistant IA thérapeutique",
      description: "Un compagnon IA disponible 24/7 pour vous soutenir et vous guider"
    },
    feature10: {
      title: "Analytics avancées",
      description: "Insights prédictifs et suivi de progression avec intelligence artificielle"
    },
    feature11: {
      title: "Mode hors-ligne",
      description: "Accédez à vos données même sans connexion internet"
    },
    feature12: {
      title: "Données sécurisées",
      description: "Chiffrement de bout en bout et conformité aux normes internationales"
    },
    stats: {
      specialists: "Spécialistes",
      consultations: "Consultations",
      users: "Utilisateurs",
      satisfaction: "Satisfaction"
    },
    testimonials: "Témoignages",
    testimonial1: {
      text: "Mon Esprit Sain m'a aidé à trouver un excellent thérapeute. Je me sens beaucoup mieux aujourd'hui.",
      author: "Marie K.",
      role: "Utilisatrice"
    },
    testimonial2: {
      text: "La plateforme est intuitive et les outils de suivi sont très utiles pour mon parcours.",
      author: "Jean-Paul D.",
      role: "Utilisateur"
    },
    testimonial3: {
      text: "J'apprécie la qualité des ressources et la communauté bienveillante.",
      author: "Aminata S.",
      role: "Utilisatrice"
    },
    ctaSection: "Prêt à prendre soin de vous ?",
    ctaText: "Rejoignez des milliers de personnes qui ont choisi de prendre leur santé mentale en main",
    footer: {
      legal: "Mentions légales",
      privacy: "Confidentialité",
      terms: "Conditions d'utilisation",
      copyright: "© 2024 Mon Esprit Sain. Tous droits réservés."
    }
  },
  en: {
    tagline: "Your mental wellness, our priority",
    subtitle: "A comprehensive platform to take care of your mental health",
    cta: "Get Started",
    login: "Login",
    dashboard: "My Dashboard",
    logout: "Logout",
    features: "Features",
    pricing: "Pricing",
    about: "About",
    contact: "Contact",
    slide1: {
      title: "Take care of your mental health",
      description: "Access professional tools and qualified therapists near you"
    },
    slide2: {
      title: "Specialists listening to you",
      description: "Find the therapist that suits you among our certified professionals"
    },
    slide3: {
      title: "Personalized follow-up",
      description: "Track your progress with self-assessment and mood tracking tools"
    },
    slide4: {
      title: "A caring community",
      description: "Share your experience in a safe and caring space"
    },
    featuresTitle: "Everything you need",
    feature1: {
      title: "Online consultations",
      description: "Consult our therapists by video, phone or chat"
    },
    feature2: {
      title: "Mood tracking",
      description: "Record your daily mood and track your progress"
    },
    feature3: {
      title: "Self-assessments",
      description: "Scientifically validated tests to assess your wellbeing"
    },
    feature4: {
      title: "Educational resources",
      description: "Access articles, videos and practical tools"
    },
    feature5: {
      title: "Support community",
      description: "Share and exchange with others"
    },
    feature6: {
      title: "Personalized goals",
      description: "Set and track your wellness goals"
    },
    feature7: {
      title: "Custom reports",
      description: "Generate detailed assessment reports exportable to PDF"
    },
    feature8: {
      title: "20+ validated tests",
      description: "PHQ-9, GAD-7, DASS, COPSOQ, JCQ and many more scientific tests"
    },
    feature9: {
      title: "AI Therapeutic Assistant",
      description: "An AI companion available 24/7 to support and guide you"
    },
    feature10: {
      title: "Advanced Analytics",
      description: "Predictive insights and progress tracking with artificial intelligence"
    },
    feature11: {
      title: "Offline Mode",
      description: "Access your data even without internet connection"
    },
    feature12: {
      title: "Secure Data",
      description: "End-to-end encryption and compliance with international standards"
    },
    stats: {
      specialists: "Specialists",
      consultations: "Consultations",
      users: "Users",
      satisfaction: "Satisfaction"
    },
    testimonials: "Testimonials",
    testimonial1: {
      text: "My Healthy Mind helped me find an excellent therapist. I feel much better today.",
      author: "Marie K.",
      role: "User"
    },
    testimonial2: {
      text: "The platform is intuitive and the tracking tools are very useful for my journey.",
      author: "Jean-Paul D.",
      role: "User"
    },
    testimonial3: {
      text: "I appreciate the quality of resources and the caring community.",
      author: "Aminata S.",
      role: "User"
    },
    ctaSection: "Ready to take care of yourself?",
    ctaText: "Join thousands of people who have chosen to take control of their mental health",
    footer: {
      legal: "Legal Notice",
      privacy: "Privacy Policy",
      terms: "Terms of Use",
      copyright: "© 2024 My Healthy Mind. All rights reserved."
    }
  }
};

export default function Home() {
  const [language, setLanguage] = useState("fr");
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const t = translations[language];

  useEffect(() => {
    // Skip intro check if already on Home page from direct navigation
    if (window.location.pathname === '/' || window.location.pathname.includes('Home')) {
      return;
    }
    // Check if intro has been seen, if not redirect to Intro
    const introSeen = localStorage.getItem('intro-completed');
    if (!introSeen) {
      window.location.href = createPageUrl('Intro');
      return;
    }

    const checkAuth = async () => {
      try {
        const authenticated = await base44.auth.isAuthenticated();
        setIsAuthenticated(authenticated);
        
        if (authenticated) {
          const currentUser = await base44.auth.me();
          setUser(currentUser);
        }
      } catch (error) {
        console.error("Error checking auth:", error);
        setIsAuthenticated(false);
        setUser(null);
      }
    };
    checkAuth();
  }, []);

  const slides = [
    {
      title: t.slide1.title,
      description: t.slide1.description,
      icon: Brain,
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      title: t.slide2.title,
      description: t.slide2.description,
      icon: Users,
      gradient: "from-purple-500 to-pink-500"
    },
    {
      title: t.slide3.title,
      description: t.slide3.description,
      icon: TrendingUp,
      gradient: "from-green-500 to-emerald-500"
    },
    {
      title: t.slide4.title,
      description: t.slide4.description,
      icon: MessageCircle,
      gradient: "from-orange-500 to-red-500"
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleLogin = () => {
    base44.auth.redirectToLogin('/Dashboard');
  };

  const handleForgotPassword = () => {
    window.location.href = createPageUrl("ForgotPassword");
  };

  const handleDashboard = () => {
    window.location.href = createPageUrl("Dashboard");
  };

  const handleLogout = () => {
    base44.auth.logout();
  };

  const features = [
    { icon: Bot, title: t.feature9.title, description: t.feature9.description, color: "purple", highlight: true, badge: "IA" },
    { icon: LineChart, title: t.feature10.title, description: t.feature10.description, color: "indigo", highlight: true, badge: "NEW" },
    { icon: Video, title: t.feature1.title, description: t.feature1.description, color: "blue" },
    { icon: ClipboardCheck, title: t.feature8.title, description: t.feature8.description, color: "violet" },
    { icon: Heart, title: t.feature2.title, description: t.feature2.description, color: "pink" },
    { icon: FileText, title: t.feature7.title, description: t.feature7.description, color: "cyan" },
    { icon: MessageCircle, title: t.feature5.title, description: t.feature5.description, color: "green" },
    { icon: Target, title: t.feature6.title, description: t.feature6.description, color: "orange" },
    { icon: Wifi, title: t.feature11.title, description: t.feature11.description, color: "teal" },
    { icon: Lock, title: t.feature12.title, description: t.feature12.description, color: "gray" },
    { icon: Brain, title: t.feature4.title, description: t.feature4.description, color: "amber" },
    { icon: Shield, title: t.feature3.title, description: t.feature3.description, color: "emerald" }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/95 backdrop-blur-sm shadow-sm z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">Mon Esprit Sain</span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-6">
              <button onClick={() => setLanguage(language === "fr" ? "en" : "fr")} className="text-gray-600 hover:text-gray-900">
                <Globe className="w-5 h-5" />
              </button>

              
              {isAuthenticated ? (
                <>
                  <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 rounded-lg">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">
                        {user?.full_name?.[0]?.toUpperCase()}
                      </span>
                    </div>
                    <span className="text-sm font-medium text-gray-700">{user?.full_name}</span>
                  </div>
                  <Button onClick={handleDashboard} className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white">
                    <User className="w-4 h-4 mr-2" />
                    {t.dashboard}
                  </Button>
                  <Button onClick={handleLogout} variant="outline">
                    <LogOut className="w-4 h-4 mr-2" />
                    {t.logout}
                  </Button>
                </>
              ) : (
                <>
                  <Button onClick={handleLogin} variant="outline">
                    {t.login}
                  </Button>
                  <Button onClick={handleLogin} className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white">
                    {t.cta}
                  </Button>
                  <button
                    onClick={handleForgotPassword}
                    className="text-sm text-gray-600 hover:text-gray-900 underline"
                  >
                    {language === 'fr' ? 'Mot de passe oublié ?' : 'Forgot password?'}
                  </button>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden">
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-t"
            >
              <div className="px-4 py-4 space-y-3">
                
                {isAuthenticated ? (
                  <>
                    <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 rounded-lg mb-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-sm">
                          {user?.full_name?.[0]?.toUpperCase()}
                        </span>
                      </div>
                      <span className="text-sm font-medium text-gray-700">{user?.full_name}</span>
                    </div>
                    <Button onClick={handleDashboard} className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
                      <User className="w-4 h-4 mr-2" />
                      {t.dashboard}
                    </Button>
                    <Button onClick={handleLogout} variant="outline" className="w-full">
                      <LogOut className="w-4 h-4 mr-2" />
                      {t.logout}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button onClick={handleLogin} variant="outline" className="w-full">
                      {t.login}
                    </Button>
                    <Button onClick={handleLogin} className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
                      {t.cta}
                    </Button>
                    <button
                      onClick={handleForgotPassword}
                      className="text-sm text-gray-600 hover:text-gray-900 underline w-full"
                    >
                      {language === 'fr' ? 'Mot de passe oublié ?' : 'Forgot password?'}
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section with Image */}
      <section className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-50 via-cyan-50 to-purple-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-12">
            <div>
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
                {t.tagline}
              </h1>
              <p className="text-xl text-gray-600 mb-8">
                {t.subtitle}
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                {isAuthenticated ? (
                  <>
                    <Button 
                      onClick={handleDashboard}
                      size="lg"
                      className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white text-lg px-8 py-6"
                    >
                      <User className="w-5 h-5 mr-2" />
                      {t.dashboard}
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                    <Button 
                      onClick={handleLogout}
                      variant="outline"
                      size="lg"
                      className="text-lg px-8 py-6"
                    >
                      <LogOut className="w-5 h-5 mr-2" />
                      {t.logout}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button 
                      onClick={handleLogin}
                      size="lg"
                      className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white text-lg px-8 py-6"
                    >
                      {t.cta}
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                    <div className="flex flex-col gap-2">
                      <Button 
                        onClick={handleLogin}
                        variant="outline"
                        size="lg"
                        className="text-lg px-8 py-6"
                      >
                        {t.login}
                      </Button>
                      <button
                        onClick={handleForgotPassword}
                        className="text-sm text-gray-600 hover:text-gray-900 underline"
                      >
                        {language === 'fr' ? 'Mot de passe oublié ?' : 'Forgot password?'}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
            
            {/* Hero Image */}
            <div className="relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <img 
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69111aa5f800dc723a275a26/865fb195d_Capture.PNG"
                  alt="Consultation thérapie"
                  className="w-full h-auto"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-500/20 to-transparent" />
              </div>
              
              {/* Floating badges */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">2000+</p>
                    <p className="text-sm text-gray-600">Consultations</p>
                  </div>
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="absolute -top-6 -right-6 bg-white rounded-2xl shadow-xl p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl flex items-center justify-center">
                    <Star className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">98%</p>
                    <p className="text-sm text-gray-600">Satisfaction</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Slides Section */}
          <div className="relative h-[350px] md:h-[400px] mt-16">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0"
              >
                <Card className="h-full border-none shadow-2xl">
                  <CardContent className="h-full flex flex-col items-center justify-center p-8 md:p-12">
                    <div className={`w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br ${slides[currentSlide].gradient} rounded-3xl flex items-center justify-center shadow-2xl mb-6`}>
                      {React.createElement(slides[currentSlide].icon, { className: "w-10 h-10 md:w-12 md:h-12 text-white" })}
                    </div>
                    <h2 className="text-2xl md:text-4xl font-bold text-gray-900 text-center mb-4">
                      {slides[currentSlide].title}
                    </h2>
                    <p className="text-lg md:text-xl text-gray-600 text-center max-w-2xl">
                      {slides[currentSlide].description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex justify-center gap-2 mt-6">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`w-3 h-3 rounded-full transition-all ${
                  index === currentSlide ? 'bg-blue-500 w-8' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Banner */}
      <section className="py-8 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap justify-center items-center gap-8 text-white text-center">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              <span className="font-medium">{language === 'fr' ? 'IA 24/7' : 'AI 24/7'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              <span className="font-medium">{language === 'fr' ? 'Données chiffrées' : 'Encrypted Data'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Smartphone className="w-5 h-5" />
              <span className="font-medium">{language === 'fr' ? 'App PWA' : 'PWA App'}</span>
            </div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              <span className="font-medium">{language === 'fr' ? 'Analytics prédictives' : 'Predictive Analytics'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5" />
              <span className="font-medium">{language === 'fr' ? '14 pays africains' : '14 African countries'}</span>
            </div>
          </div>
        </div>
      </section>

      {/* B2B Section - Enhanced */}
      <section className="py-20 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <div className="flex items-center justify-center gap-3 mb-6">
                <Building2 className="w-16 h-16" />
                <Sparkles className="w-12 h-12" />
              </div>
              <h2 className="text-4xl md:text-5xl font-bold mb-4">
                {language === 'fr' ? 'Programme B2B avec IA' : 'B2B Program with AI'}
              </h2>
              <p className="text-xl mb-8 text-white/90 max-w-3xl mx-auto">
                {language === 'fr' 
                  ? 'Transformez le bien-être de vos équipes avec notre plateforme intelligente. Défis automatiques, analytics en temps réel et engagement gamifié.'
                  : 'Transform your teams\' wellness with our intelligent platform. Automated challenges, real-time analytics and gamified engagement.'}
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="p-6 bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 hover:bg-white/20 transition-all"
              >
                <Sparkles className="w-10 h-10 mx-auto mb-3 text-yellow-300" />
                <h3 className="font-bold mb-2">{language === 'fr' ? 'Défis IA personnalisés' : 'AI-Personalized Challenges'}</h3>
                <p className="text-sm text-white/80">{language === 'fr' ? 'Génération automatique selon votre secteur' : 'Auto-generation based on your industry'}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="p-6 bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 hover:bg-white/20 transition-all"
              >
                <Award className="w-10 h-10 mx-auto mb-3 text-green-300" />
                <h3 className="font-bold mb-2">{language === 'fr' ? 'Gamification' : 'Gamification'}</h3>
                <p className="text-sm text-white/80">{language === 'fr' ? 'Points, badges et classements' : 'Points, badges and leaderboards'}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="p-6 bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 hover:bg-white/20 transition-all"
              >
                <BarChart3 className="w-10 h-10 mx-auto mb-3 text-blue-300" />
                <h3 className="font-bold mb-2">{language === 'fr' ? 'Dashboard RH' : 'HR Dashboard'}</h3>
                <p className="text-sm text-white/80">{language === 'fr' ? 'Analytics anonymisés en temps réel' : 'Real-time anonymized analytics'}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 }}
                className="p-6 bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 hover:bg-white/20 transition-all"
              >
                <Users className="w-10 h-10 mx-auto mb-3 text-pink-300" />
                <h3 className="font-bold mb-2">{language === 'fr' ? 'Onboarding guidé' : 'Guided Onboarding'}</h3>
                <p className="text-sm text-white/80">{language === 'fr' ? 'Déploiement en 5 minutes' : '5-minute deployment'}</p>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5 }}
              className="text-center"
            >
              <Link to={createPageUrl("OrganizationSignup")}>
                <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100 text-lg px-8 py-6 shadow-2xl">
                  <Building2 className="w-5 h-5 mr-2" />
                  {language === 'fr' ? 'Démarrer maintenant - Essai gratuit' : 'Start Now - Free Trial'}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <p className="text-sm text-white/80 mt-4">
                {language === 'fr' ? '✓ Sans carte bancaire • ✓ 14 jours d\'essai' : '✓ No credit card • ✓ 14-day trial'}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Specialist CTA Section */}
      <section className="py-16 bg-gradient-to-br from-emerald-600 to-teal-600 text-white">
        <div className="max-w-5xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <Briefcase className="w-14 h-14 mx-auto mb-4" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              {language === 'fr' ? 'Vous êtes thérapeute ?' : 'Are you a therapist?'}
            </h2>
            <p className="text-xl mb-6 text-white/90">
              {language === 'fr' 
                ? 'Rejoignez notre réseau de professionnels et développez votre pratique avec nos outils modernes.'
                : 'Join our network of professionals and grow your practice with our modern tools.'}
            </p>
            <div className="flex flex-wrap justify-center gap-4 mb-8">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur px-4 py-2 rounded-full">
                <Calendar className="w-5 h-5" />
                <span>{language === 'fr' ? 'Agenda intelligent' : 'Smart scheduling'}</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur px-4 py-2 rounded-full">
                <Video className="w-5 h-5" />
                <span>{language === 'fr' ? 'Téléconsultation' : 'Teleconsultation'}</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur px-4 py-2 rounded-full">
                <Bot className="w-5 h-5" />
                <span>{language === 'fr' ? 'Assistant IA' : 'AI Assistant'}</span>
              </div>
            </div>
            <Button size="lg" className="bg-white text-emerald-600 hover:bg-gray-100 text-lg px-8 py-6">
              <Briefcase className="w-5 h-5 mr-2" />
              {language === 'fr' ? 'Rejoindre comme professionnel' : 'Join as Professional'}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            {language === 'fr' ? 'Nos valeurs' : 'Our values'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { 
                label: language === 'fr' ? 'Confidentialité' : 'Privacy', 
                description: language === 'fr' ? 'Vos données sont protégées' : 'Your data is protected',
                icon: Shield, 
                color: "from-blue-500 to-cyan-500" 
              },
              { 
                label: language === 'fr' ? 'Accessible' : 'Accessible', 
                description: language === 'fr' ? 'Disponible 24/7' : 'Available 24/7',
                icon: Globe, 
                color: "from-purple-500 to-pink-500" 
              },
              { 
                label: language === 'fr' ? 'Bienveillance' : 'Caring', 
                description: language === 'fr' ? 'Communauté soutenante' : 'Supportive community',
                icon: Heart, 
                color: "from-green-500 to-emerald-500" 
              },
              { 
                label: language === 'fr' ? 'Professionnel' : 'Professional', 
                description: language === 'fr' ? 'Approche scientifique' : 'Scientific approach',
                icon: CheckCircle, 
                color: "from-amber-500 to-orange-500" 
              }
            ].map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className={`inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br ${value.color} rounded-2xl mb-4 shadow-lg`}>
                  {React.createElement(value.icon, { className: "w-7 h-7 text-white" })}
                </div>
                <p className="text-2xl font-bold text-gray-900 mb-2">{value.label}</p>
                <p className="text-sm text-gray-600">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Therapist Marketplace CTA */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center justify-center gap-3 mb-6">
              <Users className="w-12 h-12 text-blue-600" />
              <Video className="w-12 h-12 text-purple-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              {language === 'fr' ? 'Trouvez votre thérapeute idéal' : 'Find Your Perfect Therapist'}
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              {language === 'fr' 
                ? 'Plus de 50 professionnels qualifiés prêts à vous accompagner. Recherchez par spécialité, localisation, et disponibilité.'
                : 'Over 50 qualified professionals ready to support you. Search by specialty, location, and availability.'}
            </p>
            <Link to={createPageUrl("TherapistMarketplace")}>
              <Button size="lg" className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-lg px-8 py-6">
                <Users className="w-5 h-5 mr-2" />
                {language === 'fr' ? 'Explorer les thérapeutes' : 'Explore Therapists'}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">
            {t.featuresTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={`border-none shadow-lg hover:shadow-2xl transition-all h-full ${feature.highlight ? 'ring-2 ring-purple-400 ring-offset-2' : ''}`}>
                  <CardContent className="p-6 relative">
                    {feature.badge && (
                      <span className={`absolute top-3 right-3 ${feature.badge === 'IA' ? 'bg-gradient-to-r from-violet-500 to-purple-600' : 'bg-gradient-to-r from-pink-500 to-rose-500'} text-white text-xs font-bold px-2 py-1 rounded-full`}>
                        {feature.badge}
                      </span>
                    )}
                    <div className={`w-12 h-12 bg-gradient-to-br from-${feature.color}-400 to-${feature.color}-500 rounded-xl flex items-center justify-center mb-4 shadow-lg`}>
                      {React.createElement(feature.icon, { className: "w-6 h-6 text-white" })}
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">
            {t.testimonials}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[t.testimonial1, t.testimonial2, t.testimonial3].map((testimonial, index) => (
              <Card key={index} className="border-none shadow-lg">
                <CardContent className="p-8">
                  <div className="flex mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-gray-700 mb-6 italic">"{testimonial.text}"</p>
                  <div>
                    <p className="font-bold text-gray-900">{testimonial.author}</p>
                    <p className="text-sm text-gray-500">{testimonial.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-blue-500 via-cyan-500 to-purple-500">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            {t.ctaSection}
          </h2>
          <p className="text-xl text-white/90 mb-8">
            {t.ctaText}
          </p>
          {isAuthenticated ? (
            <Button 
              onClick={handleDashboard}
              size="lg" 
              className="bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-6 shadow-2xl"
            >
              <User className="w-5 h-5 mr-2" />
              {t.dashboard}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          ) : (
            <Button 
              onClick={handleLogin}
              size="lg" 
              className="bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-6 shadow-2xl"
            >
              {t.cta}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold">Mon Esprit Sain</span>
              </div>
              <p className="text-gray-400">
                {t.subtitle}
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">{language === "fr" ? "Nos offres" : "Our plans"}</h4>
              <div className="space-y-2">
                <p className="text-gray-400">
                  {language === "fr" 
                    ? "✨ Gratuit pour les patients"
                    : "✨ Free for patients"}
                </p>
                <Link to={createPageUrl("Pricing")} className="block text-gray-400 hover:text-white">
                  {language === "fr" ? "Voir les tarifs professionnels →" : "See professional pricing →"}
                </Link>
              </div>
            </div>
            <div>
              <h4 className="font-bold mb-4">Contact</h4>
              <p className="text-gray-400 mb-2">
                <Phone className="w-4 h-4 inline mr-2" />
                +225 XX XX XX XX XX
              </p>
              <p className="text-gray-400">
                contact@monespritsain.com
              </p>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">
              {t.footer.copyright}
            </p>
            <div className="flex gap-6 text-sm">
              <Link to={createPageUrl("Legal")} className="text-gray-400 hover:text-white">
                {t.footer.legal}
              </Link>
              <Link to={createPageUrl("Privacy")} className="text-gray-400 hover:text-white">
                {t.footer.privacy}
              </Link>
              <Link to={createPageUrl("Terms")} className="text-gray-400 hover:text-white">
                {t.footer.terms}
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}