import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Download, FileJson, Loader2, CheckCircle, FileText } from "lucide-react";
import { motion } from "framer-motion";

import { getSnomedCTCode } from "@/components/interop/SnomedCTCoding";
import { PAGE_WIDTH, PAGE_HEIGHT, drawText, hexColor, downloadPdf } from "@/lib/pdfReport";

const PDF_COLORS = {
  heading: hexColor("#1F2937"),
  body: hexColor("#4B5563"),
  muted: hexColor("#6B7280"),
};

const translations = {
  fr: {
    title: "Export FHIR",
    description: "Exportez vos données au format HL7 FHIR (standard médical international)",
    export: "Exporter mes données",
    exporting: "Export en cours...",
    success: "Export réussi !",
    download: "Télécharger",
    downloadJSON: "Télécharger JSON",
    downloadPDF: "Télécharger PDF (lisible)",
    formats: {
      json: "JSON (FHIR R4)",
      bundle: "Bundle complet"
    },
    include: {
      patient: "Données patient",
      observations: "Observations (humeur)",
      assessments: "Évaluations",
      encounters: "Consultations"
    }
  },
  en: {
    title: "FHIR Export",
    description: "Export your data in HL7 FHIR format (international medical standard)",
    export: "Export my data",
    exporting: "Exporting...",
    success: "Export successful!",
    download: "Download",
    downloadJSON: "Download JSON",
    downloadPDF: "Download PDF (readable)",
    formats: {
      json: "JSON (FHIR R4)",
      bundle: "Complete Bundle"
    },
    include: {
      patient: "Patient data",
      observations: "Observations (mood)",
      assessments: "Assessments",
      encounters: "Consultations"
    }
  }
};

