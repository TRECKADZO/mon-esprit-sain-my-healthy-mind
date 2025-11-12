import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Play, Pause, Volume2, VolumeX } from "lucide-react";
import { motion } from "framer-motion";

export default function VoiceCommentPlayer({ audioUrl, duration, compact = false }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const handleEnded = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (compact) {
    return (
      <div className="flex items-center gap-2 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-3">
        <audio ref={audioRef} src={audioUrl} />
        <Button
          onClick={togglePlay}
          size="sm"
          variant="ghost"
          className="h-8 w-8 p-0 hover:bg-purple-100"
        >
          {isPlaying ? (
            <Pause className="w-4 h-4 text-purple-600" />
          ) : (
            <Play className="w-4 h-4 text-purple-600" />
          )}
        </Button>
        <div className="flex-1 min-w-0">
          <div className="w-full bg-purple-200 rounded-full h-1.5 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
        </div>
        <span className="text-xs text-gray-600 whitespace-nowrap">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 space-y-3">
      <audio ref={audioRef} src={audioUrl} />
      
      <div className="flex items-center gap-3">
        <Button
          onClick={togglePlay}
          size="lg"
          className="h-12 w-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white p-0"
        >
          {isPlaying ? (
            <Pause className="w-6 h-6" />
          ) : (
            <Play className="w-6 h-6 ml-1" />
          )}
        </Button>

        <div className="flex-1 space-y-2">
          <div className="w-full bg-purple-200 rounded-full h-2 overflow-hidden cursor-pointer">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
          
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">{formatTime(currentTime)}</span>
            <span className="text-gray-600">{formatTime(duration)}</span>
          </div>
        </div>

        <Button
          onClick={toggleMute}
          size="sm"
          variant="ghost"
          className="h-10 w-10 p-0 hover:bg-purple-100"
        >
          {isMuted ? (
            <VolumeX className="w-5 h-5 text-purple-600" />
          ) : (
            <Volume2 className="w-5 h-5 text-purple-600" />
          )}
        </Button>
      </div>

      {/* Waveform visualization */}
      <div className="flex items-center gap-1 h-12">
        {[...Array(40)].map((_, i) => {
          const height = Math.sin(i * 0.5) * 20 + 20;
          const isActive = (i / 40) * 100 < progress;
          return (
            <motion.div
              key={i}
              className={`flex-1 rounded-full transition-colors ${
                isActive 
                  ? 'bg-gradient-to-t from-purple-500 to-pink-500' 
                  : 'bg-purple-200'
              }`}
              style={{ height: `${height}%` }}
              animate={{
                height: isPlaying 
                  ? [`${height}%`, `${height * 1.3}%`, `${height}%`]
                  : `${height}%`
              }}
              transition={{
                duration: 0.5,
                repeat: isPlaying ? Infinity : 0,
                delay: i * 0.02
              }}
            />
          );
        })}
      </div>
    </div>
  );
}