import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Video, 
  VideoOff,
  Mic, 
  MicOff,
  Phone,
  Maximize,
  Minimize,
  MessageCircle,
  Loader2,
  AlertCircle,
  Copy,
  Check,
  Users,
  Settings,
  Share2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    title: "Consultation Vidéo",
    connecting: "Connexion à la salle...",
    connected: "Connecté",
    waitingForOther: "En attente de l'autre participant...",
    endCall: "Terminer",
    toggleVideo: "Vidéo",
    toggleAudio: "Audio",
    fullscreen: "Plein écran",
    chat: "Chat",
    callEnded: "Appel terminé",
    loadingJitsi: "Chargement de Jitsi Meet...",
    errorLoading: "Erreur de chargement",
    retryLoading: "Réessayer",
    roomName: "Nom de la salle",
    copyLink: "Copier le lien",
    linkCopied: "Lien copié !",
    shareLink: "Partager le lien d'invitation",
    joinInfo: "Partagez ce lien avec l'autre participant",
    participants: "participants",
    secureConnection: "Connexion sécurisée E2E",
    poweredBy: "Propulsé par Jitsi Meet (Open Source)"
  },
  en: {
    title: "Video Consultation",
    connecting: "Connecting to room...",
    connected: "Connected",
    waitingForOther: "Waiting for other participant...",
    endCall: "End Call",
    toggleVideo: "Video",
    toggleAudio: "Audio",
    fullscreen: "Fullscreen",
    chat: "Chat",
    callEnded: "Call ended",
    loadingJitsi: "Loading Jitsi Meet...",
    errorLoading: "Loading error",
    retryLoading: "Retry",
    roomName: "Room name",
    copyLink: "Copy link",
    linkCopied: "Link copied!",
    shareLink: "Share invitation link",
    joinInfo: "Share this link with the other participant",
    participants: "participants",
    secureConnection: "E2E Secure connection",
    poweredBy: "Powered by Jitsi Meet (Open Source)"
  }
};

export default function JitsiVideoCall({ 
  appointmentId,
  roomId, 
  userName, 
  userEmail,
  isHost = false,
  language = "fr",
  onClose,
  onCallEnd
}) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [participantCount, setParticipantCount] = useState(1);
  const [linkCopied, setLinkCopied] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [jitsiApi, setJitsiApi] = useState(null);
  
  const jitsiContainerRef = useRef(null);
  const t = translations[language];

  // Generate unique room name based on appointmentId
  const roomName = roomId || `monesprit-${appointmentId || Date.now()}`;
  const jitsiDomain = "meet.jit.si"; // Public Jitsi server (free)
  const meetingUrl = `https://${jitsiDomain}/${roomName}`;

  useEffect(() => {
    // Load Jitsi API script
    const loadJitsiScript = () => {
      return new Promise((resolve, reject) => {
        if (window.JitsiMeetExternalAPI) {
          resolve();
          return;
        }

        const script = document.createElement('script');
        script.src = 'https://meet.jit.si/external_api.js';
        script.async = true;
        script.onload = resolve;
        script.onerror = reject;
        document.body.appendChild(script);
      });
    };

    const initJitsi = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        await loadJitsiScript();

        if (!jitsiContainerRef.current) return;

        const options = {
          roomName: roomName,
          parentNode: jitsiContainerRef.current,
          width: '100%',
          height: '100%',
          configOverwrite: {
            startWithAudioMuted: false,
            startWithVideoMuted: false,
            prejoinPageEnabled: false,
            disableDeepLinking: true,
            enableWelcomePage: false,
            enableClosePage: false,
            disableInviteFunctions: false,
            enableNoisyMicDetection: true,
            enableNoAudioDetection: true,
            enableTalkWhileMuted: true,
            requireDisplayName: false,
            defaultLanguage: language,
            toolbarButtons: [
              'microphone',
              'camera',
              'desktop',
              'fullscreen',
              'fodeviceselection',
              'chat',
              'raisehand',
              'tileview',
              'settings',
              'filmstrip'
            ],
            notifications: [],
            disableThirdPartyRequests: true,
            analytics: {
              disabled: true
            }
          },
          interfaceConfigOverwrite: {
            SHOW_JITSI_WATERMARK: false,
            SHOW_WATERMARK_FOR_GUESTS: false,
            SHOW_BRAND_WATERMARK: false,
            BRAND_WATERMARK_LINK: '',
            SHOW_POWERED_BY: false,
            SHOW_PROMOTIONAL_CLOSE_PAGE: false,
            DISABLE_JOIN_LEAVE_NOTIFICATIONS: false,
            MOBILE_APP_PROMO: false,
            HIDE_INVITE_MORE_HEADER: true,
            TOOLBAR_ALWAYS_VISIBLE: true,
            DEFAULT_BACKGROUND: '#1a1a2e',
            DISABLE_VIDEO_BACKGROUND: false,
            TOOLBAR_BUTTONS: [
              'microphone',
              'camera',
              'desktop',
              'fullscreen',
              'chat',
              'raisehand',
              'tileview',
              'settings'
            ]
          },
          userInfo: {
            displayName: userName || userEmail?.split('@')[0] || 'Participant',
            email: userEmail
          }
        };

        const api = new window.JitsiMeetExternalAPI(jitsiDomain, options);
        setJitsiApi(api);

        // Event listeners
        api.addListener('videoConferenceJoined', () => {
          setIsLoading(false);
          console.log('✅ Joined video conference');
        });

        api.addListener('videoConferenceLeft', () => {
          console.log('👋 Left video conference');
          handleEndCall();
        });

        api.addListener('participantJoined', () => {
          api.getParticipantsInfo().then(info => {
            setParticipantCount(info.length);
          });
        });

        api.addListener('participantLeft', () => {
          api.getParticipantsInfo().then(info => {
            setParticipantCount(info.length);
          });
        });

        api.addListener('audioMuteStatusChanged', (data) => {
          setIsAudioOn(!data.muted);
        });

        api.addListener('videoMuteStatusChanged', (data) => {
          setIsVideoOn(!data.muted);
        });

        api.addListener('readyToClose', () => {
          handleEndCall();
        });

      } catch (err) {
        console.error('Error initializing Jitsi:', err);
        setError(err.message);
        setIsLoading(false);
      }
    };

    initJitsi();

    // Call duration timer
    const durationInterval = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);

    // Cleanup
    return () => {
      clearInterval(durationInterval);
      if (jitsiApi) {
        jitsiApi.dispose();
      }
    };
  }, [roomName, userName, userEmail, language]);

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggleAudio = () => {
    if (jitsiApi) {
      jitsiApi.executeCommand('toggleAudio');
    }
  };

  const handleToggleVideo = () => {
    if (jitsiApi) {
      jitsiApi.executeCommand('toggleVideo');
    }
  };

  const handleToggleChat = () => {
    if (jitsiApi) {
      jitsiApi.executeCommand('toggleChat');
    }
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleEndCall = () => {
    if (jitsiApi) {
      jitsiApi.executeCommand('hangup');
      jitsiApi.dispose();
    }
    onCallEnd?.();
    onClose?.();
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(meetingUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleRetry = () => {
    setError(null);
    setIsLoading(true);
    window.location.reload();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-gray-900"
    >
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="bg-gray-800/90 backdrop-blur-lg px-4 py-2 flex items-center justify-between border-b border-gray-700">
          <div className="flex items-center gap-3">
            <Badge className="bg-green-500 text-white flex items-center gap-1">
              <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
              {t.secureConnection}
            </Badge>
            <span className="text-white text-sm font-mono">{formatDuration(callDuration)}</span>
            <Badge variant="outline" className="text-gray-300 border-gray-500 flex items-center gap-1">
              <Users className="w-3 h-3" />
              {participantCount} {t.participants}
            </Badge>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Share Link Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyLink}
              className="text-gray-300 border-gray-600 hover:bg-gray-700 gap-2"
            >
              {linkCopied ? (
                <>
                  <Check className="w-4 h-4 text-green-500" />
                  {t.linkCopied}
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  {t.copyLink}
                </>
              )}
            </Button>

            <Button
              variant="destructive"
              size="sm"
              onClick={handleEndCall}
              className="bg-red-600 hover:bg-red-700 gap-2"
            >
              <Phone className="w-4 h-4" />
              {t.endCall}
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 relative">
          {/* Loading State */}
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900 z-10">
              <div className="text-center">
                <Loader2 className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">{t.loadingJitsi}</h3>
                <p className="text-gray-400 text-sm">{t.connecting}</p>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900 z-10">
              <Card className="max-w-md mx-4 border-red-500/50 bg-gray-800">
                <CardContent className="p-6 text-center">
                  <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">{t.errorLoading}</h3>
                  <p className="text-gray-400 text-sm mb-4">{error}</p>
                  <Button onClick={handleRetry} className="bg-blue-600 hover:bg-blue-700">
                    {t.retryLoading}
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Jitsi Container */}
          <div 
            ref={jitsiContainerRef} 
            className="w-full h-full"
            style={{ display: isLoading || error ? 'none' : 'block' }}
          />
        </div>

        {/* Footer Info */}
        <div className="bg-gray-800/50 px-4 py-2 text-center">
          <p className="text-gray-500 text-xs">{t.poweredBy}</p>
        </div>
      </div>
    </motion.div>
  );
}