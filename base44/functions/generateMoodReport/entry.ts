import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import { PDFDocument, StandardFonts } from 'npm:pdf-lib@1.17.1';
import {
  PAGE_WIDTH,
  PAGE_HEIGHT,
  drawText,
  drawBox,
  drawRule,
  hexColor,
} from '../../shared/pdfLayout.ts';

const COLORS = {
  heading: hexColor('#1F2937'),
  body: hexColor('#4B5563'),
  muted: hexColor('#6B7280'),
  accent: hexColor('#6366F1'),
  box: hexColor('#F9FAFB'),
  barTrack: hexColor('#E5E7EB'),
  rule: hexColor('#D1D5DB'),
  footer: hexColor('#9CA3AF'),
};

const MOOD_LABELS = {
  fr: {
    joyful: 'Joyeux',
    happy: 'Heureux',
    calm: 'Calme',
    neutral: 'Neutre',
    anxious: 'Anxieux',
    sad: 'Triste',
    stressed: 'Stressé',
    angry: 'En colère',
  },
  en: {
    joyful: 'Joyful',
    happy: 'Happy',
    calm: 'Calm',
    neutral: 'Neutral',
    anxious: 'Anxious',
    sad: 'Sad',
    stressed: 'Stressed',
    angry: 'Angry',
  },
};

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { start_date, end_date, language = 'fr' } = await req.json().catch(() => ({}));
    const lang = language === 'en' ? 'en' : 'fr';
    const labels = MOOD_LABELS[lang];

    const moodEntries = await base44.entities.MoodEntry.list('-date', 100);

    let filteredEntries = moodEntries;
    if (start_date || end_date) {
      filteredEntries = moodEntries.filter((entry) => {
        const entryDate = new Date(entry.date);
        if (start_date && entryDate < new Date(start_date)) return false;
        if (end_date && entryDate > new Date(end_date)) return false;
        return true;
      });
    }

    if (filteredEntries.length === 0) {
      return Response.json({ error: 'No mood entries found' }, { status: 404 });
    }

    const moodCounts = {};
    let totalIntensity = 0;
    let totalSleep = 0;
    let sleepCount = 0;

    filteredEntries.forEach((entry) => {
      moodCounts[entry.primary_mood] = (moodCounts[entry.primary_mood] || 0) + 1;
      if (entry.overall_intensity) totalIntensity += entry.overall_intensity;
      if (entry.sleep_hours) {
        totalSleep += entry.sleep_hours;
        sleepCount += 1;
      }
    });

    const avgIntensity = (totalIntensity / filteredEntries.length).toFixed(1);
    const avgSleep = sleepCount > 0 ? (totalSleep / sleepCount).toFixed(1) : 'N/A';
    const dominantMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];

    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

    let page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    const newPage = () => {
      page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    };

    // Header
    drawText(page, lang === 'fr' ? "Journal d'Humeur" : 'Mood Journal', {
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

    const dateRange =
      start_date && end_date
        ? `${new Date(start_date).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US')} - ${new Date(end_date).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US')}`
        : lang === 'fr'
          ? 'Toutes les entrées'
          : 'All entries';
    drawText(page, dateRange, { x: PAGE_WIDTH / 2, top: 76, font, size: 12, color: COLORS.muted, align: 'center' });
    drawRule(page, { x: 20, top: 92, width: PAGE_WIDTH - 40, color: COLORS.rule });

    let top = 120;

    // Statistics
    drawText(page, lang === 'fr' ? 'Statistiques' : 'Statistics', {
      x: 20,
      top,
      font: bold,
      size: 16,
      color: COLORS.heading,
    });
    top += 22;

    const dominantLabel = dominantMood ? labels[dominantMood[0]] || dominantMood[0] : '-';
    const dominantCount = dominantMood ? dominantMood[1] : 0;

    const stats = [
      `${lang === 'fr' ? 'Entrées totales' : 'Total entries'}: ${filteredEntries.length}`,
      `${lang === 'fr' ? 'Humeur dominante' : 'Dominant mood'}: ${dominantLabel} (${dominantCount}x)`,
      `${lang === 'fr' ? 'Intensité moyenne' : 'Average intensity'}: ${avgIntensity}/10`,
      `${lang === 'fr' ? 'Sommeil moyen' : 'Average sleep'}: ${avgSleep}h`,
    ];
    for (const line of stats) {
      drawText(page, line, { x: 25, top, font, size: 11, color: COLORS.body });
      top += 18;
    }
    top += 16;

    // Mood distribution
    drawText(page, lang === 'fr' ? 'Distribution des humeurs' : 'Mood Distribution', {
      x: 20,
      top,
      font: bold,
      size: 14,
      color: COLORS.heading,
    });
    top += 22;

    Object.entries(moodCounts)
      .sort((a, b) => b[1] - a[1])
      .forEach(([mood, count]) => {
        if (top > 780) {
          newPage();
          top = 60;
        }
        const percentage = (count / filteredEntries.length) * 100;
        drawText(page, `${labels[mood] || mood}: ${count} (${percentage.toFixed(0)}%)`, {
          x: 25,
          top,
          font,
          size: 10,
          color: COLORS.body,
        });
        drawBox(page, { x: 100, top: top - 8, width: 80, height: 6, color: COLORS.barTrack });
        drawBox(page, { x: 100, top: top - 8, width: (percentage / 100) * 80, height: 6, color: COLORS.accent });
        top += 18;
      });

    top += 18;

    // Recent entries
    if (top > 620) {
      newPage();
      top = 60;
    }

    drawText(page, lang === 'fr' ? 'Entrées récentes' : 'Recent Entries', {
      x: 20,
      top,
      font: bold,
      size: 14,
      color: COLORS.heading,
    });
    top += 22;

    for (const entry of filteredEntries.slice(0, 10)) {
      if (top > 760) {
        newPage();
        top = 60;
      }

      const date = new Date(entry.date).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      });

      drawBox(page, { x: 20, top: top - 12, width: PAGE_WIDTH - 40, height: 34, color: COLORS.box });
      drawText(page, `${date} - ${labels[entry.primary_mood] || entry.primary_mood || '-'}`, {
        x: 25,
        top,
        font,
        size: 10,
        color: COLORS.heading,
      });
      drawText(page, `${lang === 'fr' ? 'Intensité' : 'Intensity'}: ${entry.overall_intensity || '-'}/10`, {
        x: 25,
        top: top + 14,
        font,
        size: 10,
        color: COLORS.muted,
      });
      if (entry.sleep_hours) {
        drawText(page, `${lang === 'fr' ? 'Sommeil' : 'Sleep'}: ${entry.sleep_hours}h`, {
          x: 300,
          top: top + 14,
          font,
          size: 10,
          color: COLORS.muted,
        });
      }

      top += 44;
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
        'Content-Disposition': `attachment; filename=journal-humeur-${new Date().toISOString().split('T')[0]}.pdf`,
      },
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}