import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  User, 
  Save, 
  CheckCircle, 
  AlertCircle,
  Mail,
  Globe,
  Bell,
  Shield,
  Loader2,
  ArrowLeft
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Switch } from "@/components/ui/switch";
import { createPageUrl } from "@/utils";

const translations = {
  fr: {
    pageTitle: "Mon Profil",
    subtitle: "Gérez vos informations personnelles",
    basicInfo: "Informations personnelles",
    fullName: "Nom complet",
    email: "Email",
    emailReadOnly: "L'email ne peut pas être modifié",
    preferences: "Préférences",
    language: "Langue",
    notifications: "Notifications",
    moodReminders: "Rappels du journal d'humeur",
    wellnessTips: "Conseils bien-être",
    assessmentReminders: "Rappels d'évaluation",
    saveChanges: "Enregistrer les modifications",
    saving: "Enregistrement...",
    saved: "Modifications enregistrées avec succès !",
    error: "Erreur lors de l'enregistrement",
    back: "Retour",
    french: "Français",
    english: "Anglais"
  },
  en: {
    pageTitle: "My Profile",
    subtitle: "Manage your personal information",
    basicInfo: "Personal Information",
    fullName: "Full Name",
    email: "Email",
    emailReadOnly: "Email cannot be changed",
    preferences: "Preferences",
    language: "Language",
    notifications: "Notifications",
    moodReminders: "Mood journal reminders",
    wellnessTips: "Wellness tips",
    assessmentReminders: "Assessment reminders",
    saveChanges: "Save changes",
    saving: "Saving...",
    saved: "Changes saved successfully!",
    error: "Error saving changes",
    back: "Back",
    french: "French",
    english: "English"
  }
};

export default function Profile() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState(null);
  const [formData, setFormData] = useState({
    full_name: "",
    language: "fr",
    mood_reminders: true,
    wellness_tips: true,
    assessment_reminders: true
  });
  const queryClient = useQueryClient();
  const t = translations[language];

  useEffect(() => {
    const loadData = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        
        // Load settings
        const settings = await base44.entities.UserSettings.list();
        const userSettings = settings[0] || {};
        
        setFormData({
          full_name: currentUser.full_name || "",
          language: userSettings.language || "fr",
          mood_reminders: userSettings.mood_reminders !== false,
          wellness_tips: userSettings.wellness_tips !== false,
          assessment_reminders: userSettings.assessment_reminders !== false
        });
        
        setLanguage(userSettings.language || "fr");
      } catch (error) {
        console.error("Error loading user:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const saveMutation = useMutation({
    mutationFn: async () => {
      // Update user's full_name using auth.updateMe
      const trimmedName = formData.full_name.trim();
      if (trimmedName && trimmedName !== user?.full_name) {
        try {
          await base44.auth.updateMe({ full_name: trimmedName });
        } catch (nameError) {
          console.error("Failed to update name:", nameError);
          // Continue with settings update even if name fails
        }
      }

      // Update or create settings
      const settings = await base44.entities.UserSettings.list();
      const settingsData = {
        language: formData.language,
        mood_reminders: formData.mood_reminders,
        wellness_tips: formData.wellness_tips,
        assessment_reminders: formData.assessment_reminders
      };

      if (settings.length > 0) {
        await base44.entities.UserSettings.update(settings[0].id, settingsData);
      } else {
        await base44.entities.UserSettings.create(settingsData);
      }
      
      // Refresh user data to confirm changes
      const updatedUser = await base44.auth.me();
      return updatedUser;
    },
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      setFormData(prev => ({ ...prev, full_name: updatedUser.full_name || prev.full_name }));
      queryClient.invalidateQueries({ queryKey: ['userSettings'] });
      setSaveStatus('success');
      
      // Reload to apply changes
      setTimeout(() => {
        window.location.reload();
      }, 1200);
    },
    onError: (error) => {
      console.error("Error saving profile:", error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(null), 3000);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate();
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8 pb-24">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => window.history.back()}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t.back}
          </Button>
          
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{t.pageTitle}</h1>
              <p className="text-gray-600">{t.subtitle}</p>
            </div>
          </div>
        </div>

        {/* Save Status */}
        <AnimatePresence>
          {saveStatus && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-4"
            >
              <Card className={`border-none ${saveStatus === 'success' ? 'bg-green-50' : 'bg-red-50'}`}>
                <CardContent className="p-4 flex items-center gap-3">
                  {saveStatus === 'success' ? (
                    <>
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <p className="text-green-800 font-medium">{t.saved}</p>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-5 h-5 text-red-600" />
                      <p className="text-red-800 font-medium">{t.error}</p>
                    </>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-blue-500" />
                {t.basicInfo}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="full_name">{t.fullName}</Label>
                <Input
                  id="full_name"
                  value={formData.full_name}
                  onChange={(e) => handleChange('full_name', e.target.value)}
                  placeholder="Jean Dupont"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="email">{t.email}</Label>
                <div className="relative">
                  <Input
                    id="email"
                    value={user?.email || ""}
                    disabled
                    className="mt-1 bg-gray-50 cursor-not-allowed pr-10"
                  />
                  <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 mt-0.5" />
                </div>
                <p className="text-xs text-gray-500 mt-1">{t.emailReadOnly}</p>
              </div>
            </CardContent>
          </Card>

          {/* Preferences */}
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-purple-500" />
                {t.preferences}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>{t.language}</Label>
                <div className="flex gap-3 mt-2">
                  <Button
                    type="button"
                    variant={formData.language === 'fr' ? 'default' : 'outline'}
                    onClick={() => handleChange('language', 'fr')}
                    className={formData.language === 'fr' ? 'bg-blue-500' : ''}
                  >
                    🇫🇷 {t.french}
                  </Button>
                  <Button
                    type="button"
                    variant={formData.language === 'en' ? 'default' : 'outline'}
                    onClick={() => handleChange('language', 'en')}
                    className={formData.language === 'en' ? 'bg-blue-500' : ''}
                  >
                    🇬🇧 {t.english}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-orange-500" />
                {t.notifications}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <p className="font-medium text-gray-900">{t.moodReminders}</p>
                </div>
                <Switch
                  checked={formData.mood_reminders}
                  onCheckedChange={(checked) => handleChange('mood_reminders', checked)}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <p className="font-medium text-gray-900">{t.wellnessTips}</p>
                </div>
                <Switch
                  checked={formData.wellness_tips}
                  onCheckedChange={(checked) => handleChange('wellness_tips', checked)}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <p className="font-medium text-gray-900">{t.assessmentReminders}</p>
                </div>
                <Switch
                  checked={formData.assessment_reminders}
                  onCheckedChange={(checked) => handleChange('assessment_reminders', checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <Button
            type="submit"
            disabled={saveMutation.isPending}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white py-6 text-lg"
          >
            {saveMutation.isPending ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                {t.saving}
              </>
            ) : (
              <>
                <Save className="w-5 h-5 mr-2" />
                {t.saveChanges}
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}