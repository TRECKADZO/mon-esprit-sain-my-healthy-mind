import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  Phone, 
  Monitor, 
  MessageCircle,
  Settings,
  Maximize2,
  Minimize2,
  X,
  Users,
  Clock,
  Camera
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Consultation Vidéo",
    waiting: "En attente du participant...",
    connecting: "Connexion en cours...",
    connected: "Connecté",
    duration: "Durée",
    participants: "Participants",
    endCall: "Terminer l'appel",
    toggleVideo: "Activer/Désactiver la vidéo",
    toggleAudio: "Activer/Désactiver le micro",
    shareScreen: "Partager l'écran",
    chat: "Chat",
    settings: "Paramètres",
    fullscreen: "Plein écran",
    minimize: "Réduire",
    callEnded: "Appel terminé",
    reconnecting: "Reconnexion...",
    poorConnection: "Connexion faible",
    startingCall: "Démarrage de l'appel..."
  },
  en: {
    title: "Video Consultation",
    waiting: "Waiting for participant...",
    connecting: "Connecting...",
    connected: "Connected",
    duration: "Duration",
    participants: "Participants",
    endCall: "End call",
    toggleVideo: "Toggle video",
    toggleAudio: "Toggle audio",
    shareScreen: "Share screen",
    chat: "Chat",
    settings: "Settings",
    fullscreen: "Fullscreen",
    minimize: "Minimize",
    callEnded: "Call ended",
    reconnecting: "Reconnecting...",
    poorConnection: "Poor connection",
    startingCall: "Starting call..."
  }
};

export default function VideoConsultation({ 
  appointmentId, 
  roomId, 
  userName, 
  userEmail,
  language = "fr",
  onClose 
}) {
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [callStatus, setCallStatus] = useState("connecting");
  const [participantCount, setParticipantCount] = useState(1);
  const jitsiContainerRef = useRef(null);
  const jitsiApiRef = useRef(null);
  const timerRef = useRef(null);
  const t = translations[language];

  // Generate unique room name from appointment or room ID
  const roomName = roomId || `consultation-${appointmentId}`;
  const displayName = userName || userEmail || "Utilisateur";

  useEffect(() => {
    // Load Jitsi Meet API
    const loadJitsiScript = () => {
      if (window.JitsiMeetExternalAPI) {
        initializeJitsi();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://meet.jit.si/external_api.js';
      script.async = true;
      script.onload = () => initializeJitsi();
      document.body.appendChild(script);
    };

    const initializeJitsi = () => {
      if (!jitsiContainerRef.current || jitsiApiRef.current) return;

      const domain = 'meet.jit.si';
      const options = {
        roomName: roomName,
        width: '100%',
        height: '100%',
        parentNode: jitsiContainerRef.current,
        userInfo: {
          displayName: displayName,
          email: userEmail
        },
        configOverwrite: {
          startWithAudioMuted: false,
          startWithVideoMuted: false,
          enableWelcomePage: false,
          prejoinPageEnabled: false,
          disableDeepLinking: true,
          enableClosePage: false,
          defaultLanguage: language === 'fr' ? 'fr' : 'en',
          toolbarButtons: [
            'microphone',
            'camera',
            'desktop',
            'chat',
            'tileview',
            'participants-pane',
            'settings',
            'fullscreen',
            'hangup'
          ]
        },
        interfaceConfigOverwrite: {
          SHOW_JITSI_WATERMARK: false,
          SHOW_WATERMARK_FOR_GUESTS: false,
          SHOW_BRAND_WATERMARK: false,
          BRAND_WATERMARK_LINK: '',
          TOOLBAR_ALWAYS_VISIBLE: false,
          DEFAULT_BACKGROUND: '#1a1a1a',
          DISABLE_VIDEO_BACKGROUND: false,
          MOBILE_APP_PROMO: false
        }
      };

      const api = new window.JitsiMeetExternalAPI(domain, options);
      jitsiApiRef.current = api;

      // Event listeners
      api.addEventListener('videoConferenceJoined', () => {
        setCallStatus("connected");
        startTimer();
      });

      api.addEventListener('participantJoined', () => {
        setParticipantCount(prev => prev + 1);
      });

      api.addEventListener('participantLeft', () => {
        setParticipantCount(prev => Math.max(1, prev - 1));
      });

      api.addEventListener('readyToClose', () => {
        handleEndCall();
      });

      api.addEventListener('audioMuteStatusChanged', (event) => {
        setIsAudioEnabled(!event.muted);
      });

      api.addEventListener('videoMuteStatusChanged', (event) => {
        setIsVideoEnabled(!event.muted);
      });
    };

    loadJitsiScript();

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (jitsiApiRef.current) {
        jitsiApiRef.current.dispose();
        jitsiApiRef.current = null;
      }
    };
  }, [roomName, displayName, userEmail, language]);

  const startTimer = () => {
    timerRef.current = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
  };

  const formatDuration = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    if (jitsiApiRef.current) {
      jitsiApiRef.current.dispose();
      jitsiApiRef.current = null;
    }
    setCallStatus("ended");
    if (onClose) {
      setTimeout(() => onClose(), 1000);
    }
  };

  const toggleVideo = () => {
    if (jitsiApiRef.current) {
      jitsiApiRef.current.executeCommand('toggleVideo');
    }
  };

  const toggleAudio = () => {
    if (jitsiApiRef.current) {
      jitsiApiRef.current.executeCommand('toggleAudio');
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      jitsiContainerRef.current?.parentElement?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black">
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/80 to-transparent p-4">
        <div className="flex items-center justify-between text-white">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Video className="w-5 h-5 text-blue-400" />
              <span className="font-semibold">{t.title}</span>
            </div>
            
            {callStatus === "connected" && (
              <>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span>{t.connected}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4" />
                  <span>{formatDuration(callDuration)}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Users className="w-4 h-4" />
                  <span>{participantCount}</span>
                </div>
              </>
            )}

            {callStatus === "connecting" && (
              <div className="flex items-center gap-2 text-sm">
                <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
                <span>{t.connecting}</span>
              </div>
            )}
          </div>

          <Button
            onClick={onClose}
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/20"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Video Container */}
      <div 
        ref={jitsiContainerRef} 
        className="w-full h-full"
      />

      {/* Call Ended Overlay */}
      <AnimatePresence>
        {callStatus === "ended" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/90 flex items-center justify-center z-20"
          >
            <Card className="border-none shadow-2xl bg-gray-900 text-white max-w-md">
              <CardContent className="p-12 text-center">
                <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Phone className="w-10 h-10 text-red-500" />
                </div>
                <h2 className="text-2xl font-bold mb-2">{t.callEnded}</h2>
                <p className="text-gray-400 mb-4">
                  {t.duration}: {formatDuration(callDuration)}
                </p>
                <Button
                  onClick={onClose}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Fermer
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}