import React, { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Video, 
  VideoOff,
  Mic, 
  MicOff,
  Phone,
  Monitor,
  Maximize,
  Minimize,
  Settings,
  Users,
  MessageCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import JitsiVideoCall from "./JitsiVideoCall";

const translations = {
  fr: {
    title: "Consultation Vidéo",
    connecting: "Connexion en cours...",
    connected: "Connecté",
    waitingForOther: "En attente de l'autre participant...",
    endCall: "Terminer l'appel",
    toggleVideo: "Vidéo",
    toggleAudio: "Audio",
    shareScreen: "Partager écran",
    fullscreen: "Plein écran",
    settings: "Paramètres",
    participants: "Participants",
    chat: "Chat",
    callEnded: "Appel terminé",
    reconnecting: "Reconnexion...",
    poorConnection: "Connexion faible",
    testMode: "MODE TEST - Appel simulé",
    simulatedCall: "Ceci est une simulation d'appel vidéo",
    realCallInfo: "Pour une vraie consultation, vous serez connecté via WebRTC"
  },
  en: {
    title: "Video Consultation",
    connecting: "Connecting...",
    connected: "Connected",
    waitingForOther: "Waiting for other participant...",
    endCall: "End call",
    toggleVideo: "Video",
    toggleAudio: "Audio",
    shareScreen: "Share screen",
    fullscreen: "Fullscreen",
    settings: "Settings",
    participants: "Participants",
    chat: "Chat",
    callEnded: "Call ended",
    reconnecting: "Reconnecting...",
    poorConnection: "Poor connection",
    testMode: "TEST MODE - Simulated call",
    simulatedCall: "This is a video call simulation",
    realCallInfo: "For real consultation, you'll be connected via WebRTC"
  }
};

// Use Jitsi for real video calls
export default function VideoConsultation({ 
  appointmentId,
  roomId, 
  userName, 
  userEmail,
  isHost = false,
  language = "fr",
  onClose,
  useJitsi = true // Enable Jitsi by default
}) {
  // If useJitsi is true, use the real Jitsi integration
  if (useJitsi) {
    return (
      <JitsiVideoCall
        appointmentId={appointmentId}
        roomId={roomId}
        userName={userName}
        userEmail={userEmail}
        isHost={isHost}
        language={language}
        onClose={onClose}
        onCallEnd={onClose}
      />
    );
  }

  // Fallback to simulated call (for testing purposes)
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState("connecting");
  const [callDuration, setCallDuration] = useState(0);
  const videoRef = useRef(null);
  const t = translations[language];

  useEffect(() => {
    // Simulate connection
    const timer = setTimeout(() => {
      setConnectionStatus("connected");
    }, 2000);

    // Call duration timer
    const durationInterval = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);

    // Cleanup
    return () => {
      clearTimeout(timer);
      clearInterval(durationInterval);
    };
  }, []);

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    if (window.confirm(language === "fr" ? "Êtes-vous sûr de vouloir terminer l'appel ?" : "Are you sure you want to end the call?")) {
      onClose();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black"
    >
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="bg-gray-900/80 backdrop-blur-lg px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Badge className={connectionStatus === "connected" ? "bg-green-500" : "bg-yellow-500"}>
              {connectionStatus === "connected" ? t.connected : t.connecting}
            </Badge>
            <span className="text-white text-sm">{formatDuration(callDuration)}</span>
          </div>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleEndCall}
            className="bg-red-600 hover:bg-red-700"
          >
            <Phone className="w-4 h-4 mr-2" />
            {t.endCall}
          </Button>
        </div>

        {/* Video Area */}
        <div className="flex-1 relative bg-gray-900 flex items-center justify-center">
          {/* Test Mode Banner */}
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10">
            <Badge className="bg-yellow-500 text-black text-sm px-4 py-2">
              {t.testMode}
            </Badge>
          </div>

          {/* Main Video (Simulated) */}
          <div className="w-full h-full flex items-center justify-center p-4">
            <Card className="border-4 border-blue-500 w-full max-w-4xl aspect-video bg-gradient-to-br from-blue-900 to-purple-900">
              <CardContent className="h-full flex flex-col items-center justify-center p-8">
                <div className="w-32 h-32 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center mb-6 shadow-2xl">
                  <Video className="w-16 h-16 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">{t.simulatedCall}</h3>
                <p className="text-white/80 text-center mb-4">{t.realCallInfo}</p>
                <Badge className="bg-white/20 text-white text-lg px-4 py-2">
                  {userName || userEmail}
                </Badge>
                {connectionStatus === "connecting" && (
                  <p className="text-white/60 mt-4 animate-pulse">{t.waitingForOther}</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Self View (Small) */}
          <div className="absolute bottom-20 right-4 w-48 h-36 bg-gray-800 rounded-xl border-2 border-white shadow-2xl overflow-hidden">
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-2xl">
                  {userName?.[0]?.toUpperCase() || userEmail?.[0]?.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-gray-900/80 backdrop-blur-lg px-4 py-4">
          <div className="flex items-center justify-center gap-3">
            <Button
              variant={isVideoOn ? "default" : "destructive"}
              size="lg"
              onClick={() => setIsVideoOn(!isVideoOn)}
              className="rounded-full w-14 h-14"
            >
              {isVideoOn ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
            </Button>
            <Button
              variant={isAudioOn ? "default" : "destructive"}
              size="lg"
              onClick={() => setIsAudioOn(!isAudioOn)}
              className="rounded-full w-14 h-14"
            >
              {isAudioOn ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="rounded-full w-14 h-14 text-white border-white hover:bg-white/20"
            >
              <Monitor className="w-6 h-6" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="rounded-full w-14 h-14 text-white border-white hover:bg-white/20"
            >
              {isFullscreen ? <Minimize className="w-6 h-6" /> : <Maximize className="w-6 h-6" />}
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="rounded-full w-14 h-14 text-white border-white hover:bg-white/20"
            >
              <MessageCircle className="w-6 h-6" />
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}