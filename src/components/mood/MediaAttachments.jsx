import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Image as ImageIcon, Mic, Camera, X, Play, Pause, 
  Upload, Loader, Check
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";

const translations = {
  fr: {
    addMedia: "Ajouter des médias",
    addImage: "Ajouter une image",
    recordVoice: "Note vocale",
    recording: "Enregistrement...",
    stopRecording: "Arrêter",
    uploading: "Upload...",
    images: "Images",
    voiceNotes: "Notes vocales",
    remove: "Supprimer",
    maxImages: "Maximum 5 images",
    maxSize: "Taille max: 10MB"
  },
  en: {
    addMedia: "Add media",
    addImage: "Add image",
    recordVoice: "Voice note",
    recording: "Recording...",
    stopRecording: "Stop",
    uploading: "Uploading...",
    images: "Images",
    voiceNotes: "Voice notes",
    remove: "Remove",
    maxImages: "Maximum 5 images",
    maxSize: "Max size: 10MB"
  }
};

export default function MediaAttachments({ 
  images = [], 
  voiceNotes = [], 
  onImagesChange, 
  onVoiceNotesChange,
  language = "fr" 
}) {
  const [uploading, setUploading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [playingVoice, setPlayingVoice] = useState(null);
  
  const fileInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingIntervalRef = useRef(null);
  const audioRef = useRef(null);

  const t = translations[language];

  // Private files are served through short-lived signed URLs
  const [resolvedUrls, setResolvedUrls] = useState({});

  useEffect(() => {
    const pending = [...images, ...voiceNotes.map((note) => note.url)].filter(
      (uri) => uri && !uri.startsWith('http') && !resolvedUrls[uri]
    );

    if (pending.length === 0) return;

    let cancelled = false;
    Promise.all(
      pending.map(async (uri) => {
        try {
          const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({
            file_uri: uri,
            expires_in: 3600
          });
          return [uri, signed_url];
        } catch (_) {
          return [uri, uri];
        }
      })
    ).then((entries) => {
      if (!cancelled) {
        setResolvedUrls((prev) => ({ ...prev, ...Object.fromEntries(entries) }));
      }
    });

    return () => { cancelled = true; };
  }, [images, voiceNotes, resolvedUrls]);

  const resolveUrl = (uri) => resolvedUrls[uri] || uri;

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    if (images.length + files.length > 5) {
      alert(t.maxImages);
      return;
    }

    setUploading(true);
    
    try {
      const uploadPromises = files.map(async (file) => {
        if (file.size > 10 * 1024 * 1024) { // 10MB
          throw new Error(t.maxSize);
        }
        
        const result = await base44.integrations.Core.UploadPrivateFile({ file });
        return result.file_uri;
      });

      const urls = await Promise.all(uploadPromises);
      onImagesChange([...images, ...urls]);
    } catch (error) {
      console.error("Error uploading images:", error);
      alert(error.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveImage = (index) => {
    onImagesChange(images.filter((_, i) => i !== index));
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioFile = new File([audioBlob], `voice-note-${Date.now()}.webm`, { type: 'audio/webm' });
        
        setUploading(true);
        try {
          const result = await base44.integrations.Core.UploadPrivateFile({ file: audioFile });
          onVoiceNotesChange([
            ...voiceNotes,
            {
              url: result.file_uri,
              duration: recordingTime,
              timestamp: new Date().toISOString()
            }
          ]);
        } catch (error) {
          console.error("Error uploading voice note:", error);
        } finally {
          setUploading(false);
          setRecordingTime(0);
        }

        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setRecording(true);
      
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error("Error starting recording:", error);
      alert("Impossible d'accéder au microphone");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    }
  };

  const handleRemoveVoice = (index) => {
    onVoiceNotesChange(voiceNotes.filter((_, i) => i !== index));
  };

  const togglePlayVoice = (index, url) => {
    if (playingVoice === index) {
      audioRef.current?.pause();
      setPlayingVoice(null);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      audioRef.current = new Audio(url);
      audioRef.current.play();
      audioRef.current.onended = () => setPlayingVoice(null);
      setPlayingVoice(index);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleImageUpload}
          className="hidden"
        />
        
        <Button
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading || images.length >= 5}
          className="flex-1"
        >
          {uploading ? (
            <Loader className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <ImageIcon className="w-4 h-4 mr-2" />
          )}
          {t.addImage}
        </Button>

        <Button
          variant="outline"
          onClick={recording ? stopRecording : startRecording}
          disabled={uploading}
          className={`flex-1 ${recording ? 'bg-red-50 text-red-600 border-red-200' : ''}`}
        >
          <Mic className={`w-4 h-4 mr-2 ${recording ? 'animate-pulse' : ''}`} />
          {recording ? `${t.stopRecording} (${formatTime(recordingTime)})` : t.recordVoice}
        </Button>
      </div>

      {/* Images */}
      <AnimatePresence>
        {images.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <p className="text-sm font-semibold text-gray-700 mb-2">{t.images}</p>
            <div className="grid grid-cols-3 gap-2">
              {images.map((url, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="relative aspect-square rounded-lg overflow-hidden group"
                >
                  <img 
                    src={resolveUrl(url)} 
                    alt={`Attachment ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => handleRemoveImage(index)}
                    className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Voice Notes */}
      <AnimatePresence>
        {voiceNotes.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <p className="text-sm font-semibold text-gray-700 mb-2">{t.voiceNotes}</p>
            <div className="space-y-2">
              {voiceNotes.map((note, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                >
                  <button
                    onClick={() => togglePlayVoice(index, resolveUrl(note.url))}
                    className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center text-white"
                  >
                    {playingVoice === index ? (
                      <Pause className="w-5 h-5" />
                    ) : (
                      <Play className="w-5 h-5 ml-0.5" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        <Mic className="w-3 h-3 mr-1" />
                        {formatTime(note.duration)}
                      </Badge>
                      <span className="text-xs text-gray-500">
                        {new Date(note.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemoveVoice(index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}