import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { base44 } from "@/api/base44Client";
import {
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  TestTube,
  Package,
  Image,
  Hospital,
  FileText,
  CreditCard,
  HeartPulse,
} from "lucide-react";

const SYSTEM_META = {
  openelis: { Icon: TestTube, color: "text-emerald-600", bg: "bg-emerald-50" },
  msupply: { Icon: Package, color: "text-blue-600", bg: "bg-blue-50" },
  pacs: { Icon: Image, color: "text-purple-600", bg: "bg-purple-50" },
  sih_national: { Icon: Hospital, color: "text-rose-600", bg: "bg-rose-50" },
  dpi_national: { Icon: FileText, color: "text-indigo-600", bg: "bg-indigo-50" },
  cnam_cmu: { Icon: CreditCard, color: "text-amber-600", bg: "bg-amber-50" },
  sante_civ: { Icon: HeartPulse, color: "text-teal-600", bg: "bg-teal-50" },
};

const SYSTEM_LABELS = {
  openelis: { fr: "OpenELIS", en: "OpenELIS", desc_fr: "LIMS — laboratoire", desc_en: "LIMS — laboratory" },
  msupply: { fr: "mSupply", en: "mSupply", desc_fr: "Gestion médicaments", desc_en: "Drug management" },
  pacs: { fr: "PACS", en: "PACS", desc_fr: "Imagerie (DICOMweb)", desc_en: "Imaging (DICOMweb)" },
  sih_national: { fr: "SIH National", en: "National HIS", desc_fr: "Système info hospitalier", desc_en: "Hospital info system" },
  dpi_national: { fr: "DPI National", en: "National EHR", desc_fr: "Dossier patient", desc_en: "Patient record" },
  cnam_cmu: { fr: "CNAM / CMU", en: "CNAM / CMU", desc_fr: "Éligibilité assurance", desc_en: "Insurance eligibility" },
  sante_civ: { fr: "Santé CIV", en: "Santé CIV", desc_fr: "Min. Santé Côte d'Ivoire", desc_en: "Health Ministry Côte d'Ivoire" },
};

export default function IntegrationConfigCard({ systemKey, config, language, onUpdated }) {
  const meta = SYSTEM_META[systemKey];
  const labels = SYSTEM_LABELS[systemKey];
  const Icon = meta.Icon;
  const isFr = language === "fr";

  const [form, setForm] = useState({
    base_url: config?.base_url || "",
    api_key: config?.api_key || "",
    username: config?.username || "",
    password: config?.password || "",
    auth_type: config?.auth_type || "bearer",
  });
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState(null);

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const handleSave = async () => {
    if (!config) return;
    setSaving(true);
    setResult(null);
    try {
      await base44.entities.HealthSystemIntegration.update(config.id, { ...form });
      setResult({ type: "success", message: isFr ? "Enregistré" : "Saved" });
      onUpdated();
    } catch (e) {
      setResult({ type: "error", message: e.message });
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setResult(null);
    try {
      const res = await base44.functions.invoke("healthSystemIntegration", { system_key: systemKey });
      const data = res.data || res;
      const type = data.status === "connected" ? "success" : data.status === "pending" ? "pending" : "error";
      setResult({ type, message: data.message || data.status });
      onUpdated();
    } catch (e) {
      setResult({ type: "error", message: e.message });
    } finally {
      setTesting(false);
    }
  };

  const statusMap = {
    pending: { cls: "bg-gray-100 text-gray-600", Icon: Clock, label: isFr ? "En attente" : "Pending" },
    connected: { cls: "bg-green-100 text-green-700", Icon: CheckCircle2, label: isFr ? "Connecté" : "Connected" },
    error: { cls: "bg-red-100 text-red-700", Icon: AlertCircle, label: isFr ? "Erreur" : "Error" },
    disabled: { cls: "bg-gray-100 text-gray-500", Icon: Clock, label: isFr ? "Désactivé" : "Disabled" },
  };
  const sm = statusMap[config?.status || "pending"];

  const showBasic = form.auth_type === "basic";
  const showKey = !showBasic && form.auth_type !== "none";

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${meta.bg}`}>
              <Icon className={`w-5 h-5 ${meta.color}`} />
            </div>
            <div>
              <CardTitle className="text-base">{labels[language]}</CardTitle>
              <p className="text-xs text-gray-500">{labels["desc_" + language]}</p>
            </div>
          </div>
          <Badge className={sm.cls}>
            <sm.Icon className="w-3 h-3 mr-1" />
            {sm.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <Label className="text-xs">{isFr ? "URL de base" : "Base URL"}</Label>
          <Input
            value={form.base_url}
            onChange={(e) => update("base_url", e.target.value)}
            placeholder="https://..."
            className="mt-1 h-9 text-sm"
          />
        </div>
        <div>
          <Label className="text-xs">{isFr ? "Type d'authentification" : "Auth type"}</Label>
          <Select value={form.auth_type} onValueChange={(v) => update("auth_type", v)}>
            <SelectTrigger className="mt-1 h-9 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bearer">Bearer token</SelectItem>
              <SelectItem value="basic">Basic (user/pass)</SelectItem>
              <SelectItem value="api_key_header">API key (header)</SelectItem>
              <SelectItem value="api_key_query">API key (query)</SelectItem>
              <SelectItem value="none">{isFr ? "Aucune" : "None"}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {showKey && (
          <div>
            <Label className="text-xs">{isFr ? "Clé API / Token" : "API key / Token"}</Label>
            <Input
              type="password"
              value={form.api_key}
              onChange={(e) => update("api_key", e.target.value)}
              placeholder="••••••••"
              className="mt-1 h-9 text-sm"
            />
          </div>
        )}
        {showBasic && (
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs">{isFr ? "Utilisateur" : "Username"}</Label>
              <Input
                value={form.username}
                onChange={(e) => update("username", e.target.value)}
                className="mt-1 h-9 text-sm"
              />
            </div>
            <div>
              <Label className="text-xs">{isFr ? "Mot de passe" : "Password"}</Label>
              <Input
                type="password"
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
                className="mt-1 h-9 text-sm"
              />
            </div>
          </div>
        )}
        {config?.last_error && (
          <p className="text-xs text-red-600 bg-red-50 p-2 rounded">{config.last_error}</p>
        )}
        {result && (
          <p
            className={`text-xs p-2 rounded ${
              result.type === "success"
                ? "text-green-700 bg-green-50"
                : result.type === "pending"
                ? "text-gray-600 bg-gray-50"
                : "text-red-700 bg-red-50"
            }`}
          >
            {result.message}
          </p>
        )}
        <div className="flex gap-2 pt-1">
          <Button size="sm" onClick={handleSave} disabled={saving || !config} className="flex-1">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isFr ? "Enregistrer" : "Save"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleTest}
            disabled={testing || !config}
            className="flex-1"
          >
            {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            {isFr ? "Tester" : "Test"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}