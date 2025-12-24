import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Stethoscope,
  Heart,
  Brain,
  Moon,
  MessageCircle,
  Sparkles,
  Target,
  ClipboardCheck,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Globe,
  Bell,
  Zap,
  BookOpen,
  Calendar,
  Briefcase
} from "lucide-react";

const translations = {
  fr: {
    steps: {
      welcome: "Bienvenue",
      profile: "Votre profil",
      country: "Localisation",
      interests: "Vos intérêts",
      features: "Découverte",
      notifications: "Notifications",
      ready: "Prêt !"
    },
    welcome: {
      title: "Bienvenue sur Mon Esprit Sain ! 🎉",
      subtitle: "Votre compagnon pour un bien-être mental équilibré",
      description: "Nous allons personnaliser votre expérience en quelques étapes simples.",
      start: "Commencer"
    },
    profile: {
      title: "Qui êtes-vous ?",
      subtitle: "Choisissez le profil qui vous correspond",
      patient: {
        title: "Patient",
        description: "Je cherche du soutien pour mon bien-être mental",
        features: ["Journal d'humeur", "Auto-évaluations", "Ressources", "Communauté"]
      },
      specialist: {
        title: "Professionnel",
        description: "Je suis un professionnel de la santé mentale",
        features: ["Gestion patients", "Consultations", "Calendrier", "Rapports"]
      },
      organization: {
        title: "Entreprise",
        description: "Je souhaite offrir ce service à mes employés",
        features: ["Bien-être employés", "Analyses agrégées", "Dashboard RH", "RGPD"]
      }
    },
    country: {
      title: "Où êtes-vous situé ?",
      subtitle: "Pour vous proposer des ressources locales",
      placeholder: "Sélectionnez votre pays"
    },
    interests: {
      title: "Qu'est-ce qui vous intéresse ?",
      subtitle: "Sélectionnez les domaines pour personnaliser votre contenu",
      options: [
        { id: "anxiety", label: "Anxiété", icon: Brain },
        { id: "depression", label: "Dépression", icon: Heart },
        { id: "stress", label: "Stress", icon: Zap },
        { id: "sleep", label: "Sommeil", icon: Moon },
        { id: "relationships", label: "Relations", icon: Users },
        { id: "selfCare", label: "Bien-être", icon: Sparkles }
      ]
    },
    features: {
      title: "Découvrez les fonctionnalités",
      subtitle: "Voici ce que vous pouvez faire avec l'application",
      items: [
        { icon: Heart, title: "Journal d'humeur", description: "Suivez vos émotions quotidiennes" },
        { icon: ClipboardCheck, title: "Auto-évaluations", description: "Tests validés scientifiquement" },
        { icon: MessageCircle, title: "Consultations", description: "Connectez-vous avec des spécialistes" },
        { icon: Target, title: "Objectifs", description: "Définissez et atteignez vos buts" },
        { icon: BookOpen, title: "Ressources", description: "Articles et exercices personnalisés" },
        { icon: Users, title: "Communauté", description: "Groupes de soutien bienveillants" }
      ]
    },
    notifications: {
      title: "Restez connecté",
      subtitle: "Configurez vos préférences de notifications",
      dailyReminder: "Rappel quotidien pour le journal d'humeur",
      weeklyTips: "Conseils de bien-être hebdomadaires",
      appointmentReminders: "Rappels de rendez-vous"
    },
    ready: {
      title: "Vous êtes prêt ! 🚀",
      subtitle: "Votre profil est configuré",
      description: "Commencez votre parcours vers un meilleur bien-être mental.",
      cta: "Accéder au tableau de bord"
    },
    navigation: {
      next: "Suivant",
      prev: "Précédent",
      skip: "Passer",
      finish: "Terminer"
    }
  },
  en: {
    steps: {
      welcome: "Welcome",
      profile: "Your profile",
      country: "Location",
      interests: "Interests",
      features: "Discovery",
      notifications: "Notifications",
      ready: "Ready!"
    },
    welcome: {
      title: "Welcome to My Healthy Mind! 🎉",
      subtitle: "Your companion for balanced mental wellness",
      description: "We'll personalize your experience in a few simple steps.",
      start: "Get Started"
    },
    profile: {
      title: "Who are you?",
      subtitle: "Choose the profile that fits you",
      patient: {
        title: "Patient",
        description: "I'm looking for support for my mental wellbeing",
        features: ["Mood journal", "Self-assessments", "Resources", "Community"]
      },
      specialist: {
        title: "Professional",
        description: "I'm a mental health professional",
        features: ["Patient management", "Consultations", "Calendar", "Reports"]
      },
      organization: {
        title: "Organization",
        description: "I want to offer this service to my employees",
        features: ["Employee wellness", "Aggregated analytics", "HR Dashboard", "GDPR"]
      }
    },
    country: {
      title: "Where are you located?",
      subtitle: "To offer you local resources",
      placeholder: "Select your country"
    },
    interests: {
      title: "What interests you?",
      subtitle: "Select areas to personalize your content",
      options: [
        { id: "anxiety", label: "Anxiety", icon: Brain },
        { id: "depression", label: "Depression", icon: Heart },
        { id: "stress", label: "Stress", icon: Zap },
        { id: "sleep", label: "Sleep", icon: Moon },
        { id: "relationships", label: "Relationships", icon: Users },
        { id: "selfCare", label: "Wellness", icon: Sparkles }
      ]
    },
    features: {
      title: "Discover the features",
      subtitle: "Here's what you can do with the app",
      items: [
        { icon: Heart, title: "Mood Journal", description: "Track your daily emotions" },
        { icon: ClipboardCheck, title: "Self-assessments", description: "Scientifically validated tests" },
        { icon: MessageCircle, title: "Consultations", description: "Connect with specialists" },
        { icon: Target, title: "Goals", description: "Set and achieve your objectives" },
        { icon: BookOpen, title: "Resources", description: "Personalized articles and exercises" },
        { icon: Users, title: "Community", description: "Supportive peer groups" }
      ]
    },
    notifications: {
      title: "Stay connected",
      subtitle: "Configure your notification preferences",
      dailyReminder: "Daily mood journal reminder",
      weeklyTips: "Weekly wellness tips",
      appointmentReminders: "Appointment reminders"
    },
    ready: {
      title: "You're ready! 🚀",
      subtitle: "Your profile is set up",
      description: "Start your journey toward better mental wellness.",
      cta: "Go to dashboard"
    },
    navigation: {
      next: "Next",
      prev: "Previous",
      skip: "Skip",
      finish: "Finish"
    }
  }
};

