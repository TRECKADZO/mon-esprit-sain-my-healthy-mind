import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Download, FileJson, Loader2, CheckCircle, FileText } from "lucide-react";
import { motion } from "framer-motion";
import jsPDF from "jspdf";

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
            note: icdCode ? [{
              text: `ICD-10: ${icdCode}`
            }] : []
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

  const downloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    let yPos = 20;

    // Header
    doc.setFontSize(18);
    doc.setFont(undefined, 'bold');
    doc.text('Export FHIR HL7 R4', pageWidth / 2, yPos, { align: 'center' });
    yPos += 10;

    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Date: ${new Date().toLocaleDateString()}`, pageWidth / 2, yPos, { align: 'center' });
    yPos += 15;

    // Summary
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Résumé des données', 15, yPos);
    yPos += 10;

    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Total de ressources: ${exportData.entry.length}`, 15, yPos);
    yPos += 7;

    const patientEntry = exportData.entry.find(e => e.resource.resourceType === 'Patient');
    if (patientEntry) {
      doc.text(`Patient: ${patientEntry.resource.name[0].text}`, 15, yPos);
      yPos += 7;
    }

    const observations = exportData.entry.filter(e => e.resource.resourceType === 'Observation');
    doc.text(`Observations: ${observations.length}`, 15, yPos);
    yPos += 7;

    const encounters = exportData.entry.filter(e => e.resource.resourceType === 'Encounter');
    doc.text(`Consultations: ${encounters.length}`, 15, yPos);
    yPos += 15;

    // Details section
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Détails des ressources', 15, yPos);
    yPos += 10;

    exportData.entry.forEach((entry, index) => {
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }

      doc.setFontSize(11);
      doc.setFont(undefined, 'bold');
      doc.text(`${index + 1}. ${entry.resource.resourceType}`, 15, yPos);
      yPos += 6;

      doc.setFontSize(9);
      doc.setFont(undefined, 'normal');
      
      if (entry.resource.resourceType === 'Patient') {
        doc.text(`   Nom: ${entry.resource.name?.[0]?.text || 'N/A'}`, 15, yPos);
        yPos += 5;
        doc.text(`   Email: ${entry.resource.telecom?.[0]?.value || 'N/A'}`, 15, yPos);
        yPos += 5;
      } else if (entry.resource.resourceType === 'Observation') {
        doc.text(`   Code: ${entry.resource.code?.coding?.[0]?.display || 'N/A'}`, 15, yPos);
        yPos += 5;
        doc.text(`   Date: ${entry.resource.effectiveDateTime?.split('T')[0] || 'N/A'}`, 15, yPos);
        yPos += 5;
        if (entry.resource.valueInteger) {
          doc.text(`   Score: ${entry.resource.valueInteger}`, 15, yPos);
          yPos += 5;
        }
        if (entry.resource.valueCodeableConcept) {
          doc.text(`   Valeur: ${entry.resource.valueCodeableConcept.coding?.[0]?.display || 'N/A'}`, 15, yPos);
          yPos += 5;
        }
      } else if (entry.resource.resourceType === 'Encounter') {
        doc.text(`   Date: ${entry.resource.period?.start?.split('T')[0] || 'N/A'}`, 15, yPos);
        yPos += 5;
        doc.text(`   Durée: ${entry.resource.length?.value || 'N/A'} min`, 15, yPos);
        yPos += 5;
      }
      
      yPos += 3;
    });

    // Footer
    doc.setFontSize(8);
    doc.setFont(undefined, 'italic');
    const pageCount = doc.internal.pages.length - 1;
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.text(`Page ${i} sur ${pageCount}`, pageWidth / 2, 285, { align: 'center' });
      doc.text('Format standard: HL7 FHIR R4', pageWidth / 2, 290, { align: 'center' });
    }

    doc.save(`fhir-export-${new Date().toISOString().split('T')[0]}.pdf`);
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
              <li>✓ Codes ICD-10, LOINC</li>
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

              <div className="space-y-2">
                <Button
                  onClick={downloadPDF}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white text-lg py-6"
                >
                  <FileText className="w-5 h-5 mr-2" />
                  {t.downloadPDF}
                </Button>
                
                <p className="text-xs text-center text-gray-500">
                  {language === 'fr' ? 'Format lisible et imprimable (recommandé)' : 'Readable and printable format (recommended)'}
                </p>
                
                <Button
                  onClick={downloadJSON}
                  size="sm"
                  className="w-full"
                  variant="ghost"
                >
                  <FileJson className="w-3 h-3 mr-2" />
                  {language === 'fr' ? 'ou télécharger JSON (technique)' : 'or download JSON (technical)'}
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}