import React, { useState, useRef } from "react";
import { base44 } from "@/api/base44Client";
import useSpecialistPatients from "@/hooks/useSpecialistPatients";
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
import {
  Upload,
  FileText,
  Scan,
  Loader2,
  CheckCircle,
  X,
  Image,
  File
} from "lucide-react";

const translations = {
  fr: {
    title: "Uploader un Certificat",
    uploadHint: "Document existant (PDF, JPG, PNG) : il est lu par OCR puis archivé. Il ne s'agit pas d'un modèle à réutiliser.",
    selectPatient: "Patient concerné",
    noPatients: "Aucun patient rattaché à votre compte",
    dragDrop: "Glissez-déposez ou cliquez pour sélectionner",
    supportedFormats: "Formats supportés: PDF, JPG, PNG",
    maxSize: "Taille max: 10 MB",
    certificateTitle: "Titre du certificat",
    certificateType: "Type de certificat",
    analyzing: "Analyse OCR en cours...",
    extractedContent: "Contenu extrait",
    extractedData: "Données extraites",
    notes: "Notes additionnelles",
    upload: "Uploader",
    cancel: "Annuler",
    uploading: "Upload en cours...",
    success: "Certificat uploadé avec succès!",
    types: {
      medical: "Certificat médical",
      prescription: "Ordonnance",
      sick_leave: "Arrêt maladie",
      therapy_attestation: "Attestation de thérapie",
      progress_report: "Rapport de suivi",
      other: "Autre"
    }
  },
  en: {
    title: "Upload a Certificate",
    uploadHint: "Existing document (PDF, JPG, PNG): read by OCR then archived. This is not a template to reuse.",
    selectPatient: "Patient concerned",
    noPatients: "No patient linked to your account",
    dragDrop: "Drag & drop or click to select",
    supportedFormats: "Supported formats: PDF, JPG, PNG",
    maxSize: "Max size: 10 MB",
    certificateTitle: "Certificate title",
    certificateType: "Certificate type",
    analyzing: "OCR analysis in progress...",
    extractedContent: "Extracted content",
    extractedData: "Extracted data",
    notes: "Additional notes",
    upload: "Upload",
    cancel: "Cancel",
    uploading: "Uploading...",
    success: "Certificate uploaded successfully!",
    types: {
      medical: "Medical certificate",
      prescription: "Prescription",
      sick_leave: "Sick leave",
      therapy_attestation: "Therapy attestation",
      progress_report: "Progress report",
      other: "Other"
    }
  }
};

