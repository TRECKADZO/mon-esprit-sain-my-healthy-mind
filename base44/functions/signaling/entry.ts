import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

// In-memory storage for signaling (in production, use Redis or similar)
const rooms = new Map();

// A room id is derived from an appointment or a conversation:
// "consultation-<appointmentId>" or "conversation-<conversationId>".
// Only the two parties of that record may join it.
async function canAccessRoom(base44, user, roomId) {
  const separator = roomId.indexOf('-');
  if (separator === -1) return false;

  const kind = roomId.slice(0, separator);
  const recordId = roomId.slice(separator + 1);
  if (!recordId) return false;

  if (kind === 'consultation') {
    const appointments = await base44.asServiceRole.entities.Appointment.filter({ id: recordId });
    const appointment = appointments && appointments[0];
    return !!appointment && (
      appointment.patient_email === user.email ||
      appointment.specialist_email === user.email
    );
  }

  if (kind === 'conversation') {
    const conversations = await base44.asServiceRole.entities.Conversation.filter({ id: recordId });
    const conversation = conversations && conversations[0];
    return !!conversation && (
      conversation.patient_email === user.email ||
      conversation.specialist_email === user.email
    );
  }

  return false;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action, roomId, data, userName, userRole } = await req.json();

    if (!roomId) {
      return Response.json({ error: 'Room ID required' }, { status: 400 });
    }

    // Authorization: the caller must be a party to the appointment or conversation
    const roomAuthorized = await canAccessRoom(base44, user, roomId);
    if (!roomAuthorized) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Initialize room if it doesn't exist
    if (!rooms.has(roomId)) {
      rooms.set(roomId, {
        participants: new Map(),
        offers: [],
        answers: [],
        iceCandidates: [],
        createdAt: Date.now()
      });
    }

    const room = rooms.get(roomId);

    switch (action) {
      case 'join': {
        // Add participant to room
        room.participants.set(user.email, {
          email: user.email,
          name: userName || user.full_name || 'Participant',
          role: userRole || 'patient',
          joinedAt: Date.now()
        });

        // Return current room state
        return Response.json({
          success: true,
          participants: Array.from(room.participants.values()),
          pendingOffer: room.offers.find(o => o.targetEmail === user.email),
          pendingAnswer: room.answers.find(a => a.targetEmail === user.email),
          pendingCandidates: room.iceCandidates.filter(c => c.targetEmail === user.email)
        });
      }

      case 'leave': {
        room.participants.delete(user.email);
        
        // Clean up room if empty
        if (room.participants.size === 0) {
          rooms.delete(roomId);
        }

        return Response.json({ success: true });
      }

      case 'offer': {
        // Store offer for the other participant
        const otherParticipants = Array.from(room.participants.keys())
          .filter(email => email !== user.email);

        if (otherParticipants.length > 0) {
          room.offers = room.offers.filter(o => o.fromEmail !== user.email);
          room.offers.push({
            fromEmail: user.email,
            targetEmail: otherParticipants[0],
            sdp: data,
            createdAt: Date.now()
          });
        }

        return Response.json({ success: true });
      }

      case 'answer': {
        // Store answer for the offerer
        room.answers = room.answers.filter(a => a.fromEmail !== user.email);
        room.answers.push({
          fromEmail: user.email,
          targetEmail: data.targetEmail,
          sdp: data.sdp,
          createdAt: Date.now()
        });

        return Response.json({ success: true });
      }

      case 'ice-candidate': {
        // Store ICE candidate
        const otherParticipants = Array.from(room.participants.keys())
          .filter(email => email !== user.email);

        if (otherParticipants.length > 0) {
          room.iceCandidates.push({
            fromEmail: user.email,
            targetEmail: otherParticipants[0],
            candidate: data,
            createdAt: Date.now()
          });
        }

        return Response.json({ success: true });
      }

      case 'poll': {
        // Get pending signals for this user
        const pendingOffer = room.offers.find(o => o.targetEmail === user.email);
        const pendingAnswer = room.answers.find(a => a.targetEmail === user.email);
        const pendingCandidates = room.iceCandidates.filter(c => c.targetEmail === user.email);

        // Clear consumed candidates
        room.iceCandidates = room.iceCandidates.filter(c => c.targetEmail !== user.email);

        // Clear consumed offer/answer
        if (pendingOffer) {
          room.offers = room.offers.filter(o => o.targetEmail !== user.email);
        }
        if (pendingAnswer) {
          room.answers = room.answers.filter(a => a.targetEmail !== user.email);
        }

        return Response.json({
          success: true,
          participants: Array.from(room.participants.values()),
          pendingOffer,
          pendingAnswer,
          pendingCandidates
        });
      }

      default:
        return Response.json({ error: 'Unknown action' }, { status: 400 });
    }
  } catch (error) {
    console.error('Signaling error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});