export default function FHIRExport({ language = "fr" }) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportData, setExportData] = useState(null);
  const t = translations[language];

  const generateFHIRBundle = async () => {
    setIsExporting(true);
    try {
      const user = await base44.auth.me();
      const moodEntries = await base44.entities.MoodEntry.list();
      const assessments = await base44.entities.WellnessAssessment.list();
      const sessions = await base44.entities.TherapySession.list();

      // FHIR R4 Bundle
      const bundle = {
        resourceType: "Bundle",
        type: "collection",
        timestamp: new Date().toISOString(),
        entry: []
      };

      // Patient Resource
      bundle.entry.push({
        fullUrl: `urn:uuid:patient-${user.id}`,
        resource: {
          resourceType: "Patient",
          id: user.id,
          identifier: [{
            system: "https://monespritsain.com/patient",
            value: user.id
          }],
          name: [{
            use: "official",
            text: user.full_name
          }],
          telecom: [{
            system: "email",
            value: user.email
          }],
          active: true
        }
      });

      // Mood Observations
      moodEntries.forEach(entry => {
        bundle.entry.push({
          fullUrl: `urn:uuid:observation-${entry.id}`,
          resource: {
            resourceType: "Observation",
            id: entry.id,
            status: "final",
            category: [{
              coding: [{
                system: "http://terminology.hl7.org/CodeSystem/observation-category",
                code: "social-history",
                display: "Social History"
              }]
            }],
            code: {
              coding: [{
                system: "http://loinc.org",
                code: "85354-9",
                display: "Mood"
              }],
              text: "Mood"
            },
            subject: {
              reference: `urn:uuid:patient-${user.id}`
            },
            effectiveDateTime: entry.date,
            valueCodeableConcept: {
              coding: [{
                system: "https://monespritsain.com/mood",
                code: entry.primary_mood,
                display: entry.primary_mood
              }]
            },
            component: entry.emotions?.map(emotion => ({
              code: {
                text: emotion.emotion
              },
              valueQuantity: {
                value: emotion.intensity,
                unit: "score",
                system: "http://unitsofmeasure.org",
                code: "{score}"
              }
            })) || []
          }
        });
      });

      // Assessment Observations
      assessments.forEach(assessment => {
        const icdCode = getICD10Code(assessment.assessment_type, assessment.severity_level);
        const snomedCode = getSnomedCTCode(assessment.assessment_type, assessment.severity_level);
        
        bundle.entry.push({
          fullUrl: `urn:uuid:observation-${assessment.id}`,
          resource: {
            resourceType: "Observation",
            id: assessment.id,
            status: "final",
            category: [{
              coding: [{
                system: "http://terminology.hl7.org/CodeSystem/observation-category",
                code: "survey",
                display: "Survey"
              }]
            }],
            code: {
              coding: [{
                system: "http://loinc.org",
                code: getLoincCode(assessment.assessment_type),
                display: assessment.assessment_type
              }]
            },
            subject: {
              reference: `urn:uuid:patient-${user.id}`
            },
            effectiveDateTime: assessment.date,
            valueInteger: assessment.total_score,
            interpretation: [{
              coding: [{
                system: "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation",
                code: getSeverityCode(assessment.severity_level),
                display: assessment.severity_level
              }]
            }],
            note: [
              ...(icdCode ? [{ text: `ICD-10: ${icdCode}` }] : []),
              ...(snomedCode ? [{ text: `SNOMED CT: ${snomedCode}` }] : [])
            ]
          }
        });
      });

      // Therapy Sessions as Encounters
      sessions.forEach(session => {
        bundle.entry.push({
          fullUrl: `urn:uuid:encounter-${session.id}`,
          resource: {
            resourceType: "Encounter",
            id: session.id,
            status: session.status === "completed" ? "finished" : session.status,
            class: {
              system: "http://terminology.hl7.org/CodeSystem/v3-ActCode",
              code: session.session_type === "video" ? "VR" : "AMB",
              display: session.session_type
            },
            subject: {
              reference: `urn:uuid:patient-${user.id}`
            },
            period: {
              start: session.session_date,
              end: session.session_date
            },
            length: {
              value: session.duration_minutes,
              unit: "min",
              system: "http://unitsofmeasure.org",
              code: "min"
            }
          }
        });
      });

      setExportData(bundle);
    } catch (error) {
      console.error("Export error:", error);
      alert(language === 'fr' ? 'Erreur lors de l\'export' : 'Export error');
    } finally {
      setIsExporting(false);
    }
  };

  const downloadJSON = () => {
    // Add a human-readable header comment
    const header = `/*
 * FHIR HL7 R4 Export
 * Date: ${new Date().toISOString()}
 * Standard: HL7 FHIR R4
 * Format: JSON
 * Resources: ${exportData.entry.length}
 * 
 * Ce fichier contient vos données de santé au format FHIR standard international.
 * Il peut être importé dans n'importe quel système médical compatible FHIR.
 */

`;
    const jsonContent = JSON.stringify(exportData, null, 2);
    const fullContent = header + jsonContent;
    
    const blob = new Blob([fullContent], { type: 'application/fhir+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fhir-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPDF = async () => {
    // Loaded on demand: pdf-lib stays out of the main bundle
    const { PDFDocument, StandardFonts } = await import("pdf-lib");
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

    let page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    const newPage = () => {
      page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    };

    // Header
    drawText(page, "Export FHIR HL7 R4", {
      x: PAGE_WIDTH / 2,
      top: 40,
      font: bold,
      size: 18,
      color: PDF_COLORS.heading,
      align: "center",
    });
    drawText(page, `Date: ${new Date().toLocaleDateString()}`, {
      x: PAGE_WIDTH / 2,
      top: 58,
      font,
      size: 10,
      color: PDF_COLORS.muted,
      align: "center",
    });

    // Summary
    let top = 90;
    drawText(page, "Résumé des données", { x: 42, top, font: bold, size: 14, color: PDF_COLORS.heading });
    top += 20;

    const observations = exportData.entry.filter((e) => e.resource.resourceType === "Observation");
    const encounters = exportData.entry.filter((e) => e.resource.resourceType === "Encounter");
    const patientEntry = exportData.entry.find((e) => e.resource.resourceType === "Patient");

    const summaryLines = [`Total de ressources: ${exportData.entry.length}`];
    if (patientEntry) summaryLines.push(`Patient: ${patientEntry.resource.name?.[0]?.text || "N/A"}`);
    summaryLines.push(`Observations: ${observations.length}`);
    summaryLines.push(`Consultations: ${encounters.length}`);

    for (const line of summaryLines) {
      drawText(page, line, { x: 42, top, font, size: 10, color: PDF_COLORS.body });
      top += 16;
    }

    // Details
    top += 20;
    drawText(page, "Détails des ressources", { x: 42, top, font: bold, size: 14, color: PDF_COLORS.heading });
    top += 22;

    exportData.entry.forEach((entry, index) => {
      if (top > 780) {
        newPage();
        top = 60;
      }

      drawText(page, `${index + 1}. ${entry.resource.resourceType}`, {
        x: 42,
        top,
        font: bold,
        size: 11,
        color: PDF_COLORS.heading,
      });
      top += 15;

      const lines = [];
      if (entry.resource.resourceType === "Patient") {
        lines.push(`Nom: ${entry.resource.name?.[0]?.text || "N/A"}`);
        lines.push(`Email: ${entry.resource.telecom?.[0]?.value || "N/A"}`);
      } else if (entry.resource.resourceType === "Observation") {
        lines.push(`Code: ${entry.resource.code?.coding?.[0]?.display || "N/A"}`);
        lines.push(`Date: ${entry.resource.effectiveDateTime?.split("T")[0] || "N/A"}`);
        if (entry.resource.valueInteger) lines.push(`Score: ${entry.resource.valueInteger}`);
        if (entry.resource.valueCodeableConcept) {
          lines.push(`Valeur: ${entry.resource.valueCodeableConcept.coding?.[0]?.display || "N/A"}`);
        }
      } else if (entry.resource.resourceType === "Encounter") {
        lines.push(`Date: ${entry.resource.period?.start?.split("T")[0] || "N/A"}`);
        lines.push(`Durée: ${entry.resource.length?.value || "N/A"} min`);
      }

      for (const line of lines) {
        if (top > 800) {
          newPage();
          top = 60;
        }
        drawText(page, `   ${line}`, { x: 42, top, font, size: 9, color: PDF_COLORS.body });
        top += 13;
      }

      top += 8;
    });

    // Footer
    const pages = pdf.getPages();
    pages.forEach((current, index) => {
      drawText(current, `Page ${index + 1} sur ${pages.length}`, {
        x: PAGE_WIDTH / 2,
        top: PAGE_HEIGHT - 40,
        font,
        size: 8,
        color: PDF_COLORS.muted,
        align: "center",
      });
      drawText(current, "Format standard: HL7 FHIR R4", {
        x: PAGE_WIDTH / 2,
        top: PAGE_HEIGHT - 28,
        font,
        size: 8,
        color: PDF_COLORS.muted,
        align: "center",
      });
    });

    const bytes = await pdf.save();
    downloadPdf(bytes, `fhir-export-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const getLoincCode = (type) => {
    const codes = {
      'PHQ-9': '44249-1',
      'GAD-7': '69737-5',
      'PSS': '88122-7'
    };
    return codes[type] || '85354-9';
  };

  const getSeverityCode = (severity) => {
    const codes = {
      'minimal': 'L',
      'mild': 'L',
      'moderate': 'I',
      'moderately_severe': 'H',
      'severe': 'HH'
    };
    return codes[severity] || 'N';
  };

  const getICD10Code = (assessmentType, severity) => {
    if (severity === 'minimal') return null;
    
    const codes = {
      'PHQ-9': 'F32.9', // Depressive episode, unspecified
      'GAD-7': 'F41.1', // Generalized anxiety disorder
      'PSS': 'F43.0'    // Acute stress reaction
    };
    return codes[assessmentType];
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <FileJson className="w-4 h-4" />
          {t.title}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileJson className="w-5 h-5 text-blue-600" />
            {t.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-gray-600">{t.description}</p>

          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-bold text-sm text-blue-900 mb-2">HL7 FHIR R4</h4>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>✓ {t.include.patient}</li>
              <li>✓ {t.include.observations}</li>
              <li>✓ {t.include.assessments}</li>
              <li>✓ {t.include.encounters}</li>
              <li>✓ Codes ICD-10, LOINC, SNOMED CT</li>
            </ul>
          </div>

          {!exportData ? (
            <Button
              onClick={generateFHIRBundle}
              disabled={isExporting}
              className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t.exporting}
                </>
              ) : (
                <>
                  <FileJson className="w-4 h-4 mr-2" />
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
                  {exportData.entry.length} ressources FHIR
                </p>
              </div>

              <Button
                onClick={downloadPDF}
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