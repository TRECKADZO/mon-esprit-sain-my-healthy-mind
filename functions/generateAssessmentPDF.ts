import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import { jsPDF } from 'npm:jspdf@2.5.1';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { assessment_ids, include_recommendations = true, language = 'fr' } = await req.json();
    
    // Fetch assessments
    let assessments;
    if (assessment_ids && assessment_ids.length > 0) {
      assessments = [];
      for (const id of assessment_ids) {
        const apt = await base44.entities.WellnessAssessment.filter({ id });
        if (apt.length > 0) assessments.push(apt[0]);
      }
    } else {
      assessments = await base44.entities.WellnessAssessment.list('-date', 10);
    }
    
    if (assessments.length === 0) {
      return Response.json({ error: 'No assessments found' }, { status: 404 });
    }
    
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    // Header
    doc.setFontSize(24);
    doc.setTextColor(75, 85, 99);
    doc.text(language === 'fr' ? 'Rapport d\'Évaluation' : 'Assessment Report', pageWidth / 2, 25, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setTextColor(107, 114, 128);
    doc.text(`${user.full_name || user.email}`, pageWidth / 2, 35, { align: 'center' });
    doc.text(`${language === 'fr' ? 'Généré le' : 'Generated on'}: ${new Date().toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US')}`, pageWidth / 2, 42, { align: 'center' });
    
    // Line separator
    doc.setDrawColor(209, 213, 219);
    doc.line(20, 50, pageWidth - 20, 50);
    
    let yPos = 60;
    
    // Assessment type translations
    const typeNames = {
      'PHQ-9': 'Dépression (PHQ-9)',
      'GAD-7': 'Anxiété (GAD-7)',
      'PSS': 'Stress (PSS)',
      'DASS': 'DASS-21',
      'WHO-5': 'Bien-être (WHO-5)',
      'K10': 'Détresse (K10)'
    };
    
    const severityTranslations = {
      fr: {
        minimal: 'Minimal',
        mild: 'Léger',
        moderate: 'Modéré',
        moderately_severe: 'Modérément sévère',
        severe: 'Sévère'
      },
      en: {
        minimal: 'Minimal',
        mild: 'Mild',
        moderate: 'Moderate',
        moderately_severe: 'Moderately Severe',
        severe: 'Severe'
      }
    };
    
    // Summary section
    doc.setFontSize(16);
    doc.setTextColor(31, 41, 55);
    doc.text(language === 'fr' ? 'Résumé' : 'Summary', 20, yPos);
    yPos += 10;
    
    doc.setFontSize(11);
    doc.setTextColor(75, 85, 99);
    doc.text(`${language === 'fr' ? 'Nombre d\'évaluations' : 'Number of assessments'}: ${assessments.length}`, 20, yPos);
    yPos += 20;
    
    // Each assessment
    for (const assessment of assessments) {
      if (yPos > 250) {
        doc.addPage();
        yPos = 20;
      }
      
      const date = new Date(assessment.date).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      
      // Assessment header
      doc.setFillColor(243, 244, 246);
      doc.roundedRect(20, yPos - 5, pageWidth - 40, 35, 3, 3, 'F');
      
      doc.setFontSize(14);
      doc.setTextColor(31, 41, 55);
      doc.text(typeNames[assessment.assessment_type] || assessment.assessment_type, 25, yPos + 5);
      
      doc.setFontSize(10);
      doc.setTextColor(107, 114, 128);
      doc.text(date, 25, yPos + 13);
      
      // Score
      doc.setFontSize(20);
      doc.setTextColor(79, 70, 229);
      doc.text(`${assessment.total_score}`, pageWidth - 45, yPos + 10);
      
      // Severity
      const severity = severityTranslations[language][assessment.severity_level] || assessment.severity_level;
      doc.setFontSize(10);
      doc.setTextColor(107, 114, 128);
      doc.text(severity, 25, yPos + 22);
      
      yPos += 45;
      
      // Recommendations
      if (include_recommendations && assessment.recommendations && assessment.recommendations.length > 0) {
        doc.setFontSize(11);
        doc.setTextColor(31, 41, 55);
        doc.text(language === 'fr' ? 'Recommandations:' : 'Recommendations:', 25, yPos);
        yPos += 7;
        
        doc.setFontSize(10);
        doc.setTextColor(75, 85, 99);
        for (const rec of assessment.recommendations.slice(0, 3)) {
          if (yPos > 270) {
            doc.addPage();
            yPos = 20;
          }
          const lines = doc.splitTextToSize(`• ${rec}`, pageWidth - 50);
          doc.text(lines, 28, yPos);
          yPos += lines.length * 5 + 3;
        }
        yPos += 10;
      }
    }
    
    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(9);
      doc.setTextColor(156, 163, 175);
      doc.text(
        `MonEspritSain - Page ${i}/${pageCount}`,
        pageWidth / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      );
    }
    
    const pdfBytes = doc.output('arraybuffer');
    
    return new Response(pdfBytes, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename=rapport-evaluation-${new Date().toISOString().split('T')[0]}.pdf`
      }
    });
    
  } catch (error) {
    console.error('PDF generation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});