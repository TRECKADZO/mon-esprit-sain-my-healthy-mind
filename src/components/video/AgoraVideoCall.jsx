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
  Loader2,
  Monitor,
  MonitorOff,
  User
} from "lucide-react";

const translations = {
  fr: {
    connecting: "Connexion en cours...",
    connected: "Connecté",
    disconnected: "Déconnecté",
    waitingOther: "En attente de l'autre participant...",
    endCall: "Terminer",
    you: "Vous",
    secureCall: "Appel sécurisé",
    connectionError: "Erreur de connexion",
    retry: "Réessayer",
    permissionDenied: "Accès caméra/micro refusé",
    enablePermissions: "Veuillez autoriser l'accès à votre caméra et microphone",
    shareScreen: "Partager l'écran",
    stopSharing: "Arrêter le partage",
    screenSharing: "Partage d'écran actif",
    patient: "Patient",
    therapist: "Thérapeute",
    mute: "Couper le micro",
    unmute: "Activer le micro",
    videoOn: "Activer la caméra",
    videoOff: "Couper la caméra"
  },
  en: {
    connecting: "Connecting...",
    connected: "Connected",
    disconnected: "Disconnected",
    waitingOther: "Waiting for other participant...",
    endCall: "End",
    you: "You",
    secureCall: "Secure call",
    connectionError: "Connection error",
    retry: "Retry",
    permissionDenied: "Camera/microphone access denied",
    enablePermissions: "Please allow access to your camera and microphone",
    shareScreen: "Share screen",
    stopSharing: "Stop sharing",
    screenSharing: "Screen sharing active",
    patient: "Patient",
    therapist: "Therapist",
    mute: "Mute",
    unmute: "Unmute",
    videoOn: "Turn on camera",
    videoOff: "Turn off camera"
  }
};

