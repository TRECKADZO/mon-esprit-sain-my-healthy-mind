import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Shield, ScrollText, AlertTriangle, Info, Loader2, Download } from 'lucide-react';

const severityConfig = {
  info: { color: 'bg-blue-100 text-blue-700', icon: Info },
  warning: { color: 'bg-orange-100 text-orange-700', icon: AlertTriangle },
  error: { color: 'bg-red-100 text-red-700', icon: AlertTriangle },
  critical: { color: 'bg-red-100 text-red-700', icon: AlertTriangle },
};

export default function SecurityAudit() {
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(0);
  const limit = 50;

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['securityAuditLogs', filter, page],
    queryFn: async () => {
      const all = await base44.entities.SecurityAuditLog.list('-created_date', 200);
      if (filter === 'all') return all;
      return all.filter((l) => l.severity === filter);
    },
  });

  const displayLogs = logs.slice(page * limit, (page + 1) * limit);
  const hasMore = logs.length > (page + 1) * limit;

  const exportCSV = () => {
    const headers = ['Date', 'Événement', 'Sévérité', 'Utilisateur', 'Rôle', 'Action', 'IP'];
    const rows = logs.map((l) => [
      new Date(l.created_date).toLocaleString(),
      l.event_type || '',
      l.severity || '',
      l.user_email || '',
      l.user_role || '',
      l.action || '',
      l.ip_address || '',
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit_log_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const stats = {
    total: logs.length,
    warnings: logs.filter((l) => l.severity === 'warning' || l.severity === 'error').length,
    critical: logs.filter((l) => l.severity === 'critical').length,
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-blue-500 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg">
              <ScrollText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Journal de sécurité</h1>
              <p className="text-sm text-gray-500">Audit trail — accès et modifications</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={exportCSV} disabled={logs.length === 0}>
            <Download className="w-4 h-4 mr-1" />
            Export CSV
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="border-none shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-xs text-gray-500">Événements</p>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-orange-600">{stats.warnings}</p>
              <p className="text-xs text-gray-500">Avertissements</p>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-red-600">{stats.critical}</p>
              <p className="text-xs text-gray-500">Critiques</p>
            </CardContent>
          </Card>
        </div>

        {/* Filter */}
        <div className="flex gap-2 flex-wrap">
          {['all', 'info', 'warning', 'error', 'critical'].map((s) => (
            <button
              key={s}
              onClick={() => { setFilter(s); setPage(0); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === s
                  ? 'bg-blue-500 text-white shadow-sm'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {s === 'all' ? 'Tous' : s === 'info' ? 'Info' : s === 'warning' ? 'Avertissement' : s === 'error' ? 'Erreur' : 'Critique'}
            </button>
          ))}
        </div>

        {/* Logs */}
        <Card className="border-none shadow-lg">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
              </div>
            ) : displayLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <Shield className="w-10 h-10 mb-2" />
                <p className="text-sm">Aucun événement enregistré</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {displayLogs.map((log) => {
                  const sev = severityConfig[log.severity] || severityConfig.info;
                  const SevIcon = sev.icon;
                  return (
                    <div key={log.id} className="px-4 py-3 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start gap-3">
                        <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${sev.color}`}>
                          <SevIcon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-gray-900">{log.event_type}</span>
                            <Badge className={`${sev.color} text-xs`}>{log.severity}</Badge>
                          </div>
                          <p className="text-xs text-gray-600 mt-0.5">{log.action}</p>
                          <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                            <span>{new Date(log.created_date).toLocaleString()}</span>
                            {log.user_email && <span>• {log.user_email}</span>}
                            {log.user_role && <span>• {log.user_role}</span>}
                            {log.ip_address && <span>• {log.ip_address}</span>}
                          </div>
                          {log.details && log.details !== '{}' && (
                            <p className="text-xs text-gray-500 mt-1 font-mono bg-gray-50 rounded px-2 py-1 truncate">
                              {log.details}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pagination */}
        {logs.length > limit && (
          <div className="flex items-center justify-between">
            <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
              Précédent
            </Button>
            <span className="text-sm text-gray-500">
              {page * limit + 1}–{Math.min((page + 1) * limit, logs.length)} sur {logs.length}
            </span>
            <Button variant="outline" size="sm" disabled={!hasMore} onClick={() => setPage(page + 1)}>
              Suivant
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}