import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Stethoscope, Loader2, CheckCircle, AlertCircle } from "lucide-react";

const translations = {
  fr: {
    title: "Mon spécialiste",
    subtitle: "Saisissez le code fourni par votre spécialiste pour être lié à son suivi.",
    label: "Code du spécialiste",
    placeholder: "ex : AB3K9P",
    hint: "Vous pouvez aussi coller le lien d'invitation complet.",
    submit: "Me lier à mon spécialiste",
    sending: "Vérification...",
    success: "Vous êtes maintenant lié à",
    already: "Vous êtes déjà lié à",
    invalid: "Ce code n'est pas valide. Vérifiez-le auprès de votre spécialiste.",
    own: "Ce code est le vôtre, il ne peut pas être utilisé.",
    error: "Une erreur est survenue. Réessayez.",
    rateLimited: "Trop de tentatives. Réessayez dans quelques minutes."
  },
  en: {
    title: "My specialist",
    subtitle: "Enter the code given by your specialist to be linked to their care.",
    label: "Specialist code",
    placeholder: "e.g. AB3K9P",
    hint: "You can also paste the full invitation link.",
    submit: "Link me to my specialist",
    sending: "Checking...",
    success: "You are now linked to",
    already: "You are already linked to",
    invalid: "This code is not valid. Please check it with your specialist.",
    own: "This is your own code and cannot be used.",
    error: "Something went wrong. Please try again.",
    rateLimited: "Too many attempts. Please try again in a few minutes."
  }
};

export default function LinkSpecialistByCode({ language = "fr" }) {
  const [code, setCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const queryClient = useQueryClient();
  const t = translations[language] || translations.fr;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!code.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setResult(null);

    try {
      const response = await base44.functions.invoke("linkPatientByCode", { code: code.trim() });
      const data = response.data || {};

      if (data.success) {
        setResult({ type: data.alreadyLinked ? "already" : "success", name: data.therapist_name });
        setCode("");
        queryClient.invalidateQueries({ queryKey: ["patientLinks"] });
      } else {
        const message =
          data.error === "own_code"
            ? t.own
            : data.error === "invalid_code"
            ? t.invalid
            : data.error === "too_many_attempts"
            ? t.rateLimited
            : t.error;
        setResult({ type: "error", message });
      }
    } catch (error) {
      console.error("Error linking by code:", error);
      setResult({ type: "error", message: t.error });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-none shadow-xl mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Stethoscope className="w-5 h-5 text-teal-500" />
          {t.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-gray-600">{t.subtitle}</p>

          <div>
            <Label htmlFor="specialist_code">{t.label}</Label>
            <Input
              id="specialist_code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (result) setResult(null);
              }}
              placeholder={t.placeholder}
              className="mt-1 font-mono"
              autoComplete="off"
            />
            <p className="text-xs text-gray-500 mt-1">{t.hint}</p>
          </div>

          {result && (
            <div
              className={`p-3 rounded-lg text-sm flex items-start gap-2 ${
                result.type === "error"
                  ? "bg-red-50 text-red-800 border border-red-200"
                  : "bg-green-50 text-green-800 border border-green-200"
              }`}
            >
              {result.type === "error" ? (
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              ) : (
                <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              )}
              <span>
                {result.type === "error"
                  ? result.message
                  : `${result.type === "already" ? t.already : t.success} ${result.name}.`}
              </span>
            </div>
          )}

          <Button
            type="submit"
            disabled={isSubmitting || !code.trim()}
            className="w-full bg-gradient-to-r from-teal-500 to-blue-500 hover:opacity-90 text-white"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {t.sending}
              </>
            ) : (
              <>
                <Stethoscope className="w-4 h-4 mr-2" />
                {t.submit}
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}