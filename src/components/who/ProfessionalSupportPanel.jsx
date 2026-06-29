import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { base44 } from "@/api/base44Client";
import { MessageCircle, Send, Clock, CheckCircle, AlertTriangle, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const NOTE_TYPE_CONFIG = {
  fr: {
    check_in: { label: "Bilan", color: "bg-blue-100 text-blue-700" },
    encouragement: { label: "Encouragement", color: "bg-green-100 text-green-700" },
    concern: { label: "Préoccupation", color: "bg-orange-100 text-orange-700" },
    escalation: { label: "Escalade", color: "bg-red-100 text-red-700" },
    session_review: { label: "Revue de session", color: "bg-purple-100 text-purple-700" }
  },
  en: {
    check_in: { label: "Check-in", color: "bg-blue-100 text-blue-700" },
    encouragement: { label: "Encouragement", color: "bg-green-100 text-green-700" },
    concern: { label: "Concern", color: "bg-orange-100 text-orange-700" },
    escalation: { label: "Escalation", color: "bg-red-100 text-red-700" },
    session_review: { label: "Session Review", color: "bg-purple-100 text-purple-700" }
  }
};

// Patient view: see notes from their professional
export function PatientSupportView({ enrollmentId, language = "fr" }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const all = await base44.entities.ProfessionalSupportNote.list("-sent_at");
        setNotes(all.filter(n => n.enrollment_id === enrollmentId && n.is_visible_to_patient));

        // Mark as read
        const unread = all.filter(n => n.enrollment_id === enrollmentId && !n.read_at && n.is_visible_to_patient);
        for (const note of unread) {
          await base44.entities.ProfessionalSupportNote.update(note.id, { read_at: new Date().toISOString() });
        }
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    };
    if (enrollmentId) load();
  }, [enrollmentId]);

  if (loading) return <div className="flex justify-center p-4"><div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" /></div>;

  if (notes.length === 0) {
    return (
      <Card className="border-dashed border-2 border-gray-200">
        <CardContent className="p-6 text-center text-gray-400">
          <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">{language === "fr" ? "Aucun message de votre professionnel pour l'instant." : "No messages from your professional yet."}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <User className="w-4 h-4 text-purple-500" />
        <p className="text-sm font-semibold text-gray-700">
          {language === "fr" ? "Messages de votre professionnel" : "Messages from your professional"}
        </p>
      </div>
      {notes.map(note => {
        const typeConf = NOTE_TYPE_CONFIG[language][note.note_type] || NOTE_TYPE_CONFIG[language].check_in;
        return (
          <motion.div key={note.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Card className={`border-l-4 ${note.note_type === "concern" || note.note_type === "escalation" ? "border-l-orange-400" : "border-l-purple-400"}`}>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge className={`text-xs ${typeConf.color}`}>{typeConf.label}</Badge>
                    <span className="text-xs font-medium text-gray-600">{note.professional_name}</span>
                  </div>
                  <span className="text-xs text-gray-400">{new Date(note.sent_at).toLocaleDateString(language === "fr" ? "fr-FR" : "en-CA")}</span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">{note.content}</p>
                {!note.read_at && <Badge className="bg-purple-100 text-purple-700 text-xs">Nouveau</Badge>}
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}

// Professional view: send notes to a patient
export function ProfessionalNoteComposer({ enrollmentId, patientEmail, sessionNumber, language = "fr" }) {
  const [noteType, setNoteType] = useState("check_in");
  const [content, setContent] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(console.error);
  }, []);

  const handleSend = async () => {
    if (!content.trim() || !user) return;
    setIsSending(true);
    try {
      await base44.entities.ProfessionalSupportNote.create({
        enrollment_id: enrollmentId,
        patient_email: patientEmail,
        professional_email: user.email,
        professional_name: user.full_name,
        note_type: noteType,
        content: content.trim(),
        session_number: sessionNumber,
        is_visible_to_patient: true,
        action_required: noteType === "concern" || noteType === "escalation",
        sent_at: new Date().toISOString()
      });
      setContent("");
      setSent(true);
      setTimeout(() => setSent(false), 3000);
    } catch (e) {
      console.error(e);
    }
    setIsSending(false);
  };

  const types = NOTE_TYPE_CONFIG[language];

  return (
    <Card className="border-none shadow-sm bg-purple-50">
      <CardContent className="p-4 space-y-3">
        <p className="text-sm font-semibold text-gray-700">
          {language === "fr" ? "Envoyer un message de soutien" : "Send a support message"}
        </p>
        <div className="flex flex-wrap gap-2">
          {Object.entries(types).map(([key, conf]) => (
            <button
              key={key}
              onClick={() => setNoteType(key)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                noteType === key ? conf.color + " border-current" : "bg-white text-gray-500 border-gray-200"
              }`}
            >
              {conf.label}
            </button>
          ))}
        </div>
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder={language === "fr" ? "Votre message..." : "Your message..."}
          rows={3}
          className="w-full p-3 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-400 bg-white"
        />
        <Button
          onClick={handleSend}
          disabled={!content.trim() || isSending}
          size="sm"
          className="w-full bg-gradient-to-r from-violet-500 to-purple-600 text-white"
        >
          {sent ? <><CheckCircle className="w-4 h-4 mr-2" /> {language === "fr" ? "Envoyé !" : "Sent!"}</> : <><Send className="w-4 h-4 mr-2" /> {language === "fr" ? "Envoyer" : "Send"}</>}
        </Button>
      </CardContent>
    </Card>
  );
}