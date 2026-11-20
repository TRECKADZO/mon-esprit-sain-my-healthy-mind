import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  FileText,
  Download,
  Calendar,
  User,
  Stethoscope,
  CheckCircle,
  Clock,
  AlertTriangle,
  Scan,
  ExternalLink,
  Shield
} from "lucide-react";
import { format } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { base44 } from "@/api/base44Client";

const translations = {
  fr: {
    title: "Détails du Certificat",
    download: "Télécharger",
    openOriginal: "Voir l'original",
    patient: "Patient",
    specialist: "Praticien",
    issuedOn: "Émis le",
    expiresOn: "Expire le",
    type: "Type",
    status: "Statut",
    ocrContent: "Contenu extrait (OCR)",
    extractedData: "Données extraites",
    notes: "Notes",
    digitalSignature: "Signature numérique",
    signedBy: "Signé par",
    signedAt: "Signé le",
    verified: "Vérifié",
    types: {
      medical: "Certificat médical",
      prescription: "Ordonnance",
      sick_leave: "Arrêt maladie",
      therapy_attestation: "Attestation thérapie",
      progress_report: "Rapport de suivi",
      other: "Autre"
    },
    statusLabels: {
      draft: "Brouillon",
      signed: "Signé",
      verified: "Vérifié",
      expired: "Expiré",
      revoked: "Révoqué"
    }
  },
  en: {
    title: "Certificate Details",
    download: "Download",
    openOriginal: "View original",
    patient: "Patient",
    specialist: "Practitioner",
    issuedOn: "Issued on",
    expiresOn: "Expires on",
    type: "Type",
    status: "Status",
    ocrContent: "Extracted content (OCR)",
    extractedData: "Extracted data",
    notes: "Notes",
    digitalSignature: "Digital signature",
    signedBy: "Signed by",
    signedAt: "Signed on",
    verified: "Verified",
    types: {
      medical: "Medical certificate",
      prescription: "Prescription",
      sick_leave: "Sick leave",
      therapy_attestation: "Therapy attestation",
      progress_report: "Progress report",
      other: "Other"
    },
    statusLabels: {
      draft: "Draft",
      signed: "Signed",
      verified: "Verified",
      expired: "Expired",
      revoked: "Revoked"
    }
  }
};

const typeColors = {
  medical: "bg-blue-100 text-blue-800",
  prescription: "bg-purple-100 text-purple-800",
  sick_leave: "bg-orange-100 text-orange-800",
  therapy_attestation: "bg-green-100 text-green-800",
  progress_report: "bg-cyan-100 text-cyan-800",
  other: "bg-gray-100 text-gray-800"
};

const statusColors = {
  draft: "bg-gray-100 text-gray-800",
  signed: "bg-green-100 text-green-800",
  verified: "bg-blue-100 text-blue-800",
  expired: "bg-red-100 text-red-800",
  revoked: "bg-red-100 text-red-800"
};

const statusIcons = {
  draft: Clock,
  signed: CheckCircle,
  verified: CheckCircle,
  expired: AlertTriangle,
  revoked: AlertTriangle
};

