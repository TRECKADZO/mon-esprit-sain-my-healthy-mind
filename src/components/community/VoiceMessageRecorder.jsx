import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, Square, Loader, Send, Trash2, Volume2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";

const translations = {
  fr: {
    recordVoice: "Enregistrer un message vocal",
    recording: "Enregistrement en cours...",
    stopRecording: "Arrêter",
    transcribing: "Transcription en cours...",
    transcriptionReady: "Transcription prête",
    editTranscription: "Modifier la transcription",
    send: "Envoyer",
    cancel: "Annuler",
    preview: "Aperçu",
    transcription: "Transcription",
    duration: "Durée",
    tip: "Astuce: Parlez clairement pour une meilleure transcription",
    clickToRecord: "Cliquez pour enregistrer",
    micAccess: "Accès au microphone requis"
  },
  en: {
    recordVoice: "Record voice message",
    recording: "Recording...",
    stopRecording: "Stop",
    transcribing: "Transcribing...",
    transcriptionReady: "Transcription ready",
    editTranscription: "Edit transcription",
    send: "Send",
    cancel: "Cancel",
    preview: "Preview",
    transcription: "Transcription",
    duration: "Duration",
    tip: "Tip: Speak clearly for better transcription",
    clickToRecord: "Click to record",
    micAccess: "Microphone access required"
  }
};

export default function VoiceMessageRecorder({ onSend, language = "fr", disabled = false }) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [transcription, setTranscription] = useState("");
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingIntervalRef = useRef(null);
  const streamRef = useRef(null);

  const t = translations[language];

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setShowPreview(true);

        // Auto-transcription
        await transcribeAudio(blob);

        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error("Error starting recording:", error);
      alert(t.micAccess);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    }
  };

  const transcribeAudio = async (blob) => {
    setIsTranscribing(true);
    
    try {
      const audioFile = new File([blob], `audio-${Date.now()}.webm`, { type: 'audio/webm' });
      const uploadResult = await base44.integrations.Core.UploadFile({ file: audioFile });
      
      const transcriptPrompt = language === "fr" 
        ? "Transcris précisément cet audio en français. Retourne uniquement le texte transcrit, sans introduction ni conclusion."
        : "Transcribe this audio accurately in English. Return only the transcribed text, without introduction or conclusion.";

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: transcriptPrompt,
        file_urls: [uploadResult.file_url]
      });

      setTranscription(result || "");
    } catch (error) {
      console.error("Error transcribing audio:", error);
      setTranscription(language === "fr" ? "[Erreur de transcription]" : "[Transcription error]");
    } finally {
      setIsTranscribing(false);
    }
  };

  const handleSend = async () => {
    if (!audioBlob || !transcription) return;
    
    const audioFile = new File([audioBlob], `voice-message-${Date.now()}.webm`, { type: 'audio/webm' });
    
    try {
      const uploadResult = await base44.integrations.Core.UploadFile({ file: audioFile });
      await onSend(transcription, uploadResult.file_url, recordingTime);
      
      // Reset
      handleCancel();
    } catch (error) {
      console.error("Error sending voice message:", error);
    }
  };

  const handleCancel = () => {
    setShowPreview(false);
    setAudioBlob(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(null);
    setTranscription("");
    setRecordingTime(0);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (showPreview) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
        >
          <Card className="border-none shadow-xl bg-gradient-to-br from-purple-50 to-pink-50">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl flex items-center justify-center">
                  <Volume2 className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900">{t.preview}</h3>
                  <Badge variant="outline" className="text-xs">
                    {t.duration}: {formatTime(recordingTime)}
                  </Badge>
                </div>
              </div>

              {audioUrl && (
                <audio controls src={audioUrl} className="w-full mb-4" />
              )}

              {isTranscribing ? (
                <div className="flex items-center justify-center gap-3 p-6 bg-white rounded-xl">
                  <Loader className="w-5 h-5 text-purple-500 animate-spin" />
                  <p className="text-gray-600">{t.transcribing}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-gray-700">
                      {t.transcription}
                    </label>
                    <Badge className="bg-green-100 text-green-800 text-xs">
                      {t.transcriptionReady}
                    </Badge>
                  </div>
                  <textarea
                    value={transcription}
                    onChange={(e) => setTranscription(e.target.value)}
                    className="w-full min-h-[120px] p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                    placeholder={t.editTranscription}
                  />
                  <p className="text-xs text-gray-500">{t.tip}</p>
                </div>
              )}

              <div className="flex gap-3 mt-4">
                <Button
                  variant="outline"
                  onClick={handleCancel}
                  className="flex-1"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  {t.cancel}
                </Button>
                <Button
                  onClick={handleSend}
                  disabled={!transcription || isTranscribing}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {t.send}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <Button
      onClick={isRecording ? stopRecording : startRecording}
      disabled={disabled}
      variant={isRecording ? "destructive" : "outline"}
      className={`w-full ${isRecording ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' : ''}`}
    >
      {isRecording ? (
        <>
          <Square className="w-5 h-5 mr-2" />
          {t.stopRecording} ({formatTime(recordingTime)})
        </>
      ) : (
        <>
          <Mic className="w-5 h-5 mr-2" />
          {t.recordVoice}
        </>
      )}
    </Button>
  );
}