import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Mic, Square, Loader, Send, Trash2, Volume2, Edit } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";

const translations = {
  fr: {
    recordVoicePost: "Enregistrer un post vocal",
    recording: "Enregistrement en cours...",
    stopRecording: "Arrêter",
    transcribing: "Transcription en cours...",
    generatingTitle: "Génération du titre...",
    ready: "Prêt à publier",
    editTranscription: "Modifier la transcription",
    editTitle: "Modifier le titre",
    title: "Titre",
    content: "Contenu",
    publish: "Publier",
    cancel: "Annuler",
    preview: "Aperçu",
    duration: "Durée",
    tip: "💡 Astuce: Parlez clairement. L'IA va transcrire et générer un titre automatiquement",
    clickToRecord: "Cliquez pour enregistrer votre post vocal",
    micAccess: "Accès au microphone requis"
  },
  en: {
    recordVoicePost: "Record voice post",
    recording: "Recording...",
    stopRecording: "Stop",
    transcribing: "Transcribing...",
    generatingTitle: "Generating title...",
    ready: "Ready to publish",
    editTranscription: "Edit transcription",
    editTitle: "Edit title",
    title: "Title",
    content: "Content",
    publish: "Publish",
    cancel: "Cancel",
    preview: "Preview",
    duration: "Duration",
    tip: "💡 Tip: Speak clearly. AI will transcribe and generate a title automatically",
    clickToRecord: "Click to record your voice post",
    micAccess: "Microphone access required"
  }
};

export default function VoicePostRecorder({ onSubmit, language = "fr", disabled = false, category = "general" }) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [uploadedAudioUrl, setUploadedAudioUrl] = useState(null);
  const [transcription, setTranscription] = useState("");
  const [generatedTitle, setGeneratedTitle] = useState("");
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isGeneratingTitle, setIsGeneratingTitle] = useState(false);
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

        // Auto-process: upload + transcribe + generate title
        await processAudio(blob);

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

  const processAudio = async (blob) => {
    try {
      // 1. Upload audio
      const audioFile = new File([blob], `voice-post-${Date.now()}.webm`, { type: 'audio/webm' });
      const uploadResult = await base44.integrations.Core.UploadFile({ file: audioFile });
      setUploadedAudioUrl(uploadResult.file_url);
      
      // 2. Transcribe
      setIsTranscribing(true);
      const transcriptPrompt = language === "fr" 
        ? "Transcris précisément cet audio en français. Retourne uniquement le texte transcrit, sans introduction ni conclusion. Ajoute la ponctuation et les paragraphes appropriés."
        : "Transcribe this audio accurately in English. Return only the transcribed text, without introduction or conclusion. Add appropriate punctuation and paragraphs.";

      const transcriptResult = await base44.integrations.Core.InvokeLLM({
        prompt: transcriptPrompt,
        file_urls: [uploadResult.file_url]
      });

      setTranscription(transcriptResult || "");
      setIsTranscribing(false);

      // 3. Generate title from transcription
      if (transcriptResult) {
        setIsGeneratingTitle(true);
        const titlePrompt = language === "fr"
          ? `Génère un titre court et accrocheur (max 80 caractères) pour ce post de forum basé sur le contenu suivant:\n\n${transcriptResult}\n\nRetourne uniquement le titre, sans guillemets ni introduction.`
          : `Generate a short and catchy title (max 80 characters) for this forum post based on the following content:\n\n${transcriptResult}\n\nReturn only the title, without quotes or introduction.`;

        const titleResult = await base44.integrations.Core.InvokeLLM({
          prompt: titlePrompt
        });

        setGeneratedTitle(titleResult?.replace(/['"]/g, '') || "");
        setIsGeneratingTitle(false);
      }
    } catch (error) {
      console.error("Error processing audio:", error);
      setTranscription(language === "fr" ? "[Erreur de transcription]" : "[Transcription error]");
      setIsTranscribing(false);
      setIsGeneratingTitle(false);
    }
  };

  const handlePublish = () => {
    if (!generatedTitle.trim() || !transcription.trim() || !uploadedAudioUrl) return;
    
    onSubmit({
      title: generatedTitle,
      content: transcription,
      audio_url: uploadedAudioUrl,
      audio_duration: recordingTime,
      has_audio: true,
      audio_transcription: transcription
    });
    
    // Reset
    handleCancel();
  };

  const handleCancel = () => {
    setShowPreview(false);
    setAudioBlob(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(null);
    setUploadedAudioUrl(null);
    setTranscription("");
    setGeneratedTitle("");
    setRecordingTime(0);
    setIsTranscribing(false);
    setIsGeneratingTitle(false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const isProcessing = isTranscribing || isGeneratingTitle;

  if (showPreview) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <Card className="border-none shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
              <CardTitle className="flex items-center gap-3">
                <Volume2 className="w-6 h-6" />
                {t.preview}
              </CardTitle>
              <Badge className="bg-white/20 text-white w-fit">
                {t.duration}: {formatTime(recordingTime)}
              </Badge>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Audio Player */}
              {audioUrl && (
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl">
                  <audio controls src={audioUrl} className="w-full" />
                </div>
              )}

              {/* Processing Status */}
              {isProcessing && (
                <div className="flex flex-col items-center gap-3 p-6 bg-blue-50 rounded-xl">
                  <Loader className="w-8 h-8 text-blue-500 animate-spin" />
                  <p className="text-blue-600 font-medium">
                    {isTranscribing && t.transcribing}
                    {isGeneratingTitle && t.generatingTitle}
                  </p>
                  <p className="text-xs text-gray-500">
                    {t.tip}
                  </p>
                </div>
              )}

              {/* Title */}
              {!isProcessing && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-gray-700">
                      {t.title}
                    </label>
                    <Badge className="bg-green-100 text-green-800 text-xs">
                      <Edit className="w-3 h-3 mr-1" />
                      {t.editTitle}
                    </Badge>
                  </div>
                  <Input
                    value={generatedTitle}
                    onChange={(e) => setGeneratedTitle(e.target.value)}
                    placeholder="Titre généré automatiquement..."
                    className="text-lg font-semibold"
                  />
                </div>
              )}

              {/* Transcription */}
              {!isProcessing && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-gray-700">
                      {t.content}
                    </label>
                    <Badge className="bg-green-100 text-green-800 text-xs">
                      <Edit className="w-3 h-3 mr-1" />
                      {t.editTranscription}
                    </Badge>
                  </div>
                  <Textarea
                    value={transcription}
                    onChange={(e) => setTranscription(e.target.value)}
                    className="min-h-[200px] text-base leading-relaxed"
                    placeholder="Transcription automatique..."
                  />
                </div>
              )}

              {/* Actions */}
              {!isProcessing && (
                <div className="flex gap-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={handleCancel}
                    className="flex-1"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    {t.cancel}
                  </Button>
                  <Button
                    onClick={handlePublish}
                    disabled={!transcription || !generatedTitle}
                    className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {t.publish}
                  </Button>
                </div>
              )}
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
          {t.recordVoicePost}
        </>
      )}
    </Button>
  );
}