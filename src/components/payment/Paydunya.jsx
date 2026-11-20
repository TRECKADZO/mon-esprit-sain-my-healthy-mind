import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader, AlertCircle, CheckCircle } from "lucide-react";

export default function Paydunya({ 
  open, 
  onClose, 
  planType = "enterprise", 
  amount, 
  isAnnual, 
  organizationName,
  organizationId,
  language = "fr"
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [unavailable, setUnavailable] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState(null);

  const translations = {
    fr: {
      processing: "Création de votre facture...",
      redirecting: "Redirection vers Paydunya",
      error: "Erreur lors du paiement",
      unavailable: "Le paiement en ligne n'est pas encore activé. Notre équipe vous contactera pour finaliser votre abonnement.",
      tryAgain: "Réessayer",
      cancel: "Annuler"
    },
    en: {
      processing: "Creating your invoice...",
      redirecting: "Redirecting to Paydunya",
      error: "Payment error",
      unavailable: "Online payment is not enabled yet. Our team will contact you to complete your subscription.",
      tryAgain: "Try again",
      cancel: "Cancel"
    }
  };

  const t = translations[language];

  const handlePayment = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await base44.functions.invoke("paydunya", {
        action: "create_invoice",
        planType,
        isAnnual,
        organizationName,
        amount,
        organizationId
      });

      if (response.data.invoiceUrl) {
        setPaymentUrl(response.data.invoiceUrl);
        // Redirection après 2 secondes
        setTimeout(() => {
          window.open(response.data.invoiceUrl, "_blank");
        }, 1000);
      } else if (/not configured/i.test(response.data.error || "")) {
        setUnavailable(true);
      } else {
        setError(response.data.error || "Payment creation failed");
      }
    } catch (err) {
      console.error("[Payment] Error:", err);
      const apiError = err?.response?.data?.error || err?.message || "";
      if (/not configured/i.test(apiError)) {
        setUnavailable(true);
      } else {
        setError(apiError || "An error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Paiement Paydunya</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-6">
          {!paymentUrl && !error && !unavailable && (
            <>
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                  <strong>Montant:</strong> {amount.toLocaleString()} FCFA
                </p>
                <p className="text-sm text-blue-900 mt-2">
                  {isAnnual ? "Facturation annuelle" : "Facturation mensuelle"}
                </p>
              </div>

              <p className="text-sm text-gray-600">
                Vous allez être redirigé vers Paydunya pour finaliser votre paiement de manière sécurisée.
              </p>

              <Button
                onClick={handlePayment}
                disabled={loading}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
              >
                {loading ? (
                  <>
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                    {t.processing}
                  </>
                ) : (
                  "Procéder au paiement"
                )}
              </Button>
            </>
          )}

          {paymentUrl && !error && (
            <div className="text-center space-y-4">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
              <p className="text-sm text-gray-600">{t.redirecting}</p>
              <Button
                onClick={() => window.open(paymentUrl, "_blank")}
                className="w-full bg-indigo-600 text-white"
              >
                Ouvrir Paydunya
              </Button>
            </div>
          )}

          {unavailable && (
            <div className="bg-amber-50 rounded-lg p-4 flex gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
              <p className="text-sm text-amber-900">{t.unavailable}</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 rounded-lg p-4 flex gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-red-900">{t.error}</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              {t.cancel}
            </Button>
            {error && (
              <Button
                onClick={handlePayment}
                disabled={loading}
                className="flex-1 bg-indigo-600 text-white"
              >
                {t.tryAgain}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}