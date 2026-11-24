import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import FHIRExport from "@/components/interop/FHIRExport";
import DHIS2Export from "@/components/interop/DHIS2Export";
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
  ArrowLeft,
  Trash2,
  AlertTriangle,
  Download,
  Key
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { motion, AnimatePresence } from "framer-motion";
import { Switch } from "@/components/ui/switch";
import { createPageUrl } from "@/utils";
import WellnessDashboard from "@/components/profile/WellnessDashboard";
import LinkSpecialistByCode from "@/components/profile/LinkSpecialistByCode";
import { clearLocalAppData } from "@/lib/clearLocalData";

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
    english: "Anglais",
    dataManagement: "Gestion des données",
    deleteAccount: "Supprimer mon compte",
    deleteAccountDesc: "Supprimez définitivement votre compte et toutes vos données",
    deleteWarning: "Cette action est irréversible. Toutes vos données seront supprimées.",
    deleteConfirmTitle: "Êtes-vous sûr ?",
    deleteConfirmDesc: "Cette action supprimera définitivement votre compte : données de santé, entrées d'humeur, évaluations, messages, rendez-vous et profil. Cette action est irréversible.",
    deleteViaEmail: "Supprimer via email",
    deleteViaEmailDesc: "Pour supprimer votre compte, envoyez un email à :",
    deleteEmailSubject: "Objet : Demande de suppression de compte",
    deleteEmailBody: "Incluez votre adresse email de connexion dans le message.",
    exportData: "Exporter mes données",
    exportDataDesc: "Téléchargez une copie de toutes vos données",
    cancel: "Annuler",
    confirm: "Confirmer",
    resetPassword: "Réinitialiser mon mot de passe",
    resetPasswordDesc: "Recevoir un lien de réinitialisation par email",
    resetPasswordSent: "Email envoyé ! Vérifiez votre boîte de réception.",
    resetPasswordError: "Erreur lors de l'envoi. Réessayez."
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
    english: "English",
    dataManagement: "Data Management",
    deleteAccount: "Delete my account",
    deleteAccountDesc: "Permanently delete your account and all your data",
    deleteWarning: "This action is irreversible. All your data will be deleted.",
    deleteConfirmTitle: "Are you sure?",
    deleteConfirmDesc: "This action will permanently delete your account: health data, mood entries, assessments, messages, appointments and profile. This action is irreversible.",
    deleteViaEmail: "Delete via email",
    deleteViaEmailDesc: "To delete your account, send an email to:",
    deleteEmailSubject: "Subject: Account deletion request",
    deleteEmailBody: "Include your login email address in the message.",
    exportData: "Export my data",
    exportDataDesc: "Download a copy of all your data",
    cancel: "Cancel",
    confirm: "Confirm",
    resetPassword: "Reset my password",
    resetPasswordDesc: "Receive a reset link by email",
    resetPasswordSent: "Email sent! Check your inbox.",
    resetPasswordError: "Error sending email. Try again."
  }
};

