import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneOff,
  Maximize2,
  Minimize2,
  Users,
  Shield,
  Loader2
} from "lucide-react";

const translations = {
  fr: {
    connecting: "Connexion en cours...",
    connected: "Connecté",
    disconnected: "Déconnecté",
    waitingOther: "En attente de l'autre participant...",
    endCall: "Terminer l'appel",
    you: "Vous",
    secureCall: "Appel sécurisé",
    connectionError: "Erreur de connexion",
    retry: "Réessayer",
    permissionDenied: "Accès caméra/micro refusé",
    enablePermissions: "Veuillez autoriser l'accès à votre caméra et microphone"
  },
  en: {
    connecting: "Connecting...",
    connected: "Connected",
    disconnected: "Disconnected",
    waitingOther: "Waiting for other participant...",
    endCall: "End call",
    you: "You",
    secureCall: "Secure call",
    connectionError: "Connection error",
    retry: "Retry",
    permissionDenied: "Camera/microphone access denied",
    enablePermissions: "Please allow access to your camera and microphone"
  }
};

export default function AgoraVideoCall({
  channelName,
  userName = "Participant",
  language = "fr",
  onClose
}) {
  const [localStream, setLocalStream] = useState(null);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [connectionState, setConnectionState] = useState("connecting");
  const [error, setError] = useState(null);
  const [callDuration, setCallDuration] = useState(0);
  
  const localVideoRef = useRef(null);
  const timerRef = useRef(null);

  const t = translations[language];

  useEffect(() => {
    const initLocalStream = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });
        
        setLocalStream(stream);
        
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        
        setConnectionState("connected");
        
        // Start timer
        timerRef.current = setInterval(() => {
          setCallDuration(prev => prev + 1);
        }, 1000);
        
      } catch (err) {
        console.error("Media error:", err);
        if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
          setError("permission");
        } else {
          setError("connection");
        }
        setConnectionState("error");
      }
    };

    initLocalStream();

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !isVideoEnabled;
        setIsVideoEnabled(!isVideoEnabled);
      }
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !isAudioEnabled;
        setIsAudioEnabled(!isAudioEnabled);
      }
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const handleEndCall = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }
    
    onClose?.();
  };

  const formatDuration = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const retryConnection = () => {
    setError(null);
    setConnectionState("connecting");
    window.location.reload();
  };

  return (
    <div className={`fixed inset-0 z-50 bg-gray-900 ${isFullscreen ? '' : 'p-4'}`}>
      <div className={`h-full flex flex-col ${isFullscreen ? '' : 'rounded-2xl overflow-hidden'}`}>
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-10 p-4 bg-gradient-to-b from-black/70 to-transparent">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${
                connectionState === 'connected' ? 'bg-green-500 animate-pulse' :
                connectionState === 'connecting' ? 'bg-yellow-500 animate-pulse' :
                'bg-red-500'
              }`} />
              <div>
                <p className="text-white font-medium">
                  {connectionState === 'connected' ? t.connected :
                   connectionState === 'connecting' ? t.connecting :
                   t.disconnected}
                </p>
                {connectionState === 'connected' && (
                  <p className="text-white/70 text-sm">{formatDuration(callDuration)}</p>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 px-3 py-1.5 bg-green-500/20 rounded-full">
                <Shield className="w-4 h-4 text-green-400" />
                <span className="text-green-400 text-xs">{t.secureCall}</span>
              </div>
              
              <div className="flex items-center gap-1 px-3 py-1.5 bg-white/10 rounded-full">
                <Users className="w-4 h-4 text-white" />
                <span className="text-white text-sm">1</span>
              </div>
            </div>
          </div>
        </div>

        {/* Video Area */}
        <div className="flex-1 relative bg-gray-800">
          {/* Error State */}
          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
              <Card className="p-8 max-w-md text-center bg-gray-800 border-gray-700">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
                  <VideoOff className="w-8 h-8 text-red-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  {error === 'permission' ? t.permissionDenied : t.connectionError}
                </h3>
                <p className="text-gray-400 mb-6">
                  {error === 'permission' ? t.enablePermissions : t.connectionError}
                </p>
                <div className="flex gap-3 justify-center">
                  <Button variant="outline" onClick={handleEndCall}>
                    {t.endCall}
                  </Button>
                  <Button onClick={retryConnection} className="bg-blue-500 hover:bg-blue-600">
                    {t.retry}
                  </Button>
                </div>
              </Card>
            </div>
          )}

          {/* Connecting State */}
          {connectionState === 'connecting' && !error && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <Loader2 className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
                <p className="text-white text-lg">{t.connecting}</p>
              </div>
            </div>
          )}

          {/* Main Video Area */}
          {connectionState === 'connected' && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <Users className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400">{t.waitingOther}</p>
                <p className="text-gray-500 text-sm mt-2">Room: {channelName}</p>
              </div>
            </div>
          )}

          {/* Local Video (Picture-in-Picture) */}
          <div className="absolute bottom-24 right-4 w-40 h-28 md:w-56 md:h-40 rounded-xl overflow-hidden shadow-2xl border-2 border-white/20">
            {isVideoEnabled && localStream ? (
              <video 
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full bg-gray-700 object-cover mirror"
                style={{ transform: 'scaleX(-1)' }}
              />
            ) : (
              <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                <VideoOff className="w-8 h-8 text-gray-400" />
              </div>
            )}
            <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 rounded text-white text-xs">
              {t.you}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
          <div className="flex items-center justify-center gap-4">
            <Button
              variant="outline"
              size="lg"
              onClick={toggleAudio}
              className={`w-14 h-14 rounded-full ${
                isAudioEnabled 
                  ? 'bg-gray-700 hover:bg-gray-600 border-gray-600' 
                  : 'bg-red-500 hover:bg-red-600 border-red-500'
              }`}
            >
              {isAudioEnabled ? (
                <Mic className="w-6 h-6 text-white" />
              ) : (
                <MicOff className="w-6 h-6 text-white" />
              )}
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={toggleVideo}
              className={`w-14 h-14 rounded-full ${
                isVideoEnabled 
                  ? 'bg-gray-700 hover:bg-gray-600 border-gray-600' 
                  : 'bg-red-500 hover:bg-red-600 border-red-500'
              }`}
            >
              {isVideoEnabled ? (
                <Video className="w-6 h-6 text-white" />
              ) : (
                <VideoOff className="w-6 h-6 text-white" />
              )}
            </Button>

            <Button
              size="lg"
              onClick={handleEndCall}
              className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600"
            >
              <PhoneOff className="w-7 h-7 text-white" />
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={toggleFullscreen}
              className="w-14 h-14 rounded-full bg-gray-700 hover:bg-gray-600 border-gray-600"
            >
              {isFullscreen ? (
                <Minimize2 className="w-6 h-6 text-white" />
              ) : (
                <Maximize2 className="w-6 h-6 text-white" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}