import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PageTransition } from "@/components/ui/page-transition";
import { Loader2, Plug } from "lucide-react";
import IntegrationConfigCard from "@/components/integrations/IntegrationConfigCard";

const SYSTEM_DEFS = [
  { system_key: "openelis", system_name: "OpenELIS" },
  { system_key: "msupply", system_name: "mSupply" },
  { system_key: "pacs", system_name: "PACS (DICOMweb)" },
  { system_key: "sih_national", system_name: "SIH National" },
  { system_key: "dpi_national", system_name: "DPI National" },
  { system_key: "cnam_cmu", system_name: "CNAM / CMU" },
  { system_key: "sante_civ", system_name: "Santé CIV" },
];

export default function IntegrationsConfig({ language: langProp }) {
  const [language, setLanguage] = useState(langProp || "fr");
  const queryClient = useQueryClient();
  const isFr = language === "fr";

  useEffect(() => {
    base44.entities.UserSettings
      .list()
      .then((s) => {
        if (s[0]?.language) setLanguage(s[0].language);
      })
      .catch(() => {});
  }, []);

  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: configs, isLoading } = useQuery({
    queryKey: ["healthIntegrations"],
    queryFn: async () => {
      try {
        let records = await base44.entities.HealthSystemIntegration.list();
        const existingKeys = records.map((r) => r.system_key);
        const missing = SYSTEM_DEFS.filter((d) => !existingKeys.includes(d.system_key));
        if (missing.length > 0) {
          await base44.entities.HealthSystemIntegration.bulkCreate(missing);
          records = await base44.entities.HealthSystemIntegration.list();
        }
        return records;
      } catch (e) {
        console.warn("[IntegrationsConfig] query failed:", e.message);
        return [];
      }
    },
    enabled: user?.role === "admin",
    retry: false,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["healthIntegrations"] });

  const connectedCount = configs?.filter((c) => c.status === "connected").length || 0;

  return (
    <PageTransition>
      <div className="p-4 md:p-6 max-w-5xl mx-auto">
        <header className="mb-6">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center shadow">
              <Plug className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-900">
                {isFr ? "Intégrations Systèmes de Santé" : "Health Systems Integrations"}
              </h1>
              <p className="text-sm text-gray-500">
                {isFr
                  ? "Configurez les connexions aux systèmes externes."
                  : "Configure external system connections."}
              </p>
            </div>
          </div>
          {configs && (
            <div className="flex items-center gap-4 mt-3 text-sm">
              <span className="text-green-600 font-medium">
                {connectedCount} {isFr ? "connectée(s)" : "connected"}
              </span>
              <span className="text-gray-400">/ {SYSTEM_DEFS.length}</span>
            </div>
          )}
        </header>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {SYSTEM_DEFS.map((def) => {
              const config = configs?.find((c) => c.system_key === def.system_key);
              return (
                <IntegrationConfigCard
                  key={def.system_key}
                  systemKey={def.system_key}
                  config={config}
                  language={language}
                  onUpdated={refresh}
                />
              );
            })}
          </div>
        )}
      </div>
    </PageTransition>
  );
}