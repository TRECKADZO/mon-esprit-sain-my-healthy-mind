import React, { useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GraduationCap, Upload, FileText, Eye, X, Loader2, ShieldCheck } from "lucide-react";

const copy = {
  fr: {
    title: "Diplôme et permis d'exercice",
    hint: "Vos documents restent privés : ils ne sont visibles que par vous et l'équipe de vérification.",
    diploma: "Diplôme",
    license: "Permis d'exercice",
    upload: "Ajouter un fichier",
    replace: "Remplacer",
    remove: "Retirer",
    licenseNumber: "Numéro de permis / ordre professionnel",
    licensePlaceholder: "Ex. PSY-CI-2024-0123",
    uploading: "Envoi...",
    error: "Le fichier n'a pas pu être envoyé",
  },
  en: {
    title: "Diploma and practice permit",
    hint: "Your documents stay private: only you and the verification team can see them.",
    diploma: "Diploma",
    license: "Practice permit",
    upload: "Add a file",
    replace: "Replace",
    remove: "Remove",
    licenseNumber: "Permit / professional order number",
    licensePlaceholder: "E.g. PSY-CI-2024-0123",
    uploading: "Uploading...",
    error: "The file could not be uploaded",
  },
};

const fileLabel = (uri) => {
  if (!uri) return "";
  const name = decodeURIComponent(uri.split("/").pop() || uri);
  return name.replace(/^\d+_/, "");
};

function DocumentSlot({ label, value, onChange, language }) {
  const t = copy[language] || copy.fr;
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    setBusy(true);
    setError(false);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      onChange(file_uri);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  const openFile = async () => {
    const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: value });
    window.open(signed_url, "_blank");
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-gray-50/60 p-4">
      <p className="text-sm font-semibold text-gray-900 mb-2">{label}</p>

      {value ? (
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <FileText className="w-4 h-4 text-teal-600 flex-shrink-0" />
            <span className="text-sm text-gray-700 truncate">{fileLabel(value)}</span>
          </div>
          <button type="button" onClick={openFile} className="p-1.5 rounded-lg text-gray-500 hover:text-teal-600 hover:bg-teal-50">
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="text-xs font-medium text-gray-500 hover:text-gray-800"
          >
            {t.replace}
          </button>
          <button
            type="button"
            onClick={() => onChange("")}
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 bg-white py-3 text-sm font-medium text-gray-600 hover:border-teal-400 hover:text-teal-700 transition-colors"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {busy ? t.uploading : t.upload}
        </button>
      )}

      {error && <p className="text-xs text-red-600 mt-2">{t.error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept="image/*,application/pdf"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}

export default function CredentialsCard({ formData, onChange, language = "fr" }) {
  const t = copy[language] || copy.fr;

  return (
    <Card className="border-none shadow-lg lg:col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-teal-500" />
          {t.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DocumentSlot
            label={t.diploma}
            value={formData.diploma_url || ""}
            onChange={(uri) => onChange({ diploma_url: uri })}
            language={language}
          />
          <DocumentSlot
            label={t.license}
            value={formData.license_url || ""}
            onChange={(uri) => onChange({ license_url: uri })}
            language={language}
          />
        </div>

        <div>
          <Label>{t.licenseNumber}</Label>
          <Input
            value={formData.license_number || ""}
            onChange={(e) => onChange({ license_number: e.target.value })}
            placeholder={t.licensePlaceholder}
          />
        </div>

        <p className="flex items-start gap-2 text-xs text-gray-500">
          <ShieldCheck className="w-4 h-4 text-teal-500 flex-shrink-0" />
          {t.hint}
        </p>
      </CardContent>
    </Card>
  );
}