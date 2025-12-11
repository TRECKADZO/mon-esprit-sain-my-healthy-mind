import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const translations = {
  fr: {
    validating: "Validation de votre invitation...",
    expired: "Invitation expirée",
    expiredDesc: "Cette invitation a expiré. Veuillez contacter votre entreprise pour une nouvelle invitation.",
    invalid: "Invitation invalide",
    invalidDesc: "Le lien d'invitation n'est pas valide. Veuillez vérifier le lien ou contacter votre entreprise.",
    accepted: "Invitation déjà acceptée",
    acceptedDesc: "Cette invitation a déjà été acceptée.",
    redirecting: "Redirection...",
    backHome: "Retour à l'accueil"
  },
  en: {
    validating: "Validating your invitation...",
    expired: "Invitation expired",
    expiredDesc: "This invitation has expired. Please contact your organization for a new invitation.",
    invalid: "Invalid invitation",
    invalidDesc: "The invitation link is not valid. Please check the link or contact your organization.",
    accepted: "Invitation already accepted",
    acceptedDesc: "This invitation has already been accepted.",
    redirecting: "Redirecting...",
    backHome: "Back to home"
  }
};

export default function Invite() {
  const [language, setLanguage] = useState("fr");
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");
  const t = translations[language];

  useEffect(() => {
    const validateInvitation = async () => {
      try {
        // Get token from URL
        const params = new URLSearchParams(window.location.hash.split('?')[1]);
        const token = params.get('token');

        if (!token) {
          setStatus("invalid");
          setMessage(t.invalidDesc);
          return;
        }

        // Find invitation by token
        const invitations = await base44.entities.EmployeeInvitation.filter({
          invitation_code: token
        });

        if (invitations.length === 0) {
          setStatus("invalid");
          setMessage(t.invalidDesc);
          return;
        }

        const invitation = invitations[0];

        // Check if expired
        if (new Date(invitation.expires_at) < new Date()) {
          setStatus("expired");
          setMessage(t.expiredDesc);
          // Update status in DB
          await base44.entities.EmployeeInvitation.update(invitation.id, {
            status: 'expired'
          });
          return;
        }

        // Check if already accepted
        if (invitation.status === 'accepted') {
          setStatus("accepted");
          setMessage(t.acceptedDesc);
          return;
        }

        // Valid invitation - redirect to JoinOrganization
        setStatus("redirecting");
        
        // Store invitation data and redirect
        const redirectParams = new URLSearchParams({
          org: invitation.organization_id,
          code: invitation.invitation_code
        });
        if (invitation.department) {
          redirectParams.append('dept', invitation.department);
        }

        // Redirect to JoinOrganization
        window.location.href = `#/JoinOrganization?${redirectParams.toString()}`;

      } catch (error) {
        console.error("Error validating invitation:", error);
        setStatus("invalid");
        setMessage(t.invalidDesc);
      }
    };

    validateInvitation();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardContent className="pt-6">
          {status === "loading" && (
            <div className="text-center">
              <Loader2 className="w-16 h-16 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-xl font-semibold text-gray-900 mb-2">{t.validating}</p>
            </div>
          )}

          {status === "redirecting" && (
            <div className="text-center">
              <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <p className="text-xl font-semibold text-gray-900 mb-2">{t.redirecting}</p>
              <div className="animate-pulse text-gray-600">...</div>
            </div>
          )}

          {(status === "invalid" || status === "expired" || status === "accepted") && (
            <div className="text-center">
              <XCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {status === "expired" ? t.expired : status === "accepted" ? t.accepted : t.invalid}
              </h2>
              <p className="text-gray-600 mb-6">{message}</p>
              <Button
                onClick={() => window.location.href = '#/Home'}
                className="bg-gradient-to-r from-blue-500 to-purple-500"
              >
                {t.backHome}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}