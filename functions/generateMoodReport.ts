import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';
import { jsPDF } from 'npm:jspdf@2.5.1';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { start_date, end_date, language = 'fr' } = await req.json();
    
    // Fetch mood entries
    const moodEntries = await base44.entities.MoodEntry.list('-date', 100);
    
    // Filter by date range if provided
    let filteredEntries = moodEntries;
    if (start_date || end_date) {
      filteredEntries = moodEntries.filter(entry => {
        const entryDate = new Date(entry.date);
        if (start_date && entryDate < new Date(start_date)) return false;
        if (end_date && entryDate > new Date(end_date)) return false;
        return true;
      });
    }
    
    if (filteredEntries.length === 0) {
      return Response.json({ error: 'No mood entries found' }, { status: 404 });
    }
    
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    const moodEmojis = {
      joyful: '😄',
      happy: '😊',
      calm: '😌',
      neutral: '😐',
      anxious: '😰',
      sad: '😢',
      stressed: '😫',
      angry: '😠'
    };
    
    const moodLabels = {
      fr: {
        joyful: 'Joyeux',
        happy: 'Heureux',
        calm: 'Calme',
        neutral: 'Neutre',
        anxious: 'Anxieux',
        sad: 'Triste',
        stressed: 'Stressé',
        angry: 'En colère'
      },
      en: {
        joyful: 'Joyful',
        happy: 'Happy',
        calm: 'Calm',
        neutral: 'Neutral',
        anxious: 'Anxious',
        sad: 'Sad',
        stressed: 'Stressed',
        angry: 'Angry'
      }
    };
    
    // Header
    doc.setFontSize(24);
    doc.setTextColor(75, 85, 99);
    doc.text(language === 'fr' ? 'Journal d\'Humeur' : 'Mood Journal', pageWidth / 2, 25, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setTextColor(107, 114, 128);
    doc.text(`${user.full_name || user.email}`, pageWidth / 2, 35, { align: 'center' });
    
    const dateRange = start_date && end_date 
      ? `${new Date(start_date).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US')} - ${new Date(end_date).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US')}`
      : language === 'fr' ? 'Toutes les entrées' : 'All entries';
    doc.text(dateRange, pageWidth / 2, 42, { align: 'center' });
    
    doc.setDrawColor(209, 213, 219);
    doc.line(20, 50, pageWidth - 20, 50);
    
    let yPos = 60;
    
    // Statistics
    doc.setFontSize(16);
    doc.setTextColor(31, 41, 55);
    doc.text(language === 'fr' ? 'Statistiques' : 'Statistics', 20, yPos);
    yPos += 12;
    
    // Count moods
    const moodCounts = {};
    let totalIntensity = 0;
    let totalSleep = 0;
    let sleepCount = 0;
    
    filteredEntries.forEach(entry => {
      moodCounts[entry.primary_mood] = (moodCounts[entry.primary_mood] || 0) + 1;
      if (entry.overall_intensity) totalIntensity += entry.overall_intensity;
      if (entry.sleep_hours) {
        totalSleep += entry.sleep_hours;
        sleepCount++;
      }
    });
    
    const avgIntensity = (totalIntensity / filteredEntries.length).toFixed(1);
    const avgSleep = sleepCount > 0 ? (totalSleep / sleepCount).toFixed(1) : 'N/A';
    const dominantMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];
    
    doc.setFontSize(11);
    doc.setTextColor(75, 85, 99);
    doc.text(`${language === 'fr' ? 'Entrées totales' : 'Total entries'}: ${filteredEntries.length}`, 25, yPos);
    yPos += 7;
    doc.text(`${language === 'fr' ? 'Humeur dominante' : 'Dominant mood'}: ${moodLabels[language][dominantMood[0]]} (${dominantMood[1]}x)`, 25, yPos);
    yPos += 7;
    doc.text(`${language === 'fr' ? 'Intensité moyenne' : 'Average intensity'}: ${avgIntensity}/10`, 25, yPos);
    yPos += 7;
    doc.text(`${language === 'fr' ? 'Sommeil moyen' : 'Average sleep'}: ${avgSleep}h`, 25, yPos);
    yPos += 20;
    
    // Mood distribution
    doc.setFontSize(14);
    doc.setTextColor(31, 41, 55);
    doc.text(language === 'fr' ? 'Distribution des humeurs' : 'Mood Distribution', 20, yPos);
    yPos += 10;
    
    Object.entries(moodCounts).sort((a, b) => b[1] - a[1]).forEach(([mood, count]) => {
      const percentage = ((count / filteredEntries.length) * 100).toFixed(0);
      doc.setFontSize(10);
      doc.setTextColor(75, 85, 99);
      doc.text(`${moodLabels[language][mood]}: ${count} (${percentage}%)`, 25, yPos);
      
      // Progress bar
      doc.setFillColor(229, 231, 235);
      doc.roundedRect(100, yPos - 4, 80, 6, 2, 2, 'F');
      doc.setFillColor(99, 102, 241);
      doc.roundedRect(100, yPos - 4, (percentage / 100) * 80, 6, 2, 2, 'F');
      
      yPos += 10;
    });
    
    yPos += 10;
    
    // Recent entries
    if (yPos > 200) {
      doc.addPage();
      yPos = 20;
    }
    
    doc.setFontSize(14);
    doc.setTextColor(31, 41, 55);
    doc.text(language === 'fr' ? 'Entrées récentes' : 'Recent Entries', 20, yPos);
    yPos += 10;
    
    for (const entry of filteredEntries.slice(0, 10)) {
      if (yPos > 260) {
        doc.addPage();
        yPos = 20;
      }
      
      const date = new Date(entry.date).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', {
        weekday: 'short',
        day: 'numeric',
        month: 'short'
      });
      
      doc.setFillColor(249, 250, 251);
      doc.roundedRect(20, yPos - 4, pageWidth - 40, 20, 2, 2, 'F');
      
      doc.setFontSize(10);
      doc.setTextColor(31, 41, 55);
      doc.text(`${date} - ${moodLabels[language][entry.primary_mood]}`, 25, yPos + 3);
      
      doc.setTextColor(107, 114, 128);
      doc.text(`${language === 'fr' ? 'Intensité' : 'Intensity'}: ${entry.overall_intensity || '-'}/10`, 25, yPos + 11);
      
      if (entry.sleep_hours) {
        doc.text(`${language === 'fr' ? 'Sommeil' : 'Sleep'}: ${entry.sleep_hours}h`, 100, yPos + 11);
      }
      
      yPos += 25;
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
        'Content-Disposition': `attachment; filename=journal-humeur-${new Date().toISOString().split('T')[0]}.pdf`
      }
    });
    
  } catch (error) {
    console.error('PDF generation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});