/**
 * RGSSI 2025 B10.9 : Journal de sécurité (admin uniquement)
 * B16.5 : Révision interne de la sécurité de l'information
 */
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Shield, Download, Trash2, AlertTriangle, Info, CheckCircle2 } from "lucide-react";
import { SecurityLogger } from "@/lib/SecurityManager";

const EVENT_COLORS = {
  SESSION_START: "bg-green-100 text-green-700",
  SESSION_TIMEOUT: "bg-orange-100 text-orange-700",
  SESSION_EXPIRED: "bg-red-100 text-red-700",
  DLP_COPY_DETECTED: "bg-red-100 text-red-700",
  DEVTOOLS_DETECTED: "bg-yellow-100 text-yellow-700",
  SECURITY_EVENT: "bg-red-100 text-red-700",
  DEFAULT: "bg-gray-100 text-gray-700",
};

export default function SecurityAuditLog({ user }) {
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    setLogs(SecurityLogger.getLogs().reverse());
  }, []);

  const exportLogs = () => {
    const data = JSON.stringify(logs, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rgssi_security_log_${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearLogs = () => {
    SecurityLogger.clearLogs();
    setLogs([]);
  };

  const filtered = filter === "all"
    ? logs
    : logs.filter(l => l.event.includes(filter.toUpperCase()));

  const getIcon = (event) => {
    if (event.includes("SESSION_START")) return <CheckCircle2 className="w-3.5 h-3.5" />;
    if (event.includes("DLP") || event.includes("DEVTOOLS")) return <AlertTriangle className="w-3.5 h-3.5" />;
    return <Info className="w-3.5 h-3.5" />;
  };

  if (user?.role !== "admin") return null;

  return (
    <Card className="border border-gray-200">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <Shield className="w-5 h-5 text-blue-600" />
            Journal de sécurité RGSSI — B10.9
          </CardTitle>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={exportLogs}>
              <Download className="w-3.5 h-3.5 mr-1" /> Export
            </Button>
            <Button size="sm" variant="outline" onClick={clearLogs} className="text-red-600 hover:text-red-700">
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap mt-2">
          {["all", "session", "dlp", "devtools", "security"].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                filter === f ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-600 border-gray-200"
              }`}
            >
              {f === "all" ? "Tous" : f.toUpperCase()}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {filtered.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">Aucun événement enregistré</p>
        ) : (
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {filtered.map((log, i) => {
              const colorClass = EVENT_COLORS[log.event] || EVENT_COLORS.DEFAULT;
              return (
                <div key={i} className="flex items-start gap-2 p-2 rounded-lg bg-gray-50 border border-gray-100">
                  <Badge className={`${colorClass} flex items-center gap-1 text-xs flex-shrink-0 mt-0.5`}>
                    {getIcon(log.event)}
                    {log.event.replace(/_/g, " ")}
                  </Badge>
                  <div className="flex-1 min-w-0">
                    {Object.keys(log.details || {}).length > 0 && (
                      <p className="text-xs text-gray-500 truncate">
                        {JSON.stringify(log.details)}
                      </p>
                    )}
                    <p className="text-xs text-gray-400">{new Date(log.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <p className="text-xs text-gray-400 mt-3 text-center">
          Journal local conforme RGSSI 2025 — B10.9 | {logs.length} entrées
        </p>
      </CardContent>
    </Card>
  );
}