export default function CertificateViewer({ open, onClose, certificate, language }) {
  const t = translations[language];
  const locale = language === "fr" ? fr : enUS;
  const StatusIcon = statusIcons[certificate.status] || Clock;

  const isImage = certificate.file_type === 'jpg' || certificate.file_type === 'png';

  // Certificates live in private storage: resolve a short-lived signed URL for display
  const [fileUrl, setFileUrl] = useState(null);

  useEffect(() => {
    const raw = certificate?.file_url;
    if (!raw) {
      setFileUrl(null);
      return;
    }
    if (raw.startsWith('http')) {
      setFileUrl(raw);
      return;
    }

    let cancelled = false;
    base44.integrations.Core.CreateFileSignedUrl({ file_uri: raw, expires_in: 3600 })
      .then((res) => { if (!cancelled) setFileUrl(res?.signed_url || null); })
      .catch(() => { if (!cancelled) setFileUrl(null); });

    return () => { cancelled = true; };
  }, [certificate?.file_url]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-500" />
            {t.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Header Info */}
          <Card className="border-none bg-gradient-to-r from-blue-50 to-purple-50">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-bold text-lg text-gray-900">{certificate.title}</h3>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <Badge className={typeColors[certificate.type]}>
                      {t.types[certificate.type]}
                    </Badge>
                    <Badge className={statusColors[certificate.status]}>
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {t.statusLabels[certificate.status]}
                    </Badge>
                  </div>
                </div>
                <div className="flex gap-2">
                  {fileUrl && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(fileUrl, '_blank')}
                      >
                        <ExternalLink className="w-4 h-4 mr-1" />
                        {t.openOriginal}
                      </Button>
                      <Button
                        size="sm"
                        className="bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                        onClick={() => {
                          const link = document.createElement('a');
                          link.href = fileUrl;
                          link.download = certificate.title;
                          link.click();
                        }}
                      >
                        <Download className="w-4 h-4 mr-1" />
                        {t.download}
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* File Preview */}
          {certificate.file_url && isImage && (
            <Card className="border-none shadow-md overflow-hidden">
              <img 
                src={certificate.file_url} 
                alt={certificate.title}
                className="w-full max-h-64 object-contain bg-gray-100"
              />
            </Card>
          )}

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-3">
            {certificate.patient_name && (
              <Card className="border-none bg-gray-50">
                <CardContent className="p-3">
                  <div className="flex items-center gap-2 text-gray-600 text-xs mb-1">
                    <User className="w-3 h-3" />
                    {t.patient}
                  </div>
                  <p className="font-medium text-gray-900">{certificate.patient_name}</p>
                </CardContent>
              </Card>
            )}

            {certificate.specialist_name && (
              <Card className="border-none bg-gray-50">
                <CardContent className="p-3">
                  <div className="flex items-center gap-2 text-gray-600 text-xs mb-1">
                    <Stethoscope className="w-3 h-3" />
                    {t.specialist}
                  </div>
                  <p className="font-medium text-gray-900">{certificate.specialist_name}</p>
                </CardContent>
              </Card>
            )}

            {certificate.issue_date && (
              <Card className="border-none bg-gray-50">
                <CardContent className="p-3">
                  <div className="flex items-center gap-2 text-gray-600 text-xs mb-1">
                    <Calendar className="w-3 h-3" />
                    {t.issuedOn}
                  </div>
                  <p className="font-medium text-gray-900">
                    {format(new Date(certificate.issue_date), 'dd MMMM yyyy', { locale })}
                  </p>
                </CardContent>
              </Card>
            )}

            {certificate.expiry_date && (
              <Card className="border-none bg-gray-50">
                <CardContent className="p-3">
                  <div className="flex items-center gap-2 text-gray-600 text-xs mb-1">
                    <Clock className="w-3 h-3" />
                    {t.expiresOn}
                  </div>
                  <p className="font-medium text-gray-900">
                    {format(new Date(certificate.expiry_date), 'dd MMMM yyyy', { locale })}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Generated Certificate Content */}
          {certificate.is_generated && certificate.content && (
            <Card className="border-none bg-white shadow-md">
              <CardContent className="p-6">
                <div className="prose prose-sm max-w-none whitespace-pre-wrap">{certificate.content}</div>
              </CardContent>
            </Card>
          )}

          {/* OCR Extracted Data */}
          {certificate.ocr_data && Object.keys(certificate.ocr_data).length > 0 && (
            <Card className="border-none bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Scan className="w-4 h-4 text-green-600" />
                  <span className="font-medium text-green-800">{t.extractedData}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                  {Object.entries(certificate.ocr_data).map(([key, value]) => {
                    if (!value || (Array.isArray(value) && value.length === 0)) return null;
                    return (
                      <div key={key} className="bg-white p-2 rounded">
                        <span className="text-gray-500 text-xs capitalize">
                          {key.replace(/_/g, ' ')}:
                        </span>
                        <p className="font-medium text-gray-900 text-sm">
                          {Array.isArray(value) ? value.join(', ') : value}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* OCR Content */}
          {certificate.ocr_content && (
            <Card className="border-none bg-gray-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Scan className="w-4 h-4 text-gray-600" />
                  <span className="font-medium text-gray-800">{t.ocrContent}</span>
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{certificate.ocr_content}</p>
              </CardContent>
            </Card>
          )}

          {/* Digital Signature */}
          {certificate.digital_signature && (
            <Card className="border-none bg-blue-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Shield className="w-4 h-4 text-blue-600" />
                  <span className="font-medium text-blue-800">{t.digitalSignature}</span>
                  <Badge className="bg-green-100 text-green-800 ml-auto">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    {t.verified}
                  </Badge>
                </div>
                <div className="space-y-1 text-sm">
                  <p>
                    <span className="text-gray-600">{t.signedBy}:</span>{' '}
                    <span className="font-medium">{certificate.digital_signature.signed_by}</span>
                  </p>
                  {certificate.digital_signature.signed_at && (
                    <p>
                      <span className="text-gray-600">{t.signedAt}:</span>{' '}
                      <span className="font-medium">
                        {format(new Date(certificate.digital_signature.signed_at), 'dd MMMM yyyy HH:mm', { locale })}
                      </span>
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Notes */}
          {certificate.notes && (
            <Card className="border-none bg-gray-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-4 h-4 text-gray-600" />
                  <span className="font-medium text-gray-800">{t.notes}</span>
                </div>
                <p className="text-sm text-gray-700">{certificate.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}