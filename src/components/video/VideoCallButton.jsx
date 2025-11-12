import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Video, Loader2 } from "lucide-react";
import VideoConsultation from "./VideoConsultation";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    startCall: "Démarrer la consultation vidéo",
    joinCall: "Rejoindre la consultation",
    callInProgress: "Appel en cours..."
  },
  en: {
    startCall: "Start video consultation",
    joinCall: "Join consultation",
    callInProgress: "Call in progress..."
  }
};

export default function VideoCallButton({ 
  appointmentId,
  roomId,
  userName,
  userEmail,
  language = "fr",
  variant = "default",
  size = "default",
  className = "",
  disabled = false
}) {
  const [isCallActive, setIsCallActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const t = translations[language];

  const handleStartCall = async () => {
    setIsLoading(true);
    // Simulate connection delay
    setTimeout(() => {
      setIsLoading(false);
      setIsCallActive(true);
    }, 1000);
  };

  const handleCloseCall = () => {
    setIsCallActive(false);
  };

  return (
    <>
      <Button
        onClick={handleStartCall}
        disabled={disabled || isLoading}
        variant={variant}
        size={size}
        className={`${className} ${isCallActive ? 'bg-red-600 hover:bg-red-700' : ''}`}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            {t.callInProgress}
          </>
        ) : (
          <>
            <Video className="w-4 h-4 mr-2" />
            {isCallActive ? t.callInProgress : (roomId ? t.joinCall : t.startCall)}
          </>
        )}
      </Button>

      <AnimatePresence>
        {isCallActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <VideoConsultation
              appointmentId={appointmentId}
              roomId={roomId}
              userName={userName}
              userEmail={userEmail}
              language={language}
              onClose={handleCloseCall}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}