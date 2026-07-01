import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Database, Download, Loader2, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Export DHIS2",
    description: "Exportez vos données agrégées au format DHIS2 (ADX) pour intégration dans les systèmes de santé publique",
    export: "Générer l'export",
    exporting: "Génération en cours...",
    success: "Export généré !",
    download: "Télécharger (JSON)",
    indicators: "Indicateurs inclus",
    aggregated: "Données agrégées",
    period: "Période"
  },
  en: {
    title: "DHIS2 Export",
    description: "Export aggregated data in DHIS2 format (ADX) for integration into public health systems",
    export: "Generate export",
    exporting: "Generating...",
    success: "Export generated!",
    download: "Download (JSON)",
    indicators: "Included indicators",
    aggregated: "Aggregated data",
    period: "Period"
  }
};

// DHIS2 data element IDs (example mappings for mental health indicators)
const DHIS2_DATA_ELEMENTS = {
  total_assessments: { id: "MH_ASSESS_TOTAL", name: { fr: "Évaluations totales", en: "Total assessments" } },
  moderate_severity: { id: "MH_MOD_SEV", name: { fr: "Sévérité modérée", en: "Moderate severity" } },
  severe_severity: { id: "MH_SEV", name: { fr: "Sévérité sévère", en: "Severe severity" } },
  active_enrollments: { id: "MH_ENROLL_ACT", name: { fr: "Inscriptions actives", en: "Active enrollments" } },
  completed_programs: { id: "MH_PROG_COMP", name: { fr: "Programmes complétés", en: "Completed programs" } },
  mood_avg: { id: "MH_MOOD_AVG", name: { fr: "Humeur moyenne", en: "Average mood" } },
  sessions_completed: { id: "MH_SESS_COMP", name: { fr: "Sessions complétées", en: "Sessions completed" } },
  referrals: { id: "MH_REFERRALS", name: { fr: "Référencements", en: "Referrals" } }
};

export default function DHIS2Export({ language = "fr" }) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportData, setExportData] = useState(null);
  const t = translations[language];

  const generateDHIS2Export = async () => {
    setIsExporting(true);
    try {
      const user = await base44.auth.me();
      const assessments = await base44.entities.WellnessAssessment.list();
      const enrollments = await base44.entities.UserProgramEnrollment.list();
      const moodEntries = await base44.entities.MoodEntry.list();
      const sessions = await base44.entities.TherapySession.list();
      const referrals = await base44.entities.PatientReferral.list();

      const now = new Date();
      const period = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;

      // Compute aggregated values
      const moderateCount = assessments.filter(a => a.severity_level === 'moderate' || a.severity_level === 'moderately_severe').length;
      const severeCount = assessments.filter(a => a.severity_level === 'severe').length;
      const activeEnrollments = enrollments.filter(e => e.status === 'active').length;
      const completedPrograms = enrollments.filter(e => e.status === 'completed').length;
      const completedSessions = sessions.filter(s => s.status === 'completed').length;
      const moodAvg = moodEntries.length > 0
        ? (moodEntries.reduce((sum, e) => sum + (e.intensity || 0), 0) / moodEntries.length).toFixed(1)
        : 0;

      // Build ADX-style data group
      const dataValues = [
        { dataElement: DHIS2_DATA_ELEMENTS.total_assessments.id, value: assessments.length },
        { dataElement: DHIS2_DATA_ELEMENTS.moderate_severity.id, value: moderateCount },
        { dataElement: DHIS2_DATA_ELEMENTS.severe_severity.id, value: severeCount },
        { dataElement: DHIS2_DATA_ELEMENTS.active_enrollments.id, value: activeEnrollments },
        { dataElement: DHIS2_DATA_ELEMENTS.completed_programs.id, value: completedPrograms },
        { dataElement: DHIS2_DATA_ELEMENTS.mood_avg.id, value: parseFloat(moodAvg) },
        { dataElement: DHIS2_DATA_ELEMENTS.sessions_completed.id, value: completedSessions },
        { dataElement: DHIS2_DATA_ELEMENTS.referrals.id, value: referrals.length }
      ];

      // ADX (Aggregate Data Exchange) compatible structure
      const adxExport = {
        schema: "ADX",
        version: "1.0",
        generatedAt: now.toISOString(),
        generatedBy: user.full_name || user.email,
        sourceSystem: "MonEspritSain",
        period,
        orgUnit: "MON_ESPRIT_SAIN",
        dataSet: "MH_AGGREGATE",
        dataValues,
        metadata: {
          dataElements: Object.values(DHIS2_DATA_ELEMENTS).map(de => ({
            id: de.id,
            name: de.name[language]
          }))
        }
      };

      setExportData(adxExport);
    } catch (error) {
      console.error("DHIS2 export error:", error);
      alert(language === 'fr' ? 'Erreur lors de l\'export DHIS2' : 'DHIS2 export error');
    } finally {
      setIsExporting(false);
    }
  };

  const downloadJSON = () => {
    const header = `/*
 * DHIS2 ADX Export (Aggregate Data Exchange)
 * Date: ${new Date().toISOString()}
 * Standard: DHIS2 ADX 1.0
 * Period: ${exportData.period}
 *
 * Ce fichier contient vos données de santé mentale agrégées.
 * Il peut être importé dans n'importe quelle instance DHIS2.
 */
`;
    const jsonContent = JSON.stringify(exportData, null, 2);
    const blob = new Blob([header + jsonContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dhis2-export-${exportData.period}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Database className="w-4 h-4" />
          {t.title}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Database className="w-5 h-5 text-teal-600" />
            {t.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-gray-600">{t.description}</p>

          <div className="p-4 bg-teal-50 rounded-lg border border-teal-200">
            <h4 className="font-bold text-sm text-teal-900 mb-2">DHIS2 ADX 1.0</h4>
            <ul className="text-xs text-teal-700 space-y-1">
              {Object.values(DHIS2_DATA_ELEMENTS).map(de => (
                <li key={de.id}>✓ {de.name[language]}</li>
              ))}
            </ul>
          </div>

          {!exportData ? (
            <Button
              onClick={generateDHIS2Export}
              disabled={isExporting}
              className="w-full bg-gradient-to-r from-teal-500 to-cyan-500 hover:opacity-90"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t.exporting}
                </>
              ) : (
                <>
                  <Database className="w-4 h-4 mr-2" />
                  {t.export}
                </>
              )}
            </Button>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-3"
            >
              <div className="p-4 bg-green-50 rounded-lg border border-green-200 text-center">
                <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <p className="font-bold text-green-900">{t.success}</p>
                <p className="text-xs text-gray-600 mt-1">
                  {exportData.dataValues.length} {t.aggregated} · {t.period}: {exportData.period}
                </p>
              </div>

              <Button
                onClick={downloadJSON}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white"
              >
                <Download className="w-4 h-4 mr-2" />
                {t.download}
              </Button>
            </motion.div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}