const countries = [
  { code: "CI", name: "Côte d'Ivoire", flag: "🇨🇮" },
  { code: "SN", name: "Sénégal", flag: "🇸🇳" },
  { code: "CM", name: "Cameroun", flag: "🇨🇲" },
  { code: "BJ", name: "Bénin", flag: "🇧🇯" },
  { code: "BF", name: "Burkina Faso", flag: "🇧🇫" },
  { code: "ML", name: "Mali", flag: "🇲🇱" },
  { code: "GN", name: "Guinée", flag: "🇬🇳" },
  { code: "TG", name: "Togo", flag: "🇹🇬" },
  { code: "NE", name: "Niger", flag: "🇳🇪" },
  { code: "GA", name: "Gabon", flag: "🇬🇦" },
  { code: "CG", name: "Congo", flag: "🇨🇬" },
  { code: "CD", name: "RD Congo", flag: "🇨🇩" },
  { code: "FR", name: "France", flag: "🇫🇷" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "BE", name: "Belgique", flag: "🇧🇪" },
  { code: "CH", name: "Suisse", flag: "🇨🇭" }
];

export default function OnboardingWizard({ open, language = "fr", user }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [profileType, setProfileType] = useState(null);
  const [country, setCountry] = useState("");
  const [interests, setInterests] = useState([]);
  const [notifications, setNotifications] = useState({
    dailyReminder: true,
    weeklyTips: true,
    appointmentReminders: true
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [invitationToken, setInvitationToken] = useState(null);
  
  const t = translations[language];

  // Détecter le token d'invitation dans l'URL ou localStorage
  useEffect(() => {
    // Vérifier l'URL d'abord
    const params = new URLSearchParams(window.location.hash.split('?')[1]);
    const urlToken = params.get('token');
    
    // Vérifier localStorage ensuite
    const storedToken = localStorage.getItem('patient_invitation_token');
    
    const token = urlToken || storedToken;
    
    if (token) {
      setInvitationToken(token);
      // Pré-sélectionner "patient" automatiquement
      setProfileType('patient');
      console.log('Invitation token detected, auto-selecting patient profile:', token);
    }
  }, []);
  
  // Define steps based on profile type
  const getSteps = () => {
    if (profileType === 'specialist') {
      return ['welcome', 'profile', 'country', 'features', 'ready'];
    }
    return ['welcome', 'profile', 'country', 'interests', 'features', 'notifications', 'ready'];
  };
  
  const steps = getSteps();
  const currentStepName = steps[currentStep];
  const totalSteps = steps.length;
  const progress = ((currentStep + 1) / totalSteps) * 100;

  const completeMutation = useMutation({
    mutationFn: async () => {
      // Update user profile
      await base44.auth.updateMe({
        profile_type: profileType,
        country: country,
        interests: interests,
        profile_completed: true,
        onboarding_completed: true
      });

      // Create or update user settings
      const settings = await base44.entities.UserSettings.list();
      const settingsData = {
        language: language,
        mood_reminders: notifications.dailyReminder,
        wellness_tips: notifications.weeklyTips,
        assessment_reminders: notifications.appointmentReminders,
        emergency_contact_country: country,
        onboarding_completed: true
      };

      if (settings.length === 0) {
        await base44.entities.UserSettings.create(settingsData);
      } else {
        await base44.entities.UserSettings.update(settings[0].id, settingsData);
      }

      // Create user progress for gamification
      const progress = await base44.entities.UserProgress.list();
      if (progress.length === 0) {
        await base44.entities.UserProgress.create({
          total_points: 50, // Welcome bonus
          level: 1,
          badges: [{
            id: 'welcome',
            name: language === 'fr' ? 'Bienvenue' : 'Welcome',
            description: language === 'fr' ? 'A rejoint la communauté' : 'Joined the community',
            icon: '🎉',
            earned_date: new Date().toISOString()
          }],
          current_streak: 0,
          longest_streak: 0
        });
      }

      // Si token d'invitation présent, créer automatiquement le lien patient-thérapeute
      if (invitationToken && profileType === 'patient') {
        try {
          console.log('Creating patient-therapist link with token:', invitationToken);
          
          // Récupérer l'invitation
          const invitations = await base44.entities.PatientInvitation.filter({
            invitation_token: invitationToken
          });

          if (invitations.length > 0) {
            const invitation = invitations[0];

            // Vérifier si le lien n'existe pas déjà
            const existingLinks = await base44.entities.PatientTherapistLink.filter({
              patient_email: user.email,
              therapist_email: invitation.therapist_email
            });

            if (existingLinks.length === 0) {
              // Créer le lien
              await base44.entities.PatientTherapistLink.create({
                patient_email: user.email,
                patient_name: user.full_name || user.email,
                therapist_email: invitation.therapist_email,
                therapist_name: invitation.therapist_name,
                linked_date: new Date().toISOString(),
                status: 'active',
                can_view_assessments: true,
                can_view_sessions: true,
                notes: `Lié automatiquement via invitation le ${new Date().toLocaleDateString('fr-FR')}`
              });

              console.log('Patient-therapist link created successfully');
            }
          }
        } catch (error) {
          console.error('Error creating patient-therapist link:', error);
          // Continue même si ça échoue
        } finally {
          // Nettoyer le token du localStorage
          localStorage.removeItem('patient_invitation_token');
        }
      }
    },
    onSuccess: () => {
      window.location.href = '/Dashboard';
    },
  });

  const handleNext = () => {
    // Redirect organization to dedicated signup
    if (currentStepName === 'profile' && profileType === 'organization') {
      window.location.href = '/#/OrganizationSignup';
      return;
    }
    
    // Redirect specialist to dedicated profile setup
    if (currentStepName === 'profile' && profileType === 'specialist') {
      // Save profile type first
      base44.auth.updateMe({ profile_type: 'specialist' }).then(() => {
        window.location.href = '/#/SpecialistProfileSetup';
      });
      return;
    }
    
    // Redirect patient with invitation token to dedicated signup
    if (currentStepName === 'profile' && profileType === 'patient' && invitationToken) {
      window.location.href = `/#/PatientSignup?code=${invitationToken}`;
      return;
    }
    
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleFinish = () => {
    setIsProcessing(true);
    completeMutation.mutate();
  };

  const toggleInterest = (id) => {
    setInterests(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const canProceed = () => {
    switch (currentStepName) {
      case 'profile':
        return !!profileType;
      case 'country':
        return !!country;
      default:
        return true;
    }
  };

  const renderStepContent = () => {
    switch (currentStepName) {
      case 'welcome':
        return (
          <div className="text-center py-6 flex flex-col items-center justify-center min-h-[50vh]">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", duration: 0.6 }}
              className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-5 shadow-2xl"
            >
              <Heart className="w-10 h-10 md:w-12 md:h-12 text-white" />
            </motion.div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2 px-2">{t.welcome.title}</h2>
            <p className="text-base md:text-xl text-gray-600 mb-3 px-4">{t.welcome.subtitle}</p>
            <p className="text-sm text-gray-500 px-6">{t.welcome.description}</p>
          </div>
        );

      case 'profile':
        return (
          <div className="py-4">
            {invitationToken && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-center">
                <p className="text-sm text-blue-900 font-medium">
                  {language === 'fr' ? '✨ Vous êtes invité par un thérapeute' : '✨ You are invited by a therapist'}
                </p>
              </div>
            )}
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-1 text-center">{t.profile.title}</h2>
            <p className="text-sm text-gray-600 mb-4 text-center">{t.profile.subtitle}</p>
            
            <div className="space-y-3">
              {[
                { type: 'patient', icon: Users, gradient: 'from-blue-500 to-cyan-500', data: t.profile.patient },
                { type: 'specialist', icon: Stethoscope, gradient: 'from-purple-500 to-pink-500', data: t.profile.specialist },
                { type: 'organization', icon: Briefcase, gradient: 'from-green-500 to-emerald-500', data: t.profile.organization }
              ].map((profile) => (
                <motion.div
                  key={profile.type}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setProfileType(profile.type)}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all active:scale-98 ${
                    profileType === profile.type
                      ? 'border-blue-500 bg-blue-50 shadow-lg'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-14 h-14 bg-gradient-to-br ${profile.gradient} rounded-xl flex items-center justify-center shadow-lg flex-shrink-0`}>
                      <profile.icon className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="text-lg font-bold text-gray-900">{profile.data.title}</h3>
                        {profileType === profile.type && (
                          <CheckCircle className="w-5 h-5 text-blue-500 flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-gray-600 text-xs mb-2">{profile.data.description}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {profile.data.features.map((feature, idx) => (
                          <span key={idx} className="text-[10px] px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                            {feature}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        );

      case 'country':
        return (
          <div className="py-4">
            <div className="text-center mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Globe className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">{t.country.title}</h2>
              <p className="text-sm text-gray-600">{t.country.subtitle}</p>
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              {countries.map((c) => (
                <motion.div
                  key={c.code}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCountry(c.code)}
                  className={`p-3 rounded-xl border-2 cursor-pointer text-center transition-all active:scale-95 ${
                    country === c.code
                      ? 'border-green-500 bg-green-50 shadow-md'
                      : 'border-gray-200'
                  }`}
                >
                  <span className="text-2xl block mb-1">{c.flag}</span>
                  <span className="text-[10px] font-medium text-gray-900 line-clamp-1">{c.name}</span>
                </motion.div>
              ))}
            </div>
          </div>
        );

      case 'interests':
        const interestOptions = t.interests.options;
        return (
          <div className="py-4">
            <div className="text-center mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">{t.interests.title}</h2>
              <p className="text-sm text-gray-600">{t.interests.subtitle}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              {interestOptions.map((option) => {
                const Icon = option.icon;
                const isSelected = interests.includes(option.id);
                return (
                  <motion.div
                    key={option.id}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => toggleInterest(option.id)}
                    className={`p-3 rounded-xl border-2 cursor-pointer transition-all active:scale-95 ${
                      isSelected
                        ? 'border-purple-500 bg-purple-50 shadow-md'
                        : 'border-gray-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isSelected ? 'bg-purple-100' : 'bg-gray-100'}`}>
                        <Icon className={`w-5 h-5 ${isSelected ? 'text-purple-600' : 'text-gray-500'}`} />
                      </div>
                      <span className={`font-medium text-sm ${isSelected ? 'text-purple-900' : 'text-gray-700'}`}>
                        {option.label}
                      </span>
                      {isSelected && (
                        <CheckCircle className="w-4 h-4 text-purple-600 ml-auto flex-shrink-0" />
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        );

      case 'features':
        return (
          <div className="py-4">
            <div className="text-center mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">{t.features.title}</h2>
              <p className="text-sm text-gray-600">{t.features.subtitle}</p>
            </div>
            
            <div className="space-y-2">
              {t.features.items.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.08 }}
                    className="p-3 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100 flex items-center gap-3"
                  >
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Icon className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 text-sm">{item.title}</h4>
                      <p className="text-xs text-gray-600">{item.description}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        );

      case 'notifications':
        return (
          <div className="py-4">
            <div className="text-center mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Bell className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">{t.notifications.title}</h2>
              <p className="text-sm text-gray-600">{t.notifications.subtitle}</p>
            </div>
            
            <div className="space-y-2">
              {[
                { key: 'dailyReminder', label: t.notifications.dailyReminder, icon: Heart },
                { key: 'weeklyTips', label: t.notifications.weeklyTips, icon: Sparkles },
                { key: 'appointmentReminders', label: t.notifications.appointmentReminders, icon: Calendar }
              ].map((item) => {
                const Icon = item.icon;
                const isEnabled = notifications[item.key];
                return (
                  <motion.div
                    key={item.key}
                    whileTap={{ scale: 0.98 }}
                    className={`flex items-center gap-3 p-4 rounded-xl cursor-pointer transition-all active:scale-98 ${
                      isEnabled ? 'bg-yellow-50 border-2 border-yellow-400' : 'bg-gray-50 border-2 border-transparent'
                    }`}
                    onClick={() => setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key] }))}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isEnabled ? 'bg-yellow-100' : 'bg-gray-200'}`}>
                      <Icon className={`w-5 h-5 ${isEnabled ? 'text-yellow-600' : 'text-gray-500'}`} />
                    </div>
                    <span className={`flex-1 font-medium text-sm ${isEnabled ? 'text-gray-900' : 'text-gray-600'}`}>{item.label}</span>
                    <Checkbox
                      checked={isEnabled}
                      onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, [item.key]: checked }))}
                    />
                  </motion.div>
                );
              })}
            </div>
          </div>
        );

      case 'ready':
        return (
          <div className="text-center py-6 flex flex-col items-center justify-center min-h-[50vh]">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", duration: 0.8 }}
              className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-2xl"
            >
              <CheckCircle className="w-10 h-10 text-white" />
            </motion.div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.ready.title}</h2>
            <p className="text-base text-gray-600 mb-1">{t.ready.subtitle}</p>
            <p className="text-sm text-gray-500 mb-5 px-4">{t.ready.description}</p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl w-full max-w-xs"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-lg">+50</span>
              </div>
              <div className="text-left">
                <p className="font-bold text-blue-900 text-sm">{language === 'fr' ? 'Points de bienvenue' : 'Welcome points'}</p>
                <p className="text-xs text-blue-700">{language === 'fr' ? 'Badge "Bienvenue" débloqué ! 🎉' : '"Welcome" badge unlocked! 🎉'}</p>
              </div>
            </motion.div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <style>{`
        .onboarding-container {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 9999;
          background: white;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .onboarding-scroll {
          flex: 1;
          overflow-y: scroll !important;
          -webkit-overflow-scrolling: touch;
          overscroll-behavior: contain;
        }
        .onboarding-header, .onboarding-footer {
          flex-shrink: 0;
        }
      `}</style>
      <div className="onboarding-container">
        {/* Progress bar */}
        <div className="onboarding-header">
          <div className="h-1 bg-gray-100">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Step indicators */}
          <div className="flex justify-center gap-1.5 py-3 border-b px-4 overflow-x-auto">
            {steps.map((step, index) => (
              <div
                key={step}
                className={`flex items-center ${index < steps.length - 1 ? 'gap-1.5' : ''}`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                    index < currentStep
                      ? 'bg-green-500 text-white'
                      : index === currentStep
                      ? 'bg-blue-500 text-white shadow-lg'
                      : 'bg-gray-200 text-gray-400'
                  }`}
                >
                  {index < currentStep ? <CheckCircle className="w-3.5 h-3.5" /> : index + 1}
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-4 md:w-6 h-0.5 flex-shrink-0 ${index < currentStep ? 'bg-green-500' : 'bg-gray-200'}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="onboarding-scroll px-4 py-4">
          {renderStepContent()}
        </div>

        {/* Navigation */}
        <div className="onboarding-footer border-t bg-white px-4 py-3 pb-6 flex items-center justify-between gap-3">
          <Button
            variant="outline"
            onClick={handlePrev}
            disabled={currentStep === 0}
            size="lg"
            className="flex-1 h-12"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            {t.navigation.prev}
          </Button>

          <span className="text-sm text-gray-500 font-medium flex-shrink-0 px-2">
            {currentStep + 1}/{totalSteps}
          </span>

          {currentStepName === 'ready' ? (
            <Button
              onClick={handleFinish}
              disabled={isProcessing}
              size="lg"
              className="flex-1 h-12 bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white"
            >
              {isProcessing ? '...' : (language === 'fr' ? 'Terminer' : 'Finish')}
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              disabled={!canProceed()}
              size="lg"
              className="flex-1 h-12 bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white"
            >
              {t.navigation.next}
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          )}
        </div>
      </div>
    </>
  );
}