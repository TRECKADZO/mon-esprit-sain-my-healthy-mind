// Un identifiant de salle vidéo est dérivé d'un rendez-vous ou d'une conversation :
// "consultation-<appointmentId>" ou "conversation-<conversationId>".
// Seules les deux parties de cet enregistrement peuvent rejoindre la salle.
export async function canAccessRoom(base44, user, roomId) {
  if (!roomId || typeof roomId !== "string") return false;

  const separator = roomId.indexOf("-");
  if (separator === -1) return false;

  const kind = roomId.slice(0, separator);
  const recordId = roomId.slice(separator + 1);
  if (!recordId) return false;

  if (kind === "consultation") {
    const appointments = await base44.asServiceRole.entities.Appointment.filter({ id: recordId });
    const appointment = appointments && appointments[0];
    return !!appointment && (
      appointment.patient_email === user.email ||
      appointment.specialist_email === user.email
    );
  }

  if (kind === "conversation") {
    const conversations = await base44.asServiceRole.entities.Conversation.filter({ id: recordId });
    const conversation = conversations && conversations[0];
    return !!conversation && (
      conversation.patient_email === user.email ||
      conversation.specialist_email === user.email
    );
  }

  return false;
}