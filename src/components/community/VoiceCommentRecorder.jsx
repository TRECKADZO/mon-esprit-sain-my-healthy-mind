import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Mic, Square, Play, Pause, Trash2, Send, Volume2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    recordVoice: "Enregistrer un message vocal",
    recording: "Enregistrement en cours...",
    stopRecording: "Arrêter",
    playback: "Écouter",
    pause: "Pause",
    delete: "Supprimer",
    send: "Envoyer",
    maxDuration: "Durée max: 2 minutes",
    recordingTime: "Temps:",
    errorMic: "Impossible d'accéder au microphone",
    errorPermission: "Autorisation microphone refusée",
    tooShort: "Enregistrement trop court (min 1 sec)",
    tooLong: "Durée maximale atteinte (2 min)"
  },
  en: {
    recordVoice: "Record a voice message",
    recording: "Recording...",
    stopRecording: "Stop",
    playback: "Play",
    pause: "Pause",
    delete: "Delete",
    send: "Send",
    maxDuration: "Max duration: 2 minutes",
    recordingTime: "Time:",
    errorMic: "Cannot access microphone",
    errorPermission: "Microphone permission denied",
    tooShort: "Recording too short (min 1 sec)",
    tooLong: "Maximum duration reached (2 min)"
  }
};

export default function VoiceCommentRecorder({ onSend, language = "fr", disabled = false }) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [error, setError] = useState(null);
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const audioPlayerRef = useRef(null);
  
  const t = translations[language];
  const MAX_DURATION = 120; // 2 minutes in seconds

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const startRecording = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= MAX_DURATION) {
            stopRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);

    } catch (err) {
      console.error("Error accessing microphone:", err);
      if (err.name === 'NotAllowedError') {
        setError(t.errorPermission);
      } else {
        setError(t.errorMic);
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      if (recordingTime < 1) {
        setError(t.tooShort);
        deleteRecording();
      }
    }
  };

  const togglePlayback = () => {
    if (!audioPlayerRef.current || !audioUrl) return;

    if (isPlaying) {
      audioPlayerRef.current.pause();
      setIsPlaying(false);
    } else {
      audioPlayerRef.current.play();
      setIsPlaying(true);
    }
  };

  const deleteRecording = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(null);
    setAudioBlob(null);
    setRecordingTime(0);
    setIsPlaying(false);
    setError(null);
  };

  const handleSend = () => {
    if (audioBlob && onSend) {
      onSend(audioBlob, recordingTime);
      deleteRecording();
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-3">
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
        >
          {error}
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        {!audioUrl && !isRecording ? (
          <motion.div
            key="start"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Button
              onClick={startRecording}
              disabled={disabled}
              className="w-full bg-gradient-to-r from-red-500 to-pink-500 hover:opacity-90 text-white"
            >
              <Mic className="w-5 h-5 mr-2" />
              {t.recordVoice}
            </Button>
            <p className="text-xs text-gray-500 text-center mt-2">{t.maxDuration}</p>
          </motion.div>
        ) : isRecording ? (
          <motion.div
            key="recording"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <Card className="border-2 border-red-500 bg-red-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      className="w-3 h-3 bg-red-500 rounded-full"
                    />
                    <div>
                      <p className="font-bold text-red-700">{t.recording}</p>
                      <p className="text-sm text-red-600">
                        {t.recordingTime} {formatTime(recordingTime)}
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={stopRecording}
                    variant="destructive"
                    size="sm"
                  >
                    <Square className="w-4 h-4 mr-2" />
                    {t.stopRecording}
                  </Button>
                </div>
                
                {/* Visual waveform simulation */}
                <div className="mt-3 flex items-center gap-1 h-8">
                  {[...Array(30)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="flex-1 bg-red-500 rounded-full"
                      animate={{
                        height: [
                          Math.random() * 20 + 10,
                          Math.random() * 30 + 10,
                          Math.random() * 20 + 10
                        ]
                      }}
                      transition={{
                        duration: 0.5,
                        repeat: Infinity,
                        delay: i * 0.05
                      }}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : audioUrl ? (
          <motion.div
            key="playback"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <Card className="border-2 border-green-500 bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="font-bold text-green-700">Message vocal</p>
                      <p className="text-sm text-green-600">{formatTime(recordingTime)}</p>
                    </div>
                  </div>
                  <Button
                    onClick={deleteRecording}
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                <audio
                  ref={audioPlayerRef}
                  src={audioUrl}
                  onEnded={() => setIsPlaying(false)}
                  className="hidden"
                />

                <div className="flex gap-2">
                  <Button
                    onClick={togglePlayback}
                    variant="outline"
                    className="flex-1"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-4 h-4 mr-2" />
                        {t.pause}
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-2" />
                        {t.playback}
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={handleSend}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90 text-white"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {t.send}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}