export default function Profile() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState(null);
  const [resetPasswordStatus, setResetPasswordStatus] = useState(null);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    display_name: "",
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
          display_name: userSettings.display_name || currentUser.full_name || "",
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
      // Update or create settings with display_name
      const settings = await base44.entities.UserSettings.list();
      const settingsData = {
        display_name: formData.display_name.trim(),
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
      
      return settingsData;
    },
    onSuccess: () => {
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

  const handleResetPassword = async () => {
    setIsResettingPassword(true);
    setResetPasswordStatus(null);
    
    try {
      const response = await base44.functions.invoke('sendPasswordReset', { 
        email: user?.email 
      });
      
      if (response.data?.success) {
        setResetPasswordStatus('success');
      } else {
        setResetPasswordStatus('error');
      }
    } catch (error) {
      console.error("Error sending reset email:", error);
      setResetPasswordStatus('error');
    } finally {
      setIsResettingPassword(false);
      setTimeout(() => setResetPasswordStatus(null), 5000);
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeletingAccount(true);
    setDeleteError(null);
    
    try {
      // Call deletion function
      const response = await base44.functions.invoke('deleteUserAccount', {
        email: user?.email
      });
      
      if (response.data?.success) {
        // Clear local caches and device data before signing out
        await clearLocalAppData();
        await base44.auth.logout();
        navigate('/Home');
      } else {
        setDeleteError(response.data?.error || t.error);
      }
    } catch (error) {
      console.error("Error deleting account:", error);
      setDeleteError(error.message || t.error);
    } finally {
      setIsDeletingAccount(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-4 md:p-8 pb-24">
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
              <h1 className="text-2xl font-bold text-foreground">{t.pageTitle}</h1>
              <p className="text-muted-foreground">{t.subtitle}</p>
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
                <Label htmlFor="display_name">{t.fullName}</Label>
                <Input
                  id="display_name"
                  value={formData.display_name}
                  onChange={(e) => handleChange('display_name', e.target.value)}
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
                    className="mt-1 bg-muted cursor-not-allowed pr-10"
                  />
                  <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground mt-0.5" />
                </div>
                <p className="text-sm text-muted-foreground mt-1">{t.emailReadOnly}</p>
              </div>

              {/* Reset Password */}
              <div className="p-4 bg-purple-50 rounded-xl border border-purple-100">
                <div className="flex items-start gap-3">
                  <Key className="w-5 h-5 text-purple-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{t.resetPassword}</p>
                    <p className="text-sm text-muted-foreground mt-1">{t.resetPasswordDesc}</p>
                    {resetPasswordStatus && (
                      <div className={`mt-3 p-3 rounded-lg text-sm ${
                        resetPasswordStatus === 'success' 
                          ? 'bg-green-100 text-green-800 border border-green-200'
                          : 'bg-red-100 text-red-800 border border-red-200'
                      }`}>
                        {resetPasswordStatus === 'success' ? t.resetPasswordSent : t.resetPasswordError}
                      </div>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleResetPassword}
                      disabled={isResettingPassword}
                      className="mt-3"
                    >
                      {isResettingPassword ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          {language === 'fr' ? 'Envoi...' : 'Sending...'}
                        </>
                      ) : (
                        <>
                          <Mail className="w-4 h-4 mr-2" />
                          {language === 'fr' ? 'Envoyer le lien' : 'Send link'}
                        </>
                      )}
                    </Button>
                  </div>
                </div>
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
              <div className="flex items-center justify-between p-4 bg-muted rounded-xl">
                <div>
                  <p className="font-medium text-foreground">{t.moodReminders}</p>
                </div>
                <Switch
                  checked={formData.mood_reminders}
                  onCheckedChange={(checked) => handleChange('mood_reminders', checked)}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-muted rounded-xl">
                <div>
                  <p className="font-medium text-foreground">{t.wellnessTips}</p>
                </div>
                <Switch
                  checked={formData.wellness_tips}
                  onCheckedChange={(checked) => handleChange('wellness_tips', checked)}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-muted rounded-xl">
                <div>
                  <p className="font-medium text-foreground">{t.assessmentReminders}</p>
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

        {/* Wellness Dashboard */}
        <Card className="border-none shadow-xl mt-6">
          <CardContent className="p-6">
            <WellnessDashboard language={language} user={user} />
          </CardContent>
        </Card>

        {/* Link to a specialist with a code */}
        {(user?.profile_type === 'patient' || !user?.profile_type) && (
          <LinkSpecialistByCode language={language} />
        )}

        {/* Data Management Section */}
        <Card className="border-none shadow-xl mt-6 border-red-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <Shield className="w-5 h-5" />
              {t.dataManagement}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Export Data */}
            <div className="p-4 bg-blue-50 rounded-xl">
              <div className="flex items-start gap-3">
                <Download className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium text-foreground">{t.exportData}</p>
                  <p className="text-sm text-muted-foreground mt-1">{t.exportDataDesc}</p>
                  <div className="flex gap-2 mt-3 flex-wrap">
                     <FHIRExport language={language} />
                     <DHIS2Export language={language} />
                    <Button variant="outline" size="sm" asChild>
                      <a href="mailto:infos@e-medicare.co?subject=Export%20de%20mes%20donn%C3%A9es">
                        <Mail className="w-4 h-4 mr-2" />
                        {language === 'fr' ? 'Demander par email' : 'Request by email'}
                      </a>
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Delete Account */}
            <div className="p-4 bg-red-50 rounded-xl border border-red-100">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium text-red-900">{t.deleteAccount}</p>
                  <p className="text-sm text-red-700 mt-1">{t.deleteAccountDesc}</p>
                  <p className="text-sm text-red-500 mt-1">{t.deleteWarning}</p>
                  
                  <AlertDialog onOpenChange={(open) => { if (!open) setDeleteConfirmText(""); }}>
                    <AlertDialogTrigger asChild>
                      <Button 
                        variant="destructive" 
                        className="w-full mt-4 bg-red-600 hover:bg-red-700"
                        disabled={isDeletingAccount}
                      >
                        {isDeletingAccount ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            {language === 'fr' ? 'Suppression...' : 'Deleting...'}
                          </>
                        ) : (
                          <>
                            <Trash2 className="w-4 h-4 mr-2" />
                            {t.deleteAccount}
                          </>
                        )}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="max-w-md mobile-sheet">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2 text-red-600">
                          <AlertTriangle className="w-5 h-5" />
                          {t.deleteConfirmTitle}
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-muted-foreground pt-2">
                          {t.deleteConfirmDesc}
                        </AlertDialogDescription>
                      </AlertDialogHeader>

                      {deleteError && (
                        <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                          <p className="text-sm text-red-700">{deleteError}</p>
                        </div>
                      )}

                      {/* Type DELETE to confirm — store requirement */}
                      <div className="my-2 p-4 bg-red-50 rounded-lg border border-red-200 space-y-2">
                        <p className="text-sm font-medium text-red-800">
                          {language === 'fr'
                            ? 'Tapez « DELETE » pour confirmer :'
                            : 'Type "DELETE" to confirm:'}
                        </p>
                        <input
                          type="text"
                          value={deleteConfirmText}
                          onChange={(e) => setDeleteConfirmText(e.target.value)}
                          placeholder="DELETE"
                          className="w-full border border-red-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 bg-card"
                        />
                      </div>

                      <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                        <p className="text-sm text-muted-foreground mb-2">{t.deleteViaEmailDesc}</p>
                        <a 
                          href={`mailto:infos@e-medicare.co?subject=${encodeURIComponent(language === 'fr' ? 'Demande de suppression de compte' : 'Account deletion request')}&body=${encodeURIComponent(language === 'fr' ? `Bonjour,\n\nJe souhaite supprimer mon compte MonEspritSain.\n\nMon adresse email de connexion : ${user?.email || ''}\n\nCordialement` : `Hello,\n\nI would like to delete my MonEspritSain account.\n\nMy login email address: ${user?.email || ''}\n\nBest regards`)}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm font-medium"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          {language === 'fr' ? 'Contacter par email' : 'Contact via email'}
                        </a>
                      </div>

                      <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeletingAccount}>{t.cancel}</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleDeleteAccount}
                          disabled={
                            isDeletingAccount ||
                            !['DELETE', 'SUPPRIMER'].includes(deleteConfirmText.trim().toUpperCase())
                          }
                          className="bg-red-600 hover:bg-red-700 disabled:opacity-40"
                        >
                          {isDeletingAccount ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              {language === 'fr' ? 'Suppression...' : 'Deleting...'}
                            </>
                          ) : (
                            t.confirm
                          )}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}