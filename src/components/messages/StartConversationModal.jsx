import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Search, Send, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    title: "Nouvelle conversation",
    search: "Rechercher un spécialiste...",
    writeMessage: "Écrivez votre message...",
    send: "Envoyer",
    cancel: "Annuler",
    selectSpecialist: "Sélectionnez un spécialiste pour commencer",
    noSpecialists: "Aucun spécialiste trouvé",
    sending: "Envoi...",
    error: "Erreur lors de l'envoi"
  },
  en: {
    title: "New conversation",
    search: "Search for a specialist...",
    writeMessage: "Write your message...",
    send: "Send",
    cancel: "Cancel",
    selectSpecialist: "Select a specialist to start",
    noSpecialists: "No specialists found",
    sending: "Sending...",
    error: "Error sending message"
  }
};

export default function StartConversationModal({ open, onClose, language, user }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpecialist, setSelectedSpecialist] = useState(null);
  const [messageText, setMessageText] = useState("");
  const queryClient = useQueryClient();
  const t = translations[language];

  const { data: specialists } = useQuery({
    queryKey: ['therapists'],
    queryFn: () => base44.entities.Therapist.list(),
    initialData: [],
  });

  const { data: patientLinks } = useQuery({
    queryKey: ['patientLinks', user?.email],
    queryFn: () => base44.entities.PatientTherapistLink.filter({ patient_email: user?.email }),
    enabled: !!user?.email,
    initialData: [],
  });

  const createConversationMutation = useMutation({
    mutationFn: async ({ specialist, message }) => {
      try {
        // Check if conversation already exists
        const existingConvs = await base44.entities.Conversation.filter({
          patient_email: user.email,
          specialist_email: specialist.created_by
        });

        let conversation;
        if (existingConvs.length > 0) {
          conversation = existingConvs[0];
          
          // Update conversation
          await base44.entities.Conversation.update(conversation.id, {
            last_message: message.substring(0, 100),
            last_message_date: new Date().toISOString(),
            unread_count_specialist: (conversation.unread_count_specialist || 0) + 1
          });
        } else {
          // Create new conversation
          conversation = await base44.entities.Conversation.create({
            patient_email: user.email,
            patient_name: user.full_name,
            specialist_email: specialist.created_by,
            specialist_name: specialist.full_name,
            last_message: message.substring(0, 100),
            last_message_date: new Date().toISOString(),
            unread_count_specialist: 1,
            unread_count_patient: 0,
            status: 'active'
          });
        }

        // Create message - the RLS requires created_by to match user.email
        const newMessage = await base44.entities.Message.create({
          conversation_id: conversation.id,
          sender_email: user.email,
          sender_name: user.full_name,
          sender_type: 'patient',
          recipient_email: specialist.created_by,
          recipient_name: specialist.full_name,
          recipient_type: 'specialist',
          content: message
        });

        return { conversation, message: newMessage };
      } catch (error) {
        console.error("Error creating conversation:", error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      onClose();
      setSelectedSpecialist(null);
      setMessageText("");
      setSearchQuery("");
    },
    onError: (error) => {
      console.error("Mutation error:", error);
      alert(t.error);
    }
  });

  const handleSend = async () => {
    if (!selectedSpecialist || !messageText.trim() || !user?.email) {
      console.log("Missing data:", { selectedSpecialist, messageText, userEmail: user?.email });
      return;
    }
    
    createConversationMutation.mutate({
      specialist: selectedSpecialist,
      message: messageText.trim()
    });
  };

  // Filter specialists - show linked ones first, then others
  const linkedSpecialistEmails = patientLinks.map(link => link.therapist_email);
  const filteredSpecialists = specialists
    .filter(spec => 
      spec.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      spec.profession_type?.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      const aLinked = linkedSpecialistEmails.includes(a.created_by);
      const bLinked = linkedSpecialistEmails.includes(b.created_by);
      if (aLinked && !bLinked) return -1;
      if (!aLinked && bLinked) return 1;
      return 0;
    });

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{t.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Search specialists */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder={t.search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Specialist list */}
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {filteredSpecialists.length === 0 ? (
              <p className="text-center text-gray-400 py-8">{t.noSpecialists}</p>
            ) : (
              filteredSpecialists.map((specialist, index) => {
                const isLinked = linkedSpecialistEmails.includes(specialist.created_by);
                const isSelected = selectedSpecialist?.id === specialist.id;

                return (
                  <motion.div
                    key={specialist.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => setSelectedSpecialist(specialist)}
                    className={`p-4 rounded-xl cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-gradient-to-r from-purple-100 to-pink-100 border-2 border-purple-500'
                        : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center shadow-lg">
                        <span className="text-white font-bold text-lg">
                          {specialist.full_name?.[0]?.toUpperCase() || 'D'}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-gray-900">{specialist.full_name}</p>
                          {isLinked && (
                            <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
                              Mon thérapeute
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">{specialist.profession_type}</p>
                        {specialist.specialties && specialist.specialties.length > 0 && (
                          <p className="text-xs text-gray-500 mt-1">
                            {specialist.specialties.slice(0, 2).join(', ')}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>

          {/* Message input */}
          {selectedSpecialist ? (
            <div className="space-y-3">
              <Textarea
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder={t.writeMessage}
                className="h-32"
                disabled={createConversationMutation.isPending}
              />
              <div className="flex gap-3">
                <Button
                  onClick={onClose}
                  variant="outline"
                  className="flex-1"
                  disabled={createConversationMutation.isPending}
                >
                  {t.cancel}
                </Button>
                <Button
                  onClick={handleSend}
                  disabled={!messageText.trim() || createConversationMutation.isPending}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white"
                >
                  {createConversationMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t.sending}
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      {t.send}
                    </>
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-center text-gray-400 py-4">{t.selectSpecialist}</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}