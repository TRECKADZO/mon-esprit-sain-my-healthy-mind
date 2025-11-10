import React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Check, X, Mail } from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Invitations patients",
    noInvitations: "Aucune invitation en attente",
    accept: "Accepter",
    decline: "Refuser",
    pending: "En attente",
    sentOn: "Envoyée le"
  },
  en: {
    title: "Patient Invitations",
    noInvitations: "No pending invitations",
    accept: "Accept",
    decline: "Decline",
    pending: "Pending",
    sentOn: "Sent on"
  }
};

export default function PatientInvitations({ invitations, language }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;
  const queryClient = useQueryClient();

  const updateInvitationMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.PatientInvitation.update(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
      queryClient.invalidateQueries({ queryKey: ['patientLinks'] });
    }
  });

  const createPatientLinkMutation = useMutation({
    mutationFn: (data) => base44.entities.PatientTherapistLink.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patientLinks'] });
    }
  });

  const handleAccept = async (invitation) => {
    // Create patient-therapist link
    await createPatientLinkMutation.mutateAsync({
      patient_email: invitation.patient_email,
      therapist_email: invitation.therapist_email,
      status: 'active',
      start_date: new Date().toISOString().split('T')[0]
    });

    // Update invitation status
    updateInvitationMutation.mutate({
      id: invitation.id,
      status: 'accepted'
    });
  };

  const handleDecline = (invitation) => {
    updateInvitationMutation.mutate({
      id: invitation.id,
      status: 'declined'
    });
  };

  if (!invitations || invitations.length === 0) {
    return (
      <Card className="border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-purple-600" />
            {t.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Mail className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400">{t.noInvitations}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-xl">
      <CardHeader>
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-purple-600" />
          {t.title}
          <Badge className="ml-2">{invitations.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {invitations.map((invitation, index) => (
            <motion.div
              key={invitation.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="bg-purple-50">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center shadow-lg flex-shrink-0">
                      <span className="text-white font-bold">
                        {invitation.patient_email?.[0]?.toUpperCase() || 'P'}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{invitation.patient_email}</p>
                      <p className="text-xs text-gray-500">
                        {t.sentOn} {format(new Date(invitation.created_date), "d MMM yyyy", { locale })}
                      </p>
                      {invitation.message && (
                        <p className="text-sm text-gray-600 mt-2 italic">"{invitation.message}"</p>
                      )}
                    </div>
                    <Badge className="bg-yellow-100 text-yellow-800">
                      {t.pending}
                    </Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleAccept(invitation)}
                      disabled={updateInvitationMutation.isPending || createPatientLinkMutation.isPending}
                      size="sm"
                      className="bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white flex-1"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      {t.accept}
                    </Button>
                    <Button
                      onClick={() => handleDecline(invitation)}
                      disabled={updateInvitationMutation.isPending}
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      <X className="w-4 h-4 mr-2" />
                      {t.decline}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}