export default function CertificateUploader({ open, onClose, language, user }) {
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [title, setTitle] = useState("");
  const [type, setType] = useState("");
  const [selectedPatient, setSelectedPatient] = useState("");
  const [notes, setNotes] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [ocrContent, setOcrContent] = useState("");
  const [ocrData, setOcrData] = useState(null);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef(null);
  const t = translations[language];
  const isSpecialist = user?.profile_type === "specialist";
  const { data: patients = [] } = useSpecialistPatients(user);
  const patientEmail = isSpecialist ? selectedPatient : user?.email;
  const patientName = isSpecialist
    ? patients.find(p => p.email === selectedPatient)?.name
    : ocrData?.patient_name || user?.full_name;

  const handleFileSelect = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Validate file type
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!validTypes.includes(selectedFile.type)) {
      alert("Format non supporté. Utilisez PDF, JPG ou PNG.");
      return;
    }

    // Validate file size (10MB max)
    if (selectedFile.size > 10 * 1024 * 1024) {
      alert("Fichier trop volumineux. Taille max: 10 MB");
      return;
    }

    setFile(selectedFile);

    // Create preview for images
    if (selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => setFilePreview(e.target.result);
      reader.readAsDataURL(selectedFile);
    } else {
      setFilePreview(null);
    }

    // Auto-set title from filename
    if (!title) {
      const fileName = selectedFile.name.replace(/\.[^/.]+$/, "");
      setTitle(fileName);
    }

    // Start OCR analysis
    await analyzeWithOCR(selectedFile);
  };

  const analyzeWithOCR = async (selectedFile) => {
    setIsAnalyzing(true);
    try {
      // Upload to private storage, then analyze a short-lived signed URL
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file: selectedFile });
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({
        file_uri,
        expires_in: 300
      });

      // Extract data using AI
      const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url: signed_url,
        json_schema: {
          type: "object",
          properties: {
            document_type: { type: "string", description: "Type de document (ordonnance, certificat médical, arrêt maladie, etc.)" },
            patient_name: { type: "string", description: "Nom du patient" },
            doctor_name: { type: "string", description: "Nom du médecin/praticien" },
            date: { type: "string", description: "Date du document" },
            expiry_date: { type: "string", description: "Date d'expiration si applicable" },
            content_summary: { type: "string", description: "Résumé du contenu principal" },
            medications: { type: "array", items: { type: "string" }, description: "Liste des médicaments si ordonnance" },
            diagnosis: { type: "string", description: "Diagnostic ou motif" },
            recommendations: { type: "string", description: "Recommandations ou instructions" }
          }
        }
      });

      if (result.status === "success" && result.output) {
        setOcrData(result.output);
        setOcrContent(result.output.content_summary || "");
        
        // Auto-detect type
        if (result.output.document_type) {
          const docType = result.output.document_type.toLowerCase();
          if (docType.includes("ordonnance") || docType.includes("prescription")) {
            setType("prescription");
          } else if (docType.includes("arrêt") || docType.includes("sick")) {
            setType("sick_leave");
          } else if (docType.includes("attestation")) {
            setType("therapy_attestation");
          } else if (docType.includes("médical") || docType.includes("medical")) {
            setType("medical");
          }
        }
      }
    } catch (error) {
      console.error("OCR analysis error:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleUpload = async () => {
    if (!file || !title || !type) return;
    if (isSpecialist && !selectedPatient) return;

    setIsUploading(true);
    try {
      // Upload to private storage (served through short-lived signed URLs)
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });

      // Determine file type
      let fileType = 'other';
      if (file.type === 'application/pdf') fileType = 'pdf';
      else if (file.type === 'image/jpeg') fileType = 'jpg';
      else if (file.type === 'image/png') fileType = 'png';

      // Create certificate record
      await base44.entities.Certificate.create({
        title,
        type,
        file_url: file_uri,
        file_type: fileType,
        ocr_content: ocrContent,
        ocr_data: ocrData,
        is_generated: false,
        patient_email: patientEmail,
        patient_name: patientName,
        specialist_email: isSpecialist ? user?.email : undefined,
        specialist_name: isSpecialist ? user?.full_name : ocrData?.doctor_name,
        issue_date: ocrData?.date || new Date().toISOString().split('T')[0],
        expiry_date: ocrData?.expiry_date,
        notes,
        status: 'verified'
      });

      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      console.error("Upload error:", error);
      alert("Erreur lors de l'upload: " + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      const input = fileInputRef.current;
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(droppedFile);
      input.files = dataTransfer.files;
      handleFileSelect({ target: { files: dataTransfer.files } });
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
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-blue-500" />
            {t.title}
          </DialogTitle>
          <p className="text-xs text-gray-500 -mt-1">{t.uploadHint}</p>
        </DialogHeader>

        <div className="space-y-4">
          {/* File Drop Zone */}
          {!file ? (
            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-blue-400 transition-colors"
            >
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 font-medium mb-1">{t.dragDrop}</p>
              <p className="text-xs text-gray-400">{t.supportedFormats}</p>
              <p className="text-xs text-gray-400">{t.maxSize}</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          ) : (
            <Card className="border-none bg-gray-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  {filePreview ? (
                    <img src={filePreview} alt="Preview" className="w-16 h-16 object-cover rounded-lg" />
                  ) : (
                    <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                      <FileText className="w-8 h-8 text-blue-500" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{file.name}</p>
                    <p className="text-xs text-gray-500">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setFile(null);
                      setFilePreview(null);
                      setOcrContent("");
                      setOcrData(null);
                    }}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* OCR Analysis Status */}
          {isAnalyzing && (
            <Card className="border-none bg-blue-50">
              <CardContent className="p-4 flex items-center gap-3">
                <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                <div>
                  <p className="font-medium text-blue-800">{t.analyzing}</p>
                  <p className="text-xs text-blue-600">Extraction du contenu avec l'IA...</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* OCR Results */}
          {ocrData && !isAnalyzing && (
            <Card className="border-none bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Scan className="w-4 h-4 text-green-600" />
                  <span className="font-medium text-green-800">{t.extractedData}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {ocrData.patient_name && (
                    <div className="bg-white p-2 rounded">
                      <span className="text-gray-500">Patient:</span>
                      <span className="ml-1 font-medium">{ocrData.patient_name}</span>
                    </div>
                  )}
                  {ocrData.doctor_name && (
                    <div className="bg-white p-2 rounded">
                      <span className="text-gray-500">Praticien:</span>
                      <span className="ml-1 font-medium">{ocrData.doctor_name}</span>
                    </div>
                  )}
                  {ocrData.date && (
                    <div className="bg-white p-2 rounded">
                      <span className="text-gray-500">Date:</span>
                      <span className="ml-1 font-medium">{ocrData.date}</span>
                    </div>
                  )}
                  {ocrData.diagnosis && (
                    <div className="bg-white p-2 rounded col-span-2">
                      <span className="text-gray-500">Diagnostic:</span>
                      <span className="ml-1 font-medium">{ocrData.diagnosis}</span>
                    </div>
                  )}
                </div>
                {ocrData.content_summary && (
                  <div className="mt-2 bg-white p-2 rounded text-xs">
                    <span className="text-gray-500">Résumé:</span>
                    <p className="mt-1 text-gray-700">{ocrData.content_summary}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Form Fields */}
          <div className="space-y-3">
            {isSpecialist && (
              <div>
                <Label>{t.selectPatient}</Label>
                {patients.length > 0 ? (
                  <Select value={selectedPatient} onValueChange={setSelectedPatient}>
                    <SelectTrigger>
                      <SelectValue placeholder={t.selectPatient} />
                    </SelectTrigger>
                    <SelectContent>
                      {patients.map((patient) => (
                        <SelectItem key={patient.email} value={patient.email}>
                          {patient.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <p className="text-sm text-amber-700 mt-1">{t.noPatients}</p>
                )}
              </div>
            )}

            <div>
              <Label>{t.certificateTitle}</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Certificat médical du Dr. Martin"
              />
            </div>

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

            <div>
              <Label>{t.notes}</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notes personnelles..."
                rows={2}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              {t.cancel}
            </Button>
            <Button
              onClick={handleUpload}
              disabled={!file || !title || !type || (isSpecialist && !selectedPatient) || isUploading || isAnalyzing}
              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t.uploading}
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  {t.upload}
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}