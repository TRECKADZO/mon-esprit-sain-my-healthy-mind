import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  UserPlus, 
  Send, 
  CheckCircle, 
  X,
  Clock,
  AlertTriangle,
  FileText,
  Shield,
  ArrowRight
} from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Système de Référencement",
    subtitle: "Référez vos patients à des confrères spécialisés",
    referPatient: "Référer un patient",
    incomingReferrals: "Références reçues",
    outgoingReferrals: "Références envoyées",
    newReferral: "Nouvelle référence",
    selectPatient: "Sélectionner le patient",
    selectSpecialist: "Spécialiste destinataire",
    reason: "Raison du référencement",
    specialtyNeeded: "Spécialité requise",
    urgency: "Urgence",
    clinicalSummary: "Résumé clinique",
    currentTreatment: "Traitement actuel",
    consent: "Consentement patient obtenu",
    send: "Envoyer la référence",
    cancel: "Annuler",
    pending: "En attente",
    accepted: "Accepté",
    declined: "Refusé",
    completed: "Complété",
    accept: "Accepter",
    decline: "Décliner",
    noReferrals: "Aucune référence",
    urgencyLevels: {
      low: "Basse",
      medium: "Moyenne",
      high: "Élevée",
      urgent: "Urgente"
    },
    from: "De",
    to: "À",
    patient: "Patient",
    referredBy: "Référé par"
  },
  en: {
    title: "Referral System",
    subtitle: "Refer your patients to specialized colleagues",
    referPatient: "Refer patient",
    incomingReferrals: "Incoming referrals",
    outgoingReferrals: "Outgoing referrals",
    newReferral: "New referral",
    selectPatient: "Select patient",
    selectSpecialist: "Specialist recipient",
    reason: "Referral reason",
    specialtyNeeded: "Specialty needed",
    urgency: "Urgency",
    clinicalSummary: "Clinical summary",
    currentTreatment: "Current treatment",
    consent: "Patient consent obtained",
    send: "Send referral",
    cancel: "Cancel",
    pending: "Pending",
    accepted: "Accepted",
    declined: "Declined",
    completed: "Completed",
    accept: "Accept",
    decline: "Decline",
    noReferrals: "No referrals",
    urgencyLevels: {
      low: "Low",
      medium: "Medium",
      high: "High",
      urgent: "Urgent"
    },
    from: "From",
    to: "To",
    patient: "Patient",
    referredBy: "Referred by"
  }
};

const urgencyColors = {
  low: "bg-blue-100 text-blue-800",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-orange-100 text-orange-800",
  urgent: "bg-red-100 text-red-800"
};

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  accepted: "bg-green-100 text-green-800",
  declined: "bg-red-100 text-red-800",
  completed: "bg-blue-100 text-blue-800"
};

