import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Link2, Plus, Settings, RefreshCw, CheckCircle, AlertCircle, Copy, Trash2 } from "lucide-react";

const translations = {
  fr: {
    title: "Intégrations HRIS",
    addIntegration: "Ajouter une intégration",
    provider: "Fournisseur HRIS",
    apiEndpoint: "URL de l'API",
    syncEnabled: "Synchronisation activée",
    syncFrequency: "Fréquence de synchro",
    webhookUrl: "URL du Webhook",
    copyWebhook: "Copier",
    copied: "Copié !",
    configure: "Configurer",
    syncNow: "Synchroniser maintenant",
    lastSync: "Dernière synchro",
    status: "Statut",
    save: "Enregistrer",
    cancel: "Annuler",
    delete: "Supprimer",
    noIntegrations: "Aucune intégration",
    syncStats: "Statistiques",
    newEmployees: "Nouveaux",
    updatedEmployees: "Mis à jour",
    terminatedEmployees: "Terminés",
    realtime: "Temps réel",
    hourly: "Toutes les heures",
    daily: "Quotidien"
  },
  en: {
    title: "HRIS Integrations",
    addIntegration: "Add Integration",
    provider: "HRIS Provider",
    apiEndpoint: "API URL",
    syncEnabled: "Sync Enabled",
    syncFrequency: "Sync Frequency",
    webhookUrl: "Webhook URL",
    copyWebhook: "Copy",
    copied: "Copied!",
    configure: "Configure",
    syncNow: "Sync Now",
    lastSync: "Last Sync",
    status: "Status",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    noIntegrations: "No Integrations",
    syncStats: "Statistics",
    newEmployees: "New",
    updatedEmployees: "Updated",
    terminatedEmployees: "Terminated",
    realtime: "Real-time",
    hourly: "Hourly",
    daily: "Daily"
  }
};

const PROVIDERS = [
  { value: "workday", label: "Workday", logo: "🏢" },
  { value: "bamboohr", label: "BambooHR", logo: "🎋" },
  { value: "adp", label: "ADP", logo: "📊" },
  { value: "gusto", label: "Gusto", logo: "💼" },
  { value: "rippling", label: "Rippling", logo: "🌊" },
  { value: "namely", label: "Namely", logo: "📋" },
  { value: "custom", label: "Custom API", logo: "⚙️" }
];

export default function HRISIntegrationManager({ organization, language = "fr" }) {
  const [showDialog, setShowDialog] = useState(false);
  const [editingIntegration, setEditingIntegration] = useState(null);
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    provider: "bamboohr",
    api_endpoint: "",
    sync_enabled: true,
    sync_frequency: "realtime"
  });

  const queryClient = useQueryClient();
  const t = translations[language];

  const { data: integrations } = useQuery({
    queryKey: ['hrisIntegrations', organization.id],
    queryFn: async () => {
      const all = await base44.entities.HRISIntegration.list();
      return all.filter(i => i.organization_id === organization.id);
    },
    initialData: [],
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const webhookSecret = Math.random().toString(36).substring(2, 15);
      const webhookUrl = `${window.location.origin}/api/functions/hrisWebhook`;

      return base44.entities.HRISIntegration.create({
        organization_id: organization.id,
        ...data,
        webhook_url: webhookUrl,
        webhook_secret: webhookSecret,
        is_active: true
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrisIntegrations'] });
      handleCloseDialog();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.HRISIntegration.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrisIntegrations'] });
      handleCloseDialog();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.HRISIntegration.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrisIntegrations'] });
    }
  });

  const syncNowMutation = useMutation({
    mutationFn: async (integration_id) => {
      const response = await base44.functions.invoke('syncHRIS', { integration_id });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrisIntegrations'] });
    }
  });

  const handleOpenDialog = (integration = null) => {
    if (integration) {
      setEditingIntegration(integration);
      setFormData({
        provider: integration.provider,
        api_endpoint: integration.api_endpoint,
        sync_enabled: integration.sync_enabled,
        sync_frequency: integration.sync_frequency
      });
    } else {
      setEditingIntegration(null);
      setFormData({
        provider: "bamboohr",
        api_endpoint: "",
        sync_enabled: true,
        sync_frequency: "realtime"
      });
    }
    setShowDialog(true);
  };

  const handleCloseDialog = () => {
    setShowDialog(false);
    setEditingIntegration(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingIntegration) {
      updateMutation.mutate({ id: editingIntegration.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleCopyWebhook = (url) => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getProviderInfo = (provider) => {
    return PROVIDERS.find(p => p.value === provider) || PROVIDERS[0];
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Link2 className="w-5 h-5" />
          {t.title}
        </h3>
        <Button onClick={() => handleOpenDialog()} className="bg-gradient-to-r from-blue-500 to-purple-500">
          <Plus className="w-4 h-4 mr-2" />
          {t.addIntegration}
        </Button>
      </div>

      {integrations.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Link2 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">{t.noIntegrations}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {integrations.map((integration) => {
            const providerInfo = getProviderInfo(integration.provider);
            return (
              <Card key={integration.id} className="border-none shadow-lg">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">{providerInfo.logo}</div>
                      <div>
                        <CardTitle className="text-base flex items-center gap-2">
                          {providerInfo.label}
                          {integration.sync_enabled && integration.is_active ? (
                            <Badge className="bg-green-500">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Active
                            </Badge>
                          ) : (
                            <Badge variant="secondary">Inactive</Badge>
                          )}
                        </CardTitle>
                        <p className="text-xs text-gray-600 mt-1">
                          {t.lastSync}: {integration.last_sync_date 
                            ? new Date(integration.last_sync_date).toLocaleString(language === 'fr' ? 'fr-FR' : 'en-US')
                            : 'Never'
                          }
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => syncNowMutation.mutate(integration.id)}>
                        <RefreshCw className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleOpenDialog(integration)}>
                        <Settings className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => deleteMutation.mutate(integration.id)}>
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                      <code className="text-xs flex-1 truncate">{integration.webhook_url}</code>
                      <Button size="sm" variant="ghost" onClick={() => handleCopyWebhook(integration.webhook_url)}>
                        {copied ? <CheckCircle className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                      </Button>
                    </div>
                    {integration.sync_stats && (
                      <div className="flex gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">{t.newEmployees}: </span>
                          <span className="font-semibold">{integration.sync_stats.new_employees || 0}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">{t.updatedEmployees}: </span>
                          <span className="font-semibold">{integration.sync_stats.updated_employees || 0}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingIntegration ? t.configure : t.addIntegration}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>{t.provider}</Label>
              <Select value={formData.provider} onValueChange={(value) => setFormData({ ...formData, provider: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROVIDERS.map((provider) => (
                    <SelectItem key={provider.value} value={provider.value}>
                      {provider.logo} {provider.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>{t.apiEndpoint}</Label>
              <Input
                value={formData.api_endpoint}
                onChange={(e) => setFormData({ ...formData, api_endpoint: e.target.value })}
                placeholder="https://api.provider.com/v1/employees"
                required
              />
            </div>

            <div>
              <Label>{t.syncFrequency}</Label>
              <Select value={formData.sync_frequency} onValueChange={(value) => setFormData({ ...formData, sync_frequency: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="realtime">{t.realtime}</SelectItem>
                  <SelectItem value="hourly">{t.hourly}</SelectItem>
                  <SelectItem value="daily">{t.daily}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <Label>{t.syncEnabled}</Label>
              <Switch
                checked={formData.sync_enabled}
                onCheckedChange={(checked) => setFormData({ ...formData, sync_enabled: checked })}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                {t.cancel}
              </Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {t.save}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}