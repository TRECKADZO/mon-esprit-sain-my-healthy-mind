// Un identifiant de salle vidéo est dérivé d'un rendez-vous ou d'une conversation :
// "consultation-<appointmentId>" ou "conversation-<conversationId>".
// Seules les deux parties de cet enregistrement peuvent rejoindre la salle.

async function findRecord(entity, recordId) {
  try {
    const records = await entity.filter({ id: recordId });
    return (records && records[0]) || null;
  } catch (err) {
    // Identifiant de salle invalide : la salle n'existe pas.
    return null;
  }
}

export async function canAccessRoom(base44, user, roomId) {
  if (!roomId || typeof roomId !== "string") return false;

  const separator = roomId.indexOf("-");
  if (separator === -1) return false;

  const kind = roomId.slice(0, separator);
  const recordId = roomId.slice(separator + 1);
  if (!recordId) return false;

  if (kind === "consultation") {
    const appointment = await findRecord(base44.asServiceRole.entities.Appointment, recordId);
    return !!appointment && (
      appointment.patient_email === user.email ||
      appointment.specialist_email === user.email
    );
  }

  if (kind === "conversation") {
    const conversation = await findRecord(base44.asServiceRole.entities.Conversation, recordId);
    return !!conversation && (
      conversation.patient_email === user.email ||
      conversation.specialist_email === user.email
    );
  }

  return false;
}