export default function AgoraVideoCall({
  channelName,
  userName = "Participant",
  userRole = "patient",
  remoteName = "",
  remoteRole = "therapist",
  language = "fr",
  onClose
}) {
  const [localStream, setLocalStream] = useState(null);
  const [screenStream, setScreenStream] = useState(null);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [connectionState, setConnectionState] = useState("connecting");
  const [error, setError] = useState(null);
  const [callDuration, setCallDuration] = useState(0);
  
  const localVideoRef = useRef(null);
  const screenVideoRef = useRef(null);
  const timerRef = useRef(null);

  const t = translations[language];
  
  const displayName = userName || t.you;
  const displayRole = userRole === 'therapist' ? t.therapist : t.patient;
  const remoteDisplayName = remoteName || (remoteRole === 'therapist' ? t.therapist : t.patient);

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
      
      if (screenStream) {
        screenStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const toggleScreenShare = async () => {
    if (isScreenSharing) {
      // Stop screen sharing
      if (screenStream) {
        screenStream.getTracks().forEach(track => track.stop());
        setScreenStream(null);
      }
      setIsScreenSharing(false);
    } else {
      // Start screen sharing
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: { cursor: "always" },
          audio: false
        });
        
        setScreenStream(stream);
        setIsScreenSharing(true);
        
        if (screenVideoRef.current) {
          screenVideoRef.current.srcObject = stream;
        }
        
        // Handle when user stops sharing via browser UI
        stream.getVideoTracks()[0].onended = () => {
          setScreenStream(null);
          setIsScreenSharing(false);
        };
      } catch (err) {
        console.error("Screen share error:", err);
      }
    }
  };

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
    
    if (screenStream) {
      screenStream.getTracks().forEach(track => track.stop());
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

          {/* Main Video Area - Screen Share or Remote Participant */}
          {connectionState === 'connected' && (
            <div className="absolute inset-0 flex items-center justify-center">
              {isScreenSharing && screenStream ? (
                <div className="relative w-full h-full">
                  <video
                    ref={screenVideoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-contain bg-gray-900"
                  />
                  {/* Screen share indicator */}
                  <div className="absolute top-16 left-4 flex items-center gap-2 px-3 py-2 bg-green-500 rounded-lg">
                    <Monitor className="w-4 h-4 text-white" />
                    <span className="text-white text-sm font-medium">{t.screenSharing}</span>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  {/* Remote participant placeholder */}
                  <div className="w-32 h-32 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                    <User className="w-16 h-16 text-white" />
                  </div>
                  <p className="text-white text-xl font-semibold">{remoteDisplayName}</p>
                  <p className="text-gray-400 text-sm mt-1">{t.waitingOther}</p>
                </div>
              )}
            </div>
          )}

          {/* Local Video (Picture-in-Picture) */}
          <div className="absolute bottom-28 right-4 w-36 h-28 md:w-48 md:h-36 rounded-xl overflow-hidden shadow-2xl border-2 border-white/30 bg-gray-800">
            {isVideoEnabled && localStream ? (
              <video 
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full bg-gray-700 object-cover"
                style={{ transform: 'scaleX(-1)' }}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-800 flex flex-col items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-gray-600 flex items-center justify-center mb-1">
                  <User className="w-6 h-6 text-gray-400" />
                </div>
                <VideoOff className="w-4 h-4 text-gray-500" />
              </div>
            )}
            {/* Name and role badge */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white text-xs font-medium truncate">{displayName}</p>
                  <p className="text-gray-400 text-[10px]">{displayRole}</p>
                </div>
                <div className="flex items-center gap-1">
                  {!isAudioEnabled && (
                    <div className="w-5 h-5 rounded-full bg-red-500/80 flex items-center justify-center">
                      <MicOff className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 bg-gradient-to-t from-black/90 via-black/60 to-transparent">
          {/* Control labels on hover - desktop only */}
          <div className="flex items-center justify-center gap-2 md:gap-3">
            {/* Audio Toggle */}
            <div className="flex flex-col items-center group">
              <Button
                variant="outline"
                size="lg"
                onClick={toggleAudio}
                title={isAudioEnabled ? t.mute : t.unmute}
                className={`w-12 h-12 md:w-14 md:h-14 rounded-full transition-all ${
                  isAudioEnabled 
                    ? 'bg-gray-700/80 hover:bg-gray-600 border-gray-600' 
                    : 'bg-red-500 hover:bg-red-600 border-red-500'
                }`}
              >
                {isAudioEnabled ? (
                  <Mic className="w-5 h-5 md:w-6 md:h-6 text-white" />
                ) : (
                  <MicOff className="w-5 h-5 md:w-6 md:h-6 text-white" />
                )}
              </Button>
              <span className="hidden md:block text-white/70 text-xs mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {isAudioEnabled ? t.mute : t.unmute}
              </span>
            </div>

            {/* Video Toggle */}
            <div className="flex flex-col items-center group">
              <Button
                variant="outline"
                size="lg"
                onClick={toggleVideo}
                title={isVideoEnabled ? t.videoOff : t.videoOn}
                className={`w-12 h-12 md:w-14 md:h-14 rounded-full transition-all ${
                  isVideoEnabled 
                    ? 'bg-gray-700/80 hover:bg-gray-600 border-gray-600' 
                    : 'bg-red-500 hover:bg-red-600 border-red-500'
                }`}
              >
                {isVideoEnabled ? (
                  <Video className="w-5 h-5 md:w-6 md:h-6 text-white" />
                ) : (
                  <VideoOff className="w-5 h-5 md:w-6 md:h-6 text-white" />
                )}
              </Button>
              <span className="hidden md:block text-white/70 text-xs mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {isVideoEnabled ? t.videoOff : t.videoOn}
              </span>
            </div>

            {/* Screen Share */}
            <div className="flex flex-col items-center group">
              <Button
                variant="outline"
                size="lg"
                onClick={toggleScreenShare}
                title={isScreenSharing ? t.stopSharing : t.shareScreen}
                className={`w-12 h-12 md:w-14 md:h-14 rounded-full transition-all ${
                  isScreenSharing 
                    ? 'bg-green-500 hover:bg-green-600 border-green-500' 
                    : 'bg-gray-700/80 hover:bg-gray-600 border-gray-600'
                }`}
              >
                {isScreenSharing ? (
                  <MonitorOff className="w-5 h-5 md:w-6 md:h-6 text-white" />
                ) : (
                  <Monitor className="w-5 h-5 md:w-6 md:h-6 text-white" />
                )}
              </Button>
              <span className="hidden md:block text-white/70 text-xs mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {isScreenSharing ? t.stopSharing : t.shareScreen}
              </span>
            </div>

            {/* End Call */}
            <div className="flex flex-col items-center group">
              <Button
                size="lg"
                onClick={handleEndCall}
                title={t.endCall}
                className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-red-500 hover:bg-red-600 transition-all hover:scale-105"
              >
                <PhoneOff className="w-6 h-6 md:w-7 md:h-7 text-white" />
              </Button>
              <span className="hidden md:block text-white/70 text-xs mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {t.endCall}
              </span>
            </div>

            {/* Fullscreen Toggle */}
            <div className="flex flex-col items-center group">
              <Button
                variant="outline"
                size="lg"
                onClick={toggleFullscreen}
                className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-gray-700/80 hover:bg-gray-600 border-gray-600 transition-all"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-5 h-5 md:w-6 md:h-6 text-white" />
                ) : (
                  <Maximize2 className="w-5 h-5 md:w-6 md:h-6 text-white" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}