export default function ReferralSystem({ language = "fr", user }) {
  const [showForm, setShowForm] = useState(false);
  const [view, setView] = useState("incoming");
  const [formData, setFormData] = useState({
    patient_email: "",
    referred_to_email: "",
    referral_reason: "",
    specialty_needed: "",
    urgency: "medium",
    clinical_summary: "",
    current_treatment: "",
    patient_consent_given: false
  });
  const queryClient = useQueryClient();
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  const { data: myPatients } = useQuery({
    queryKey: ['myPatients', user?.email],
    queryFn: () => base44.entities.PatientTherapistLink.filter({ therapist_email: user?.email }),
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: specialists } = useQuery({
    queryKey: ['otherSpecialists', user?.email],
    queryFn: async () => {
      const all = await base44.entities.Therapist.filter({ is_available: true });
      return all.filter(s => s.created_by !== user?.email);
    },
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: referrals } = useQuery({
    queryKey: ['referrals', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      const all = await base44.entities.PatientReferral.list('-created_date');
      return all;
    },
    enabled: !!user?.email,
    initialData: [],
  });

  const createReferralMutation = useMutation({
    mutationFn: async (data) => {
      const patient = myPatients.find(p => p.patient_email === data.patient_email);
      const specialist = specialists.find(s => s.created_by === data.referred_to_email);
      
      const referral = await base44.entities.PatientReferral.create({
        ...data,
        patient_name: patient?.patient_name || data.patient_email,
        referring_specialist_email: user.email,
        referring_specialist_name: user.full_name,
        referred_to_name: specialist?.full_name,
        status: 'pending'
      });

      // Send notification email to receiving specialist
      await base44.integrations.Core.SendEmail({
        to: data.referred_to_email,
        subject: `Nouvelle référence patient de ${user.full_name}`,
        body: `
Bonjour ${specialist?.full_name},

${user.full_name} vous réfère un patient pour ${data.specialty_needed}.

Raison: ${data.referral_reason}
Urgence: ${data.urgency}

Connectez-vous à votre tableau de bord pour voir les détails complets.

Cordialement,
Mon Esprit Sain
        `
      });

      return referral;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['referrals'] });
      setShowForm(false);
      setFormData({
        patient_email: "",
        referred_to_email: "",
        referral_reason: "",
        specialty_needed: "",
        urgency: "medium",
        clinical_summary: "",
        current_treatment: "",
        patient_consent_given: false
      });
    },
  });

  const updateReferralMutation = useMutation({
    mutationFn: async ({ id, status, notes }) => {
      return await base44.entities.PatientReferral.update(id, {
        status,
        response_notes: notes,
        accepted_date: status === 'accepted' ? new Date().toISOString() : undefined
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['referrals'] });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.patient_consent_given) {
      alert("Le consentement du patient est requis");
      return;
    }
    createReferralMutation.mutate(formData);
  };

  const incomingReferrals = referrals.filter(r => r.referred_to_email === user?.email);
  const outgoingReferrals = referrals.filter(r => r.referring_specialist_email === user?.email);

  if (showForm) {
    return (
      <Card className="border-none shadow-2xl">
        <CardHeader>
          <CardTitle className="text-2xl">{t.newReferral}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>{t.selectPatient} *</Label>
                <Select 
                  value={formData.patient_email}
                  onValueChange={(value) => setFormData({...formData, patient_email: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t.selectPatient} />
                  </SelectTrigger>
                  <SelectContent>
                    {myPatients.map(patient => (
                      <SelectItem key={patient.id} value={patient.patient_email}>
                        {patient.patient_name || patient.patient_email}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>{t.selectSpecialist} *</Label>
                <Select 
                  value={formData.referred_to_email}
                  onValueChange={(value) => setFormData({...formData, referred_to_email: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t.selectSpecialist} />
                  </SelectTrigger>
                  <SelectContent>
                    {specialists.map(spec => (
                      <SelectItem key={spec.id} value={spec.created_by}>
                        {spec.full_name} - {spec.profession_type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>{t.specialtyNeeded} *</Label>
                <Input
                  value={formData.specialty_needed}
                  onChange={(e) => setFormData({...formData, specialty_needed: e.target.value})}
                  placeholder="Ex: Trauma, TCC spécialisée..."
                  required
                />
              </div>

              <div>
                <Label>{t.urgency} *</Label>
                <Select 
                  value={formData.urgency}
                  onValueChange={(value) => setFormData({...formData, urgency: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(t.urgencyLevels).map(key => (
                      <SelectItem key={key} value={key}>
                        {t.urgencyLevels[key]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>{t.reason} *</Label>
              <Textarea
                value={formData.referral_reason}
                onChange={(e) => setFormData({...formData, referral_reason: e.target.value})}
                placeholder="Besoin d'expertise spécialisée en trauma complexe..."
                rows={3}
                required
              />
            </div>

            <div>
              <Label>{t.clinicalSummary}</Label>
              <Textarea
                value={formData.clinical_summary}
                onChange={(e) => setFormData({...formData, clinical_summary: e.target.value})}
                placeholder="Résumé clinique confidentiel..."
                rows={4}
              />
            </div>

            <div>
              <Label>{t.currentTreatment}</Label>
              <Textarea
                value={formData.current_treatment}
                onChange={(e) => setFormData({...formData, current_treatment: e.target.value})}
                placeholder="Traitement en cours..."
                rows={2}
              />
            </div>

            <div className="flex items-center gap-2 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <Checkbox
                checked={formData.patient_consent_given}
                onCheckedChange={(checked) => setFormData({...formData, patient_consent_given: checked})}
                id="consent"
              />
              <Label htmlFor="consent" className="text-sm cursor-pointer">
                <Shield className="w-4 h-4 inline mr-1 text-yellow-600" />
                {t.consent} *
              </Label>
            </div>

            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="flex-1">
                {t.cancel}
              </Button>
              <Button 
                type="submit" 
                disabled={createReferralMutation.isPending || !formData.patient_consent_given}
                className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white"
              >
                <Send className="w-4 h-4 mr-2" />
                {t.send}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    );
  }

  const currentReferrals = view === "incoming" ? incomingReferrals : outgoingReferrals;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t.title}</h2>
          <p className="text-gray-600">{t.subtitle}</p>
        </div>
        <Button
          onClick={() => setShowForm(true)}
          className="bg-gradient-to-r from-blue-500 to-purple-500 text-white"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          {t.referPatient}
        </Button>
      </div>

      <div className="flex gap-2">
        <Button
          variant={view === "incoming" ? "default" : "outline"}
          onClick={() => setView("incoming")}
        >
          {t.incomingReferrals} ({incomingReferrals.length})
        </Button>
        <Button
          variant={view === "outgoing" ? "default" : "outline"}
          onClick={() => setView("outgoing")}
        >
          {t.outgoingReferrals} ({outgoingReferrals.length})
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {currentReferrals.map((referral, idx) => (
          <motion.div
            key={referral.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            <Card className="border-none shadow-lg hover:shadow-xl transition-all">
              <CardHeader>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <p className="font-bold text-lg text-gray-900 mb-1">
                      {referral.patient_name}
                    </p>
                    <p className="text-sm text-gray-600">
                      {view === "incoming" 
                        ? `${t.referredBy}: ${referral.referring_specialist_name}`
                        : `${t.to}: ${referral.referred_to_name}`
                      }
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 items-end">
                    <Badge className={statusColors[referral.status]}>
                      {t[referral.status]}
                    </Badge>
                    <Badge className={urgencyColors[referral.urgency]}>
                      {t.urgencyLevels[referral.urgency]}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-1">
                    {t.specialtyNeeded}:
                  </p>
                  <Badge className="bg-purple-100 text-purple-800">
                    {referral.specialty_needed}
                  </Badge>
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-500 mb-1">
                    {t.reason}:
                  </p>
                  <p className="text-sm text-gray-700">
                    {referral.referral_reason}
                  </p>
                </div>

                {referral.clinical_summary && (
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-xs font-semibold text-blue-600 mb-1 flex items-center gap-1">
                      <FileText className="w-3 h-3" />
                      {t.clinicalSummary}:
                    </p>
                    <p className="text-sm text-gray-700">
                      {referral.clinical_summary}
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t">
                  <p className="text-xs text-gray-500">
                    {format(new Date(referral.created_date), "d MMM yyyy", { locale })}
                  </p>
                  
                  {view === "incoming" && referral.status === "pending" && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateReferralMutation.mutate({ 
                          id: referral.id, 
                          status: 'declined',
                          notes: '' 
                        })}
                        className="text-red-600"
                      >
                        <X className="w-4 h-4 mr-1" />
                        {t.decline}
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => updateReferralMutation.mutate({ 
                          id: referral.id, 
                          status: 'accepted',
                          notes: '' 
                        })}
                        className="bg-green-500 hover:bg-green-600 text-white"
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        {t.accept}
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {currentReferrals.length === 0 && (
        <Card className="border-none shadow-xl">
          <CardContent className="p-12 text-center">
            <UserPlus className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400">{t.noReferrals}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}