import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  FileSignature,
  Loader2,
  CheckCircle,
  User,
  Calendar,
  Sparkles,
  Shield,
  Eye,
  Download
} from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";

const translations = {
  fr: {
    title: "Générer un Certificat",
    selectPatient: "Sélectionner le patient",
    certificateType: "Type de certificat",
    issueDate: "Date d'émission",
    expiryDate: "Date d'expiration (optionnel)",
    content: "Contenu du certificat",
    generateWithAI: "Générer avec l'IA",
    preview: "Aperçu",
    sign: "Signer et enregistrer",
    cancel: "Annuler",
    generating: "Génération en cours...",
    signing: "Signature en cours...",
    success: "Certificat généré et signé!",
    noPatients: "Aucun patient lié",
    types: {
      medical: "Certificat médical",
      prescription: "Ordonnance",
      sick_leave: "Arrêt maladie",
      therapy_attestation: "Attestation de suivi thérapeutique",
      progress_report: "Rapport de suivi",
      other: "Autre"
    },
    templates: {
      therapy_attestation: "Je soussigné(e), {{specialist_name}}, certifie que {{patient_name}} bénéficie d'un suivi thérapeutique régulier dans mon cabinet depuis le {{start_date}}.\n\nCe suivi s'inscrit dans le cadre d'un accompagnement psychologique visant à améliorer le bien-être mental du patient.\n\nFait pour servir et valoir ce que de droit.",
      progress_report: "RAPPORT DE SUIVI THÉRAPEUTIQUE\n\nPatient: {{patient_name}}\nPériode: {{period}}\n\nÉvolution observée:\n{{progress_notes}}\n\nRecommandations:\n{{recommendations}}\n\nProchain rendez-vous prévu: {{next_appointment}}",
      sick_leave: "CERTIFICAT MÉDICAL\n\nJe soussigné(e), {{specialist_name}}, certifie avoir examiné {{patient_name}} ce jour et constate que son état de santé nécessite un arrêt de travail.\n\nDurée préconisée: {{duration}}\nDu {{start_date}} au {{end_date}}\n\nFait à {{city}}, le {{date}}"
    },
    digitalSignature: "Signature numérique",
    signatureNote: "En signant ce document, vous certifiez l'authenticité des informations"
  },
  en: {
    title: "Generate a Certificate",
    selectPatient: "Select patient",
    certificateType: "Certificate type",
    issueDate: "Issue date",
    expiryDate: "Expiry date (optional)",
    content: "Certificate content",
    generateWithAI: "Generate with AI",
    preview: "Preview",
    sign: "Sign and save",
    cancel: "Cancel",
    generating: "Generating...",
    signing: "Signing...",
    success: "Certificate generated and signed!",
    noPatients: "No linked patients",
    types: {
      medical: "Medical certificate",
      prescription: "Prescription",
      sick_leave: "Sick leave",
      therapy_attestation: "Therapy attestation",
      progress_report: "Progress report",
      other: "Other"
    },
    templates: {
      therapy_attestation: "I, the undersigned, {{specialist_name}}, certify that {{patient_name}} has been receiving regular therapeutic follow-up at my practice since {{start_date}}.\n\nThis follow-up is part of psychological support aimed at improving the patient's mental well-being.\n\nIssued for all legal purposes.",
      progress_report: "THERAPEUTIC PROGRESS REPORT\n\nPatient: {{patient_name}}\nPeriod: {{period}}\n\nObserved progress:\n{{progress_notes}}\n\nRecommendations:\n{{recommendations}}\n\nNext appointment scheduled: {{next_appointment}}",
      sick_leave: "MEDICAL CERTIFICATE\n\nI, the undersigned, {{specialist_name}}, certify having examined {{patient_name}} today and note that their health condition requires sick leave.\n\nRecommended duration: {{duration}}\nFrom {{start_date}} to {{end_date}}\n\nIssued in {{city}}, on {{date}}"
    },
    digitalSignature: "Digital signature",
    signatureNote: "By signing this document, you certify the authenticity of the information"
  }
};

export default function CertificateGenerator({ open, onClose, language, user }) {
  const [selectedPatient, setSelectedPatient] = useState("");
  const [type, setType] = useState("");
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [expiryDate, setExpiryDate] = useState("");
  const [content, setContent] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSigning, setIsSigning] = useState(false);
  const [success, setSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState("edit");
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;

  // Fetch patients linked to this specialist
  const { data: patientLinks } = useQuery({
    queryKey: ['patientLinks', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      const links = await base44.entities.PatientTherapistLink.list();
      return links.filter(l => l.therapist_email === user.email && l.status === 'active');
    },
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: allUsers } = useQuery({
    queryKey: ['allUsers'],
    queryFn: () => base44.entities.User.list(),
    initialData: [],
  });

  // Get patient details
  const patients = patientLinks.map(link => {
    const userDetails = allUsers.find(u => u.email === link.patient_email);
    return {
      email: link.patient_email,
      name: userDetails?.full_name || link.patient_email
    };
  });

  const generateWithAI = async () => {
    if (!selectedPatient || !type) return;

    setIsGenerating(true);
    try {
      const patient = patients.find(p => p.email === selectedPatient);
      
      const prompt = language === 'fr' 
        ? `Génère un ${t.types[type]} professionnel en français pour:
           - Patient: ${patient?.name}
           - Praticien: ${user?.full_name}
           - Date: ${format(new Date(issueDate), 'dd MMMM yyyy', { locale: fr })}
           - Type: ${t.types[type]}
           
           Le document doit être formel, professionnel et respecter les normes médicales françaises.
           Inclure tous les éléments légaux nécessaires.`
        : `Generate a professional ${t.types[type]} in English for:
           - Patient: ${patient?.name}
           - Practitioner: ${user?.full_name}
           - Date: ${format(new Date(issueDate), 'MMMM dd, yyyy', { locale: enUS })}
           - Type: ${t.types[type]}
           
           The document should be formal, professional and comply with medical standards.
           Include all necessary legal elements.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            certificate_content: { type: "string", description: "Le contenu complet du certificat" }
          }
        }
      });

      if (result.certificate_content) {
        setContent(result.certificate_content);
      }
    } catch (error) {
      console.error("AI generation error:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSign = async () => {
    if (!selectedPatient || !type || !content) return;

    setIsSigning(true);
    try {
      const patient = patients.find(p => p.email === selectedPatient);
      
      // Generate signature hash
      const signatureData = {
        content,
        signed_by: user.email,
        signed_at: new Date().toISOString(),
        patient: selectedPatient
      };
      const signatureHash = btoa(JSON.stringify(signatureData)).slice(0, 32);

      await base44.entities.Certificate.create({
        title: `${t.types[type]} - ${patient?.name}`,
        type,
        is_generated: true,
        patient_email: selectedPatient,
        patient_name: patient?.name,
        specialist_email: user.email,
        specialist_name: user.full_name,
        issue_date: issueDate,
        expiry_date: expiryDate || null,
        content,
        digital_signature: {
          signed_by: user.full_name,
          signed_at: new Date().toISOString(),
          signature_hash: signatureHash
        },
        status: 'signed'
      });

      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      console.error("Signing error:", error);
      alert("Erreur lors de la signature: " + error.message);
    } finally {
      setIsSigning(false);
    }
  };

  if (success) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-md">
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{t.success}</h3>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSignature className="w-5 h-5 text-blue-500" />
            {t.title}
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-2 w-full mb-4">
            <TabsTrigger value="edit">Édition</TabsTrigger>
            <TabsTrigger value="preview">{t.preview}</TabsTrigger>
          </TabsList>

          <TabsContent value="edit" className="space-y-4">
            {/* Patient Selection */}
            <div>
              <Label>{t.selectPatient}</Label>
              {patients.length > 0 ? (
                <Select value={selectedPatient} onValueChange={setSelectedPatient}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((patient) => (
                      <SelectItem key={patient.email} value={patient.email}>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          {patient.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <p className="text-sm text-gray-500 mt-1">{t.noPatients}</p>
              )}
            </div>

            {/* Certificate Type */}
            <div>
              <Label>{t.certificateType}</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner le type" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(t.types).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t.issueDate}</Label>
                <Input
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                />
              </div>
              <div>
                <Label>{t.expiryDate}</Label>
                <Input
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                />
              </div>
            </div>

            {/* AI Generation Button */}
            <Button
              variant="outline"
              onClick={generateWithAI}
              disabled={!selectedPatient || !type || isGenerating}
              className="w-full"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t.generating}
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  {t.generateWithAI}
                </>
              )}
            </Button>

            {/* Content */}
            <div>
              <Label>{t.content}</Label>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Contenu du certificat..."
                rows={10}
                className="font-mono text-sm"
              />
            </div>
          </TabsContent>

          <TabsContent value="preview" className="space-y-4">
            {/* Preview Card */}
            <Card className="border-2 border-gray-200">
              <CardContent className="p-6">
                {/* Header */}
                <div className="text-center border-b pb-4 mb-4">
                  <h2 className="text-xl font-bold text-gray-900">{user?.full_name}</h2>
                  <p className="text-sm text-gray-600">Spécialiste en santé mentale</p>
                </div>

                {/* Certificate Type */}
                <div className="text-center mb-6">
                  <Badge className="bg-blue-100 text-blue-800 text-lg px-4 py-1">
                    {type ? t.types[type] : "Type de certificat"}
                  </Badge>
                </div>

                {/* Content */}
                <div className="prose prose-sm max-w-none mb-6 whitespace-pre-wrap">
                  {content || "Le contenu du certificat apparaîtra ici..."}
                </div>

                {/* Footer */}
                <div className="border-t pt-4 mt-6">
                  <div className="flex justify-between items-end">
                    <div className="text-sm text-gray-600">
                      <p>Fait le {format(new Date(issueDate), 'dd MMMM yyyy', { locale })}</p>
                    </div>
                    <div className="text-right">
                      <div className="w-32 h-16 border-b-2 border-gray-400 mb-1"></div>
                      <p className="text-sm text-gray-600">{user?.full_name}</p>
                      <p className="text-xs text-gray-500">Signature électronique</p>
                    </div>
                  </div>
                </div>

                {/* Digital Signature Badge */}
                <div className="mt-4 p-3 bg-green-50 rounded-lg flex items-center gap-2">
                  <Shield className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="text-sm font-medium text-green-800">{t.digitalSignature}</p>
                    <p className="text-xs text-green-600">{t.signatureNote}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t">
          <Button variant="outline" onClick={onClose} className="flex-1">
            {t.cancel}
          </Button>
          <Button
            onClick={handleSign}
            disabled={!selectedPatient || !type || !content || isSigning}
            className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white"
          >
            {isSigning ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {t.signing}
              </>
            ) : (
              <>
                <FileSignature className="w-4 h-4 mr-2" />
                {t.sign}
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}