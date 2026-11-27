import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/**
 * Enregistre la fin d'une séance d'un programme OMS et met à jour la progression
 * (séance suivante débloquée, pourcentage, série de jours).
 */
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const programKey = body.program_key;
    const sessionNumber = Number(body.session_number);
    if (!programKey || !Number.isFinite(sessionNumber) || sessionNumber < 1) {
      return Response.json({ error: 'program_key and session_number are required' }, { status: 400 });
    }

    const enrollments = await base44.entities.UserProgramEnrollment.filter({
      user_email: user.email,
      program_key: programKey
    });
    const enrollment = enrollments?.[0];
    if (!enrollment) return Response.json({ error: 'Enrollment not found' }, { status: 404 });

    const totalSessions = enrollment.total_sessions || 5;
    const currentSession = enrollment.current_session || 1;
    if (sessionNumber > currentSession) {
      return Response.json({ error: 'Session locked' }, { status: 403 });
    }

    const toMood = (value, fallback) => {
      const n = Number(value);
      return Number.isFinite(n) && n >= 1 && n <= 10 ? n : fallback;
    };

    const logs = await base44.entities.ProgramSessionLog.filter({
      user_email: user.email,
      program_key: programKey
    });
    const existing = logs.find((l) => l.session_number === sessionNumber);

    const payload = {
      user_email: user.email,
      enrollment_id: enrollment.id,
      program_key: programKey,
      session_number: sessionNumber,
      session_title: body.session_title || existing?.session_title || '',
      completed_at: new Date().toISOString(),
      duration_minutes: Number(body.duration_minutes) || 0,
      exercises_completed: Array.isArray(body.exercises_completed) ? body.exercises_completed : [],
      reflection_text: body.reflection_text || '',
      status: 'completed'
    };
    const moodBefore = toMood(body.mood_before, existing?.mood_before);
    const moodAfter = toMood(body.mood_after, existing?.mood_after);
    if (moodBefore) payload.mood_before = moodBefore;
    if (moodAfter) payload.mood_after = moodAfter;

    // Réponses écrites des exercices (bilan personnalisé des parcours)
    const answers = body.exercise_answers;
    if (answers && typeof answers === 'object' && !Array.isArray(answers)) {
      payload.exercise_answers = answers;
    } else if (existing?.exercise_answers) {
      payload.exercise_answers = existing.exercise_answers;
    }

    const log = existing
      ? await base44.entities.ProgramSessionLog.update(existing.id, payload)
      : await base44.entities.ProgramSessionLog.create(payload);

    const completedNumbers = new Set(
      logs.filter((l) => l.status === 'completed').map((l) => l.session_number)
    );
    completedNumbers.add(sessionNumber);
    const completedCount = completedNumbers.size;

    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    let streak = enrollment.streak_days || 0;
    if (enrollment.last_session_date === today) {
      streak = Math.max(streak, 1);
    } else {
      streak = enrollment.last_session_date === yesterday ? streak + 1 : 1;
    }

    const nextSession = Math.min(Math.max(currentSession, sessionNumber + 1), totalSessions);
    const updatedEnrollment = await base44.entities.UserProgramEnrollment.update(enrollment.id, {
      user_email: user.email,
      current_session: nextSession,
      last_session_date: today,
      completion_percentage: Math.round((completedCount / totalSessions) * 100),
      streak_days: streak,
      status: completedCount >= totalSessions ? 'completed' : 'active',
      completed_date: completedCount >= totalSessions ? (enrollment.completed_date || today) : null
    });

    return Response.json({
      log,
      enrollment: updatedEnrollment,
      completed_sessions: [...completedNumbers].sort((a, b) => a - b)
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}