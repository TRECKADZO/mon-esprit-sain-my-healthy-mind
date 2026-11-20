import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import { PDFDocument, StandardFonts } from 'npm:pdf-lib@1.17.1';
import {
  PAGE_WIDTH,
  PAGE_HEIGHT,
  drawText,
  drawParagraph,
  drawBox,
  drawRule,
  hexColor,
} from '../../shared/pdfLayout.ts';

const COLORS = {
  heading: hexColor('#1F2937'),
  body: hexColor('#4B5563'),
  muted: hexColor('#6B7280'),
  accent: hexColor('#4F46E5'),
  box: hexColor('#F3F4F6'),
  rule: hexColor('#D1D5DB'),
  footer: hexColor('#9CA3AF'),
};

const TYPE_NAMES = {
  'PHQ-9': 'Dépression (PHQ-9)',
  'GAD-7': 'Anxiété (GAD-7)',
  PSS: 'Stress (PSS)',
  DASS: 'DASS-21',
  'WHO-5': 'Bien-être (WHO-5)',
  K10: 'Détresse (K10)',
};

const SEVERITY_LABELS = {
  fr: {
    minimal: 'Minimal',
    mild: 'Léger',
    moderate: 'Modéré',
    moderately_severe: 'Modérément sévère',
    severe: 'Sévère',
  },
  en: {
    minimal: 'Minimal',
    mild: 'Mild',
    moderate: 'Moderate',
    moderately_severe: 'Moderately Severe',
    severe: 'Severe',
  },
};

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { assessment_ids, include_recommendations = true, language = 'fr' } = await req.json().catch(() => ({}));
    const lang = language === 'en' ? 'en' : 'fr';

    let assessments = [];
    if (Array.isArray(assessment_ids) && assessment_ids.length > 0) {
      const ids = assessment_ids.filter((id) => typeof id === 'string').slice(0, 20);
      if (ids.length > 0) {
        const found = await base44.entities.WellnessAssessment.filter({ id: { $in: ids } });
        assessments = ids.map((id) => found.find((item) => item.id === id)).filter(Boolean);
      }
    } else {
      assessments = await base44.entities.WellnessAssessment.list('-date', 10);
    }

    if (assessments.length === 0) {
      return Response.json({ error: 'No assessments found' }, { status: 404 });
    }

    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

    let page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    const newPage = () => {
      page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    };

    // Header
    drawText(page, lang === 'fr' ? "Rapport d'Évaluation" : 'Assessment Report', {
      x: PAGE_WIDTH / 2,
      top: 40,
      font: bold,
      size: 24,
      color: COLORS.body,
      align: 'center',
    });
    drawText(page, user.full_name || user.email, {
      x: PAGE_WIDTH / 2,
      top: 60,
      font,
      size: 12,
      color: COLORS.muted,
      align: 'center',
    });
    drawText(
      page,
      `${lang === 'fr' ? 'Généré le' : 'Generated on'}: ${new Date().toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US')}`,
      { x: PAGE_WIDTH / 2, top: 76, font, size: 12, color: COLORS.muted, align: 'center' }
    );
    drawRule(page, { x: 20, top: 92, width: PAGE_WIDTH - 40, color: COLORS.rule });

    let top = 120;

    // Summary
    drawText(page, lang === 'fr' ? 'Résumé' : 'Summary', { x: 20, top, font: bold, size: 16, color: COLORS.heading });
    top += 22;
    drawText(page, `${lang === 'fr' ? "Nombre d'évaluations" : 'Number of assessments'}: ${assessments.length}`, {
      x: 20,
      top,
      font,
      size: 11,
      color: COLORS.body,
    });
    top += 34;

    for (const assessment of assessments) {
      if (top > 720) {
        newPage();
        top = 60;
      }

      const date = new Date(assessment.date).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      drawBox(page, { x: 20, top: top - 16, width: PAGE_WIDTH - 40, height: 54, color: COLORS.box });
      drawText(page, TYPE_NAMES[assessment.assessment_type] || assessment.assessment_type, {
        x: 28,
        top,
        font: bold,
        size: 14,
        color: COLORS.heading,
      });
      drawText(page, date, { x: 28, top: top + 16, font, size: 10, color: COLORS.muted });
      drawText(page, assessment.total_score ?? '-', {
        x: PAGE_WIDTH - 45,
        top: top + 6,
        font: bold,
        size: 20,
        color: COLORS.accent,
      });
      const severity = SEVERITY_LABELS[lang][assessment.severity_level] || assessment.severity_level;
      drawText(page, severity, { x: 28, top: top + 32, font, size: 10, color: COLORS.muted });

      top += 74;

      if (include_recommendations && Array.isArray(assessment.recommendations) && assessment.recommendations.length > 0) {
        drawText(page, lang === 'fr' ? 'Recommandations :' : 'Recommendations:', {
          x: 20,
          top,
          font: bold,
          size: 11,
          color: COLORS.heading,
        });
        top += 18;

        for (const rec of assessment.recommendations.slice(0, 3)) {
          if (top > 790) {
            newPage();
            top = 60;
          }
          top = drawParagraph(page, `• ${rec}`, {
            x: 26,
            top,
            font,
            size: 10,
            color: COLORS.body,
            maxWidth: PAGE_WIDTH - 60,
            lineHeight: 13,
          });
          top += 6;
        }
        top += 14;
      }
    }

    // Footer on every page
    const pages = pdf.getPages();
    pages.forEach((current, index) => {
      drawText(current, `MonEspritSain - Page ${index + 1}/${pages.length}`, {
        x: PAGE_WIDTH / 2,
        top: PAGE_HEIGHT - 24,
        font,
        size: 9,
        color: COLORS.footer,
        align: 'center',
      });
    });

    const pdfBytes = await pdf.save();

    return new Response(pdfBytes, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename=rapport-evaluation-${new Date().toISOString().split('T')[0]}.pdf`,
      },
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}