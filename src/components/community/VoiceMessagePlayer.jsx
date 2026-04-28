import React, { useState, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Pause, Volume2, Mic } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    voiceMessage: "Message vocal",
    transcription: "Transcription",
    showTranscription: "Voir la transcription",
    hideTranscription: "Masquer"
  },
  en: {
    voiceMessage: "Voice message",
    transcription: "Transcription",
    showTranscription: "Show transcription",
    hideTranscription: "Hide"
  }
};

export default function VoiceMessagePlayer({ 
  audioUrl, 
  duration = 0, 
  transcription = "",
  compact = false,
  language = "fr" 
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [showTranscription, setShowTranscription] = useState(false);
  const audioRef = useRef(null);
  const progressIntervalRef = useRef(null);

  const t = translations[language];

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const togglePlay = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio(audioUrl);
      
      audioRef.current.onended = () => {
        setIsPlaying(false);
        setCurrentTime(0);
        if (progressIntervalRef.current) {
          clearInterval(progressIntervalRef.current);
        }
      };
    }

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    } else {
      audioRef.current.play();
      setIsPlaying(true);
      
      progressIntervalRef.current = setInterval(() => {
        if (audioRef.current) {
          setCurrentTime(audioRef.current.currentTime);
        }
      }, 100);
    }
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (compact) {
    return (
      <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
        <button
          onClick={togglePlay}
          className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white hover:opacity-90 transition-opacity"
        >
          {isPlaying ? (
            <Pause className="w-5 h-5" />
          ) : (
            <Play className="w-5 h-5 ml-0.5" />
          )}
        </button>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="outline" className="text-xs">
              <Mic className="w-3 h-3 mr-1" />
              {formatTime(isPlaying ? currentTime : duration)}
            </Badge>
            <span className="text-xs text-gray-500">{t.voiceMessage}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
        </div>

        {transcription && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowTranscription(!showTranscription)}
            className="text-xs"
          >
            {showTranscription ? t.hideTranscription : t.showTranscription}
          </Button>
        )}
      </div>
    );
  }

  return (
    <Card className="border-none shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
      <CardContent className="p-6">
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={togglePlay}
            className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white hover:scale-105 transition-transform shadow-lg"
          >
            {isPlaying ? (
              <Pause className="w-7 h-7" />
            ) : (
              <Play className="w-7 h-7 ml-1" />
            )}
          </button>

          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <Badge className="bg-purple-100 text-purple-800">
                <Volume2 className="w-3 h-3 mr-1" />
                {t.voiceMessage}
              </Badge>
              <span className="text-sm font-mono text-gray-600">
                {formatTime(isPlaying ? currentTime : duration)}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
          </div>
        </div>

        {transcription && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                {t.transcription}
              </label>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowTranscription(!showTranscription)}
              >
                {showTranscription ? t.hideTranscription : t.showTranscription}
              </Button>
            </div>
            <AnimatePresence>
              {showTranscription && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="p-4 bg-white rounded-lg text-sm text-gray-700 leading-relaxed"
                >
                  {transcription}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </CardContent>
    </Card>
  );
}