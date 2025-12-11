import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, X, AlertCircle, UserPlus, Calendar, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Invitation Patient",
    loading: "Chargement...",
    invitedBy: "Vous êtes invité par",
    message: "Message",
    accept: "Accepter l'invitation",
    decline: "Refuser",
    accepting: "Acceptation...",
    success: "Invitation acceptée !",
    successMessage: "Vous êtes maintenant lié à votre thérapeute.",
    goToDashboard: "Aller au tableau de bord",
    sendMessage: "Envoyer un message",
    bookAppointment: "Réserver un RDV",
    error: "Erreur",
    invalidInvitation: "Cette invitation n'est pas valide ou a expiré",
    alreadyLinked: "Vous êtes déjà lié à ce thérapeute",
    expired: "Cette invitation a expiré",
    loginRequired: "Vous devez être connecté pour accepter cette invitation"
  },
  en: {
    title: "Patient Invitation",
    loading: "Loading...",
    invitedBy: "You are invited by",
    message: "Message",
    accept: "Accept invitation",
    decline: "Decline",
    accepting: "Accepting...",
    success: "Invitation accepted!",
    successMessage: "You are now linked to your therapist.",
    goToDashboard: "Go to dashboard",
    sendMessage: "Send message",
    bookAppointment: "Book appointment",
    error: "Error",
    invalidInvitation: "This invitation is not valid or has expired",
    alreadyLinked: "You are already linked to this therapist",
    expired: "This invitation has expired",
    loginRequired: "You must be logged in to accept this invitation"
  }
};

export default function AcceptInvitation() {
  const [language, setLanguage] = useState("fr");
  const [user, setUser] = useState(null);
  const [invitationCode, setInvitationCode] = useState(null);
  const [accepted, setAccepted] = useState(false);
  const queryClient = useQueryClient();
  const t = translations[language];

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (error) {
        console.error("Error loading user:", error);
      }
    };
    loadUser();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.split('?')[1]);
    const token = params.get('token');
    setInvitationCode(token);
  }, []);

  const { data: settings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => base44.entities.UserSettings.list(),
    initialData: [],
  });

  const { data: invitation, isLoading } = useQuery({
    queryKey: ['invitation', invitationCode],
    queryFn: async () => {
      const invitations = await base44.entities.PatientInvitation.filter({ invitation_code: invitationCode });
      return invitations[0];
    },
    enabled: !!invitationCode,
  });

  useEffect(() => {
    if (settings && settings[0]?.language) {
      setLanguage(settings[0].language);
    }
  }, [settings]);

  const acceptInvitationMutation = useMutation({
    mutationFn: async () => {
      if (!user) {
        throw new Error("User not logged in");
      }

      // Check if already linked
      const existingLinks = await base44.entities.PatientTherapistLink.filter({
        patient_email: user.email,
        therapist_email: invitation.therapist_email
      });

      if (existingLinks.length > 0) {
        throw new Error("Already linked");
      }

      // Create patient-therapist link - use name from invitation if provided, else user profile, else email
      await base44.entities.PatientTherapistLink.create({
        patient_email: user.email,
        patient_name: invitation.patient_name || user.full_name || user.email,
        therapist_email: invitation.therapist_email,
        therapist_name: invitation.therapist_name,
        linked_date: new Date().toISOString(),
        status: 'active',
        can_view_assessments: true,
        can_view_sessions: true,
        notes: `Lié via invitation le ${new Date().toLocaleDateString('fr-FR')}`
      });

      // Update invitation status
      await base44.entities.PatientInvitation.update(invitation.id, {
        status: 'accepted',
        accepted_at: new Date().toISOString()
      });

      return true;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patientLinks'] });
      setAccepted(true);
    },
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-none shadow-2xl">
          <CardContent className="p-12 text-center">
            <AlertCircle className="w-16 h-16 text-blue-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{t.loginRequired}</h2>
            <Button
              onClick={() => base44.auth.redirectToLogin(`#/AcceptInvitation?token=${invitationCode}`)}
              className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
            >
              Se connecter
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-none shadow-2xl">
          <CardContent className="p-12 text-center">
            <div className="animate-spin w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-gray-600">{t.loading}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!invitation || invitation.status !== 'pending' || new Date(invitation.expires_at) < new Date()) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-none shadow-2xl">
          <CardContent className="p-12 text-center">
            <X className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{t.error}</h2>
            <p className="text-gray-600 mb-6">
              {new Date(invitation?.expires_at) < new Date() ? t.expired : t.invalidInvitation}
            </p>
            <Button
              onClick={() => window.location.href = '/Dashboard'}
              variant="outline"
            >
              {t.goToDashboard}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (acceptInvitationMutation.isError) {
    const errorMessage = acceptInvitationMutation.error.message === "Already linked" 
      ? t.alreadyLinked 
      : t.invalidInvitation;

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-none shadow-2xl">
          <CardContent className="p-12 text-center">
            <AlertCircle className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{t.error}</h2>
            <p className="text-gray-600 mb-6">{errorMessage}</p>
            <Button
              onClick={() => window.location.href = '/Dashboard'}
              className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
            >
              {t.goToDashboard}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (accepted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full"
        >
          <Card className="border-none shadow-2xl">
            <CardContent className="p-12 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
              >
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="w-12 h-12 text-green-600" />
                </div>
              </motion.div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t.success}</h2>
              <p className="text-gray-600 mb-8">{t.successMessage}</p>
              
              <div className="space-y-3">
                <Button
                  onClick={() => window.location.href = '/Dashboard'}
                  className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90 text-white"
                >
                  {t.goToDashboard}
                </Button>
                <Button
                  onClick={() => window.location.href = '/Messages'}
                  variant="outline"
                  className="w-full"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  {t.sendMessage}
                </Button>
                <Button
                  onClick={() => window.location.href = '/Appointments'}
                  variant="outline"
                  className="w-full"
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  {t.bookAppointment}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full border-none shadow-2xl">
        <CardHeader>
          <CardTitle className="text-2xl text-center flex items-center justify-center gap-2">
            <UserPlus className="w-6 h-6 text-blue-500" />
            {t.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="p-6 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl text-center">
            <p className="text-sm text-gray-600 mb-2">{t.invitedBy}</p>
            <p className="text-2xl font-bold text-gray-900">{invitation.therapist_name}</p>
          </div>

          {invitation.message && (
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm font-bold text-gray-700 mb-2">{t.message}</p>
              <p className="text-gray-600">{invitation.message}</p>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              onClick={() => window.location.href = '/Dashboard'}
              variant="outline"
              className="flex-1"
            >
              {t.decline}
            </Button>
            <Button
              onClick={() => acceptInvitationMutation.mutate()}
              disabled={acceptInvitationMutation.isPending}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white"
            >
              <Check className="w-4 h-4 mr-2" />
              {acceptInvitationMutation.isPending ? t.accepting : t.accept}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}