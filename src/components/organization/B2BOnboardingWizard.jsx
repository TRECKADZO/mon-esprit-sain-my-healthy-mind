import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Building2,
  Users,
  Target,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Mail,
  TrendingUp,
  Activity,
  Heart,
  Shield,
  HelpCircle,
  Info,
  Zap
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const translations = {
  fr: {
    title: "Configuration de votre espace bien-être",
    subtitle: "Bienvenue ! Configurons ensemble votre plateforme en quelques étapes",
    step: "Étape",
    of: "sur",
    next: "Suivant",
    previous: "Précédent",
    skip: "Passer",
    finish: "Terminer",
    // Step 1
    step1Title: "Profil de l'entreprise",
    step1Desc: "Personnalisez votre espace",
    companyName: "Nom de l'entreprise",
    industry: "Secteur d'activité",
    size: "Taille de l'entreprise",
    location: "Localisation",
    welcomeMessage: "Message de bienvenue",
    welcomeMessagePlaceholder: "Bienvenue dans notre programme de bien-être...",
    // Step 2
    step2Title: "Inviter des employés",
    step2Desc: "Constituez votre équipe",
    inviteTitle: "Invitez vos premiers employés",
    inviteDesc: "Vous pourrez en ajouter d'autres plus tard depuis le tableau de bord",
    emailPlaceholder: "email@entreprise.com",
    addEmail: "Ajouter",
    sendInvites: "Envoyer les invitations",
    invitesAdded: "invitations ajoutées",
    // Step 3
    step3Title: "Défis initiaux",
    step3Desc: "Lancez l'engagement",
    challengeTitle: "Créez votre premier défi",
    challengeDesc: "Les défis augmentent l'engagement et créent une dynamique positive",
    selectTemplate: "Choisir un modèle",
    challengeName: "Nom du défi",
    challengeDescription: "Description",
    challengePoints: "Points de récompense",
    targetValue: "Objectif",
    duration: "Durée",
    startDate: "Date de début",
    // Step 4
    step4Title: "Configuration terminée",
    step4Desc: "Vous êtes prêt !",
    congratulations: "Félicitations !",
    setupComplete: "Votre espace bien-être est configuré",
    nextSteps: "Prochaines étapes :",
    nextStep1: "Vos invitations vont être envoyées",
    nextStep2: "Explorez le tableau de bord",
    nextStep3: "Consultez les analytics en temps réel",
    goToDashboard: "Accéder au tableau de bord",
    // Tooltips
    tooltipIndustry: "Nous adaptons les recommandations selon votre secteur",
    tooltipSize: "Permet de personnaliser les fonctionnalités selon la taille",
    tooltipWelcome: "Message affiché aux employés lors de leur première connexion",
    tooltipPoints: "Les points motivent et créent de la gamification",
    tooltipTarget: "Objectif mesurable pour le défi (ex: 10000 pas, 30 minutes)",
    // Metrics info
    metricROI: "ROI moyen de 3.2x sur investissement en bien-être",
    metricEngagement: "Taux d'engagement moyen de 67% avec défis",
    metricRetention: "15% d'amélioration de la rétention employés",
    metricProductivity: "12% d'augmentation de productivité",
    // Templates
    template1: "10 000 pas par jour",
    template2: "7 jours de méditation",
    template3: "Hydratation quotidienne",
    template4: "Pause déjeuner active",
    // Industries
    tech: "Technologie",
    finance: "Finance",
    healthcare: "Santé",
    retail: "Commerce",
    manufacturing: "Industrie",
    services: "Services",
    education: "Éducation",
    other: "Autre",
    required: "Obligatoire"
  },
  en: {
    title: "Setting up your wellness space",
    subtitle: "Welcome! Let's set up your platform in a few steps",
    step: "Step",
    of: "of",
    next: "Next",
    previous: "Previous",
    skip: "Skip",
    finish: "Finish",
    // Step 1
    step1Title: "Company Profile",
    step1Desc: "Customize your space",
    companyName: "Company name",
    industry: "Industry",
    size: "Company size",
    location: "Location",
    welcomeMessage: "Welcome message",
    welcomeMessagePlaceholder: "Welcome to our wellness program...",
    // Step 2
    step2Title: "Invite Employees",
    step2Desc: "Build your team",
    inviteTitle: "Invite your first employees",
    inviteDesc: "You can add more later from the dashboard",
    emailPlaceholder: "email@company.com",
    addEmail: "Add",
    sendInvites: "Send invitations",
    invitesAdded: "invitations added",
    // Step 3
    step3Title: "Initial Challenges",
    step3Desc: "Launch engagement",
    challengeTitle: "Create your first challenge",
    challengeDesc: "Challenges increase engagement and create positive momentum",
    selectTemplate: "Choose a template",
    challengeName: "Challenge name",
    challengeDescription: "Description",
    challengePoints: "Reward points",
    targetValue: "Target",
    duration: "Duration",
    startDate: "Start date",
    // Step 4
    step4Title: "Setup Complete",
    step4Desc: "You're ready!",
    congratulations: "Congratulations!",
    setupComplete: "Your wellness space is configured",
    nextSteps: "Next steps:",
    nextStep1: "Your invitations will be sent",
    nextStep2: "Explore the dashboard",
    nextStep3: "Check real-time analytics",
    goToDashboard: "Go to dashboard",
    // Tooltips
    tooltipIndustry: "We adapt recommendations based on your industry",
    tooltipSize: "Allows us to customize features based on size",
    tooltipWelcome: "Message displayed to employees on first login",
    tooltipPoints: "Points motivate and create gamification",
    tooltipTarget: "Measurable goal for challenge (e.g., 10000 steps, 30 minutes)",
    // Metrics info
    metricROI: "Average 3.2x ROI on wellness investment",
    metricEngagement: "Average 67% engagement rate with challenges",
    metricRetention: "15% improvement in employee retention",
    metricProductivity: "12% increase in productivity",
    // Templates
    template1: "10,000 steps per day",
    template2: "7 days of meditation",
    template3: "Daily hydration",
    template4: "Active lunch break",
    // Industries
    tech: "Technology",
    finance: "Finance",
    healthcare: "Healthcare",
    retail: "Retail",
    manufacturing: "Manufacturing",
    services: "Services",
    education: "Education",
    other: "Other",
    required: "Required"
  }
};

const challengeTemplates = [
  {
    id: "steps",
    icon: Activity,
    category: "physical",
    points: 50,
    target: 10000,
    unit: "steps",
    duration: 7
  },
  {
    id: "meditation",
    icon: Heart,
    category: "mindfulness",
    points: 30,
    target: 7,
    unit: "days",
    duration: 7
  },
  {
    id: "hydration",
    icon: Zap,
    category: "nutrition",
    points: 25,
    target: 8,
    unit: "glasses",
    duration: 7
  },
  {
    id: "lunch",
    icon: TrendingUp,
    category: "social",
    points: 40,
    target: 5,
    unit: "days",
    duration: 7
  }
];

export default function B2BOnboardingWizard({ organization, open, onComplete, language = "fr" }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    companyName: organization?.company_name || "",
    industry: organization?.industry || "",
    size: organization?.employee_count_range || "",
    location: organization?.headquarters_location || "",
    welcomeMessage: ""
  });
  const [inviteEmails, setInviteEmails] = useState([]);
  const [emailInput, setEmailInput] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("steps");
  const [challengeData, setChallengeData] = useState({
    name: "",
    description: "",
    points: 50,
    target: 10000,
    startDate: new Date().toISOString().split('T')[0]
  });

  const queryClient = useQueryClient();
  const t = translations[language];

  const updateOrgMutation = useMutation({
    mutationFn: async (data) => {
      await base44.entities.Organization.update(organization.id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
    }
  });

  const sendInvitesMutation = useMutation({
    mutationFn: async (emails) => {
      const promises = emails.map(email => 
        base44.functions.invoke('sendEmployeeInvitation', {
          organizationId: organization.id,
          email,
          companyName: formData.companyName
        })
      );
      await Promise.all(promises);
    }
  });

  const createChallengeMutation = useMutation({
    mutationFn: async (data) => {
      await base44.entities.CompanyChallenge.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companyChallenges'] });
    }
  });

  const totalSteps = 4;
  const progress = (currentStep / totalSteps) * 100;

  const canProceed = () => {
    if (currentStep === 1) {
      return !!(formData.industry && formData.size);
    }
    return true;
  };

  const handleNext = async () => {
    try {
      if (currentStep === 1) {
        if (!canProceed()) {
          return;
        }
        // Convert size to number if it's a string range like "51-200"
        let employeeCount = formData.size;
        if (typeof formData.size === 'string' && formData.size.includes('-')) {
          // Take the middle value of the range
          const parts = formData.size.split('-');
          employeeCount = Math.round((parseInt(parts[0]) + parseInt(parts[1])) / 2);
        } else if (formData.size === '501+') {
          employeeCount = 501;
        } else {
          employeeCount = parseInt(formData.size) || 0;
        }

        await updateOrgMutation.mutateAsync({
          industry: formData.industry,
          employee_count: employeeCount,
          employee_count_range: formData.size,
          headquarters_location: formData.location,
          onboarding_welcome_message: formData.welcomeMessage,
          onboarding_completed: false
        });
        setCurrentStep(2);
        return;
      }
      
      if (currentStep === 2) {
        try {
          if (inviteEmails.length > 0) {
            await sendInvitesMutation.mutateAsync(inviteEmails);
          }
        } catch (error) {
          console.error("Error sending invitations:", error);
          // Continue to next step even if invitations fail
        }
        setCurrentStep(3);
        return;
      }
      
      if (currentStep === 3) {
        try {
          const template = challengeTemplates.find(t => t.id === selectedTemplate);
          const today = new Date(challengeData.startDate);
          const endDate = new Date(today);
          endDate.setDate(endDate.getDate() + (template?.duration || 7));
          
          await createChallengeMutation.mutateAsync({
            organization_id: organization.id,
            title_fr: challengeData.name || t[`template${challengeTemplates.findIndex(t => t.id === selectedTemplate) + 1}`],
            title_en: challengeData.name || t[`template${challengeTemplates.findIndex(t => t.id === selectedTemplate) + 1}`],
            description_fr: challengeData.description || t.challengeDesc,
            description_en: challengeData.description || t.challengeDesc,
            type: "weekly",
            category: template?.category || "physical",
            icon: "Activity",
            color: "from-blue-500 to-cyan-500",
            points_reward: challengeData.points,
            target_value: challengeData.target,
            target_unit: template?.unit || "steps",
            start_date: challengeData.startDate,
            end_date: endDate.toISOString().split('T')[0],
            status: "active",
            is_featured: true
          });
        } catch (error) {
          console.error("Error creating challenge:", error);
          // Continue to next step even if challenge creation fails
        }
        setCurrentStep(4);
        return;
      }
      
      if (currentStep === 4) {
        try {
          await updateOrgMutation.mutateAsync({ onboarding_completed: true });
        } catch (error) {
          console.error("Error updating organization:", error);
        }
        // Always call onComplete to avoid infinite loop
        if (onComplete) {
          onComplete();
        }
      }
    } catch (error) {
      console.error("Error in handleNext:", error);
      // Even on error, complete the wizard to avoid infinite loop
      if (currentStep === 4 && onComplete) {
        onComplete();
      }
    }
  };

  const handleAddEmail = () => {
    if (emailInput && emailInput.includes('@') && !inviteEmails.includes(emailInput)) {
      setInviteEmails([...inviteEmails, emailInput]);
      setEmailInput("");
    }
  };

  const handleTemplateSelect = (templateId) => {
    setSelectedTemplate(templateId);
    const template = challengeTemplates.find(t => t.id === templateId);
    if (template) {
      setChallengeData({
        ...challengeData,
        name: t[`template${challengeTemplates.findIndex(t => t.id === templateId) + 1}`],
        points: template.points,
        target: template.target
      });
    }
  };

  const InfoTooltip = ({ content }) => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <HelpCircle className="w-4 h-4 text-gray-400 cursor-help" />
        </TooltipTrigger>
        <TooltipContent className="max-w-xs">
          <p className="text-sm">{content}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto overflow-x-hidden">
        <DialogHeader className="pb-3 md:pb-4">
          <DialogTitle className="flex items-center gap-2 text-base md:text-2xl pr-8">
            <div className="w-8 h-8 md:w-12 md:h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg md:rounded-xl flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-4 h-4 md:w-6 md:h-6 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm md:text-2xl font-bold leading-tight">{t.title}</p>
              <p className="text-xs md:text-sm text-gray-500 font-normal mt-0.5 leading-tight hidden md:block">{t.subtitle}</p>
            </div>
          </DialogTitle>
        </DialogHeader>

        {/* Progress */}
        <div className="mb-3 md:mb-6">
          <div className="flex items-center justify-between mb-1 md:mb-2">
            <span className="text-[10px] md:text-sm font-medium text-gray-700">
              {t.step} {currentStep} {t.of} {totalSteps}
            </span>
            <span className="text-[10px] md:text-sm text-gray-500">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-1 md:h-2" />
        </div>

        {/* Step 1: Company Profile */}
        {currentStep === 1 && (
          <div className="space-y-3 md:space-y-6">
            <div className="flex items-center gap-2 mb-2 md:mb-4">
              <Building2 className="w-5 h-5 md:w-6 md:h-6 text-indigo-600 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <h3 className="text-base md:text-xl font-bold leading-tight">{t.step1Title}</h3>
                <p className="text-[10px] md:text-sm text-gray-600 leading-tight">{t.step1Desc}</p>
              </div>
            </div>

            <Card className="border border-indigo-200 bg-indigo-50/50">
              <CardContent className="p-2 md:p-4">
                <div className="flex items-start gap-2">
                  <Info className="w-3 h-3 md:w-5 md:h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[10px] md:text-sm text-indigo-900 mb-0.5 md:mb-1">
                      {language === 'fr' ? 'Métriques clés B2B' : 'Key B2B Metrics'}
                    </p>
                    <div className="grid grid-cols-1 gap-0.5 md:gap-2 text-[9px] md:text-xs text-indigo-700 leading-tight">
                      <div>✓ {t.metricROI}</div>
                      <div>✓ {t.metricEngagement}</div>
                      <div>✓ {t.metricRetention}</div>
                      <div>✓ {t.metricProductivity}</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-2 md:space-y-4">
              <div>
                <Label className="text-[10px] md:text-sm font-medium mb-1 block">{t.companyName}</Label>
                <Input
                  value={formData.companyName}
                  onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                  placeholder={organization?.company_name}
                  disabled
                  className="text-xs md:text-sm h-9 md:h-10"
                />
              </div>

              <div>
                <Label className="flex items-center gap-1 text-[10px] md:text-sm font-medium mb-1">
                  {t.industry}
                  <span className="text-red-500">*</span>
                  <InfoTooltip content={t.tooltipIndustry} />
                </Label>
                <Select value={formData.industry} onValueChange={(val) => setFormData({...formData, industry: val})}>
                  <SelectTrigger className={`text-xs md:text-sm h-9 md:h-10 ${!formData.industry ? "border-red-300" : ""}`}>
                    <SelectValue placeholder={`${t.industry} (${t.required})`} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tech">{t.tech}</SelectItem>
                    <SelectItem value="finance">{t.finance}</SelectItem>
                    <SelectItem value="healthcare">{t.healthcare}</SelectItem>
                    <SelectItem value="retail">{t.retail}</SelectItem>
                    <SelectItem value="manufacturing">{t.manufacturing}</SelectItem>
                    <SelectItem value="services">{t.services}</SelectItem>
                    <SelectItem value="education">{t.education}</SelectItem>
                    <SelectItem value="other">{t.other}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="flex items-center gap-1 text-[10px] md:text-sm font-medium mb-1">
                  {t.size}
                  <span className="text-red-500">*</span>
                  <InfoTooltip content={t.tooltipSize} />
                </Label>
                <Select value={formData.size} onValueChange={(val) => setFormData({...formData, size: val})}>
                  <SelectTrigger className={`text-xs md:text-sm h-9 md:h-10 ${!formData.size ? "border-red-300" : ""}`}>
                    <SelectValue placeholder={`${t.size} (${t.required})`} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1-10">1-10</SelectItem>
                    <SelectItem value="11-50">11-50</SelectItem>
                    <SelectItem value="51-200">51-200</SelectItem>
                    <SelectItem value="201-500">201-500</SelectItem>
                    <SelectItem value="501+">501+</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-[10px] md:text-sm font-medium mb-1 block">{t.location}</Label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  placeholder="Paris, France"
                  className="text-xs md:text-sm h-9 md:h-10"
                />
              </div>

              <div>
                <Label className="flex items-center gap-1 text-[10px] md:text-sm font-medium mb-1">
                  {t.welcomeMessage}
                  <InfoTooltip content={t.tooltipWelcome} />
                </Label>
                <Textarea
                  value={formData.welcomeMessage}
                  onChange={(e) => setFormData({...formData, welcomeMessage: e.target.value})}
                  placeholder={t.welcomeMessagePlaceholder}
                  rows={2}
                  className="text-xs md:text-sm resize-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Invite Employees */}
        {currentStep === 2 && (
          <div className="space-y-4 md:space-y-6">
            <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
              <Users className="w-5 h-5 md:w-6 md:h-6 text-blue-600 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <h3 className="text-lg md:text-xl font-bold">{t.step2Title}</h3>
                <p className="text-xs md:text-sm text-gray-600">{t.step2Desc}</p>
              </div>
            </div>

            <Card className="border-2 border-blue-100 bg-blue-50/50">
              <CardContent className="p-3 md:p-4">
                <div className="flex items-start gap-2 md:gap-3">
                  <Mail className="w-4 h-4 md:w-5 md:h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="text-xs md:text-sm text-blue-900 min-w-0 flex-1">
                    <p className="font-semibold mb-1">{t.inviteTitle}</p>
                    <p className="text-blue-700">{t.inviteDesc}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-2">
              <Input
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddEmail()}
                placeholder={t.emailPlaceholder}
                type="email"
              />
              <Button onClick={handleAddEmail} variant="outline">
                {t.addEmail}
              </Button>
            </div>

            {inviteEmails.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700">
                  {inviteEmails.length} {t.invitesAdded}
                </p>
                <div className="flex flex-wrap gap-2">
                  {inviteEmails.map((email, idx) => (
                    <Badge key={idx} variant="secondary" className="gap-2">
                      {email}
                      <button onClick={() => setInviteEmails(inviteEmails.filter((_, i) => i !== idx))}>
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Initial Challenge */}
        {currentStep === 3 && (
          <div className="space-y-4 md:space-y-6">
            <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
              <Target className="w-5 h-5 md:w-6 md:h-6 text-purple-600 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <h3 className="text-lg md:text-xl font-bold">{t.step3Title}</h3>
                <p className="text-xs md:text-sm text-gray-600">{t.step3Desc}</p>
              </div>
            </div>

            <Card className="border-2 border-purple-100 bg-purple-50/50">
              <CardContent className="p-3 md:p-4">
                <div className="flex items-start gap-2 md:gap-3">
                  <Shield className="w-4 h-4 md:w-5 md:h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                  <div className="text-xs md:text-sm text-purple-900 min-w-0 flex-1">
                    <p className="font-semibold mb-1">{t.challengeTitle}</p>
                    <p className="text-purple-700">{t.challengeDesc}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div>
              <Label className="text-xs md:text-sm font-medium">
                {t.selectTemplate}
                <span className="text-red-500 ml-1">*</span>
              </Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 mt-2">
                {challengeTemplates.map((template) => {
                  const Icon = template.icon;
                  return (
                    <Card
                      key={template.id}
                      className={`cursor-pointer transition-all ${
                        selectedTemplate === template.id
                          ? 'border-2 border-purple-500 shadow-lg'
                          : 'border-2 border-transparent hover:border-purple-200'
                      }`}
                      onClick={() => handleTemplateSelect(template.id)}
                    >
                      <CardContent className="p-2 md:p-4 text-center">
                        <Icon className="w-6 h-6 md:w-8 md:h-8 mx-auto mb-1 md:mb-2 text-purple-600" />
                        <p className="text-[10px] md:text-xs font-semibold leading-tight">
                          {t[`template${challengeTemplates.findIndex(t => t.id === template.id) + 1}`]}
                        </p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
              <div>
                <Label className="text-xs md:text-sm font-medium">
                  {t.challengeName}
                  <span className="text-red-500 ml-1">*</span>
                </Label>
                <Input
                  value={challengeData.name}
                  onChange={(e) => setChallengeData({...challengeData, name: e.target.value})}
                  placeholder={t[`template${challengeTemplates.findIndex(t => t.id === selectedTemplate) + 1}`]}
                  className="text-sm"
                />
              </div>

              <div>
                <Label className="flex items-center gap-1 md:gap-2 text-xs md:text-sm font-medium">
                  {t.challengePoints}
                  <span className="text-red-500">*</span>
                  <InfoTooltip content={t.tooltipPoints} />
                </Label>
                <Input
                  type="number"
                  value={challengeData.points}
                  onChange={(e) => setChallengeData({...challengeData, points: parseInt(e.target.value)})}
                  className="text-sm"
                />
              </div>

              <div>
                <Label className="flex items-center gap-1 md:gap-2 text-xs md:text-sm font-medium">
                  {t.targetValue}
                  <span className="text-red-500">*</span>
                  <InfoTooltip content={t.tooltipTarget} />
                </Label>
                <Input
                  type="number"
                  value={challengeData.target}
                  onChange={(e) => setChallengeData({...challengeData, target: parseInt(e.target.value)})}
                  className="text-sm"
                />
              </div>

              <div>
                <Label className="text-xs md:text-sm font-medium">
                  {t.startDate}
                  <span className="text-red-500 ml-1">*</span>
                </Label>
                <Input
                  type="date"
                  value={challengeData.startDate}
                  onChange={(e) => setChallengeData({...challengeData, startDate: e.target.value})}
                  className="text-sm"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs md:text-sm font-medium">{t.challengeDescription}</Label>
              <Textarea
                value={challengeData.description}
                onChange={(e) => setChallengeData({...challengeData, description: e.target.value})}
                placeholder={t.challengeDesc}
                rows={3}
                className="text-sm"
              />
            </div>
          </div>
        )}

        {/* Step 4: Completion */}
        {currentStep === 4 && (
          <div className="space-y-6 text-center py-8">
            <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-white" />
            </div>
            
            <div>
              <h3 className="text-2xl font-bold mb-2">{t.congratulations}</h3>
              <p className="text-gray-600">{t.setupComplete}</p>
            </div>

            <Card className="border-2 border-green-100 bg-green-50/50">
              <CardContent className="p-6">
                <p className="font-semibold text-green-900 mb-4">{t.nextSteps}</p>
                <div className="space-y-3 text-left">
                  <div className="flex items-center gap-3 text-sm text-green-800">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                    {t.nextStep1}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-green-800">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                    {t.nextStep2}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-green-800">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                    {t.nextStep3}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between pt-3 md:pt-6 border-t gap-2 mt-3 md:mt-6">
          <Button
            variant="ghost"
            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
            disabled={currentStep === 1}
            className="text-xs md:text-sm px-2 md:px-4 h-8 md:h-10"
          >
            <ArrowLeft className="w-3 h-3 md:w-4 md:h-4 md:mr-2" />
            <span className="hidden md:inline">{t.previous}</span>
          </Button>

          <div className="flex gap-1 md:gap-2">
            {currentStep < totalSteps && (
              <Button 
                variant="outline" 
                onClick={() => setCurrentStep(currentStep + 1)} 
                className="text-xs md:text-sm px-2 md:px-4 h-8 md:h-10"
              >
                {t.skip}
              </Button>
            )}
            <Button
              onClick={handleNext}
              disabled={
                updateOrgMutation.isPending || 
                sendInvitesMutation.isPending || 
                createChallengeMutation.isPending || 
                (currentStep === 1 && !canProceed())
              }
              className="bg-gradient-to-r from-indigo-600 to-purple-600 text-xs md:text-sm px-3 md:px-4 h-8 md:h-10"
            >
              {currentStep === totalSteps ? t.finish : t.next}
              {currentStep < totalSteps && <ArrowRight className="w-3 h-3 md:w-4 md:h-4 ml-1 md:ml-2" />}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}