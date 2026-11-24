import React, { useState, useEffect, useRef, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneOff,
  Maximize2,
  Minimize2,
  Monitor,
  MonitorOff,
  User,
  Shield,
  Loader2,
  Users,
  Wifi,
  WifiOff
} from "lucide-react";

const translations = {
  fr: {
    connecting: "Connexion en cours...",
    connected: "Connecté",
    disconnected: "Déconnecté",
    waitingOther: "En attente de l'autre participant...",
    endCall: "Terminer",
    you: "Vous",
    secureCall: "Appel sécurisé WebRTC",
    connectionError: "Erreur de connexion",
    retry: "Réessayer",
    permissionDenied: "Accès caméra/micro refusé",
    enablePermissions: "Veuillez autoriser l'accès",
    shareScreen: "Partager l'écran",
    stopSharing: "Arrêter le partage",
    screenSharing: "Partage d'écran actif",
    patient: "Patient",
    therapist: "Thérapeute",
    mute: "Couper le micro",
    unmute: "Activer le micro",
    videoOn: "Activer la caméra",
    videoOff: "Couper la caméra",
    peerConnected: "Pair connecté",
    waitingPeer: "En attente du pair..."
  },
  en: {
    connecting: "Connecting...",
    connected: "Connected",
    disconnected: "Disconnected",
    waitingOther: "Waiting for other participant...",
    endCall: "End",
    you: "You",
    secureCall: "Secure WebRTC call",
    connectionError: "Connection error",
    retry: "Retry",
    permissionDenied: "Camera/microphone access denied",
    enablePermissions: "Please allow access",
    shareScreen: "Share screen",
    stopSharing: "Stop sharing",
    screenSharing: "Screen sharing active",
    patient: "Patient",
    therapist: "Therapist",
    mute: "Mute",
    unmute: "Unmute",
    videoOn: "Turn on camera",
    videoOff: "Turn off camera",
    peerConnected: "Peer connected",
    waitingPeer: "Waiting for peer..."
  }
};

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' }
];

export default function WebRTCVideoCall({
  roomId,
  userName = "Participant",
  userRole = "patient",
  language = "fr",
  onClose
}) {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [screenStream, setScreenStream] = useState(null);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [connectionState, setConnectionState] = useState("connecting");
  const [peerConnectionState, setPeerConnectionState] = useState("new");
  const [error, setError] = useState(null);
  const [callDuration, setCallDuration] = useState(0);
  const [remoteParticipant, setRemoteParticipant] = useState(null);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const screenVideoRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const pollingRef = useRef(null);
  const timerRef = useRef(null);
  const containerRef = useRef(null);
  const isInitiatorRef = useRef(false);
  const pendingCandidatesRef = useRef([]);
  // Le flux local est aussi gardé dans une ref : la négociation (offre/réponse)
  // démarre juste après getUserMedia, avant que l'état React ne soit à jour.
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);

  const t = translations[language];

  const displayName = userName || t.you;
  const displayRole = userRole === 'therapist' ? t.therapist : t.patient;

  // Initialize local media
  useEffect(() => {
    const initMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 1280, height: 720, facingMode: 'user' },
          audio: { echoCancellation: true, noiseSuppression: true }
        });
        
        localStreamRef.current = stream;
        setLocalStream(stream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        
        setConnectionState('connected');
        joinRoom();
      } catch (err) {
        console.error("Media error:", err);
        setError(t.permissionDenied);
        setConnectionState('error');
      }
    };

    initMedia();

    return () => cleanup();
  }, []);

  // Start call timer
  useEffect(() => {
    if (connectionState === 'connected') {
      timerRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [connectionState]);

  const cleanup = () => {
    if (pollingRef.current) clearInterval(pollingRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    
    const stream = localStreamRef.current;
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }

    const screen = screenStreamRef.current;
    if (screen) {
      screen.getTracks().forEach(track => track.stop());
      screenStreamRef.current = null;
    }

    // Leave room
    base44.functions.invoke('signaling', {
      action: 'leave',
      roomId
    }).catch(console.error);
  };

  const createPeerConnection = useCallback(() => {
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

    pc.onicecandidate = async (event) => {
      if (event.candidate) {
        try {
          await base44.functions.invoke('signaling', {
            action: 'ice-candidate',
            roomId,
            data: event.candidate
          });
        } catch (err) {
          console.error('ICE candidate error:', err);
        }
      }
    };

    pc.ontrack = (event) => {
      console.log('Remote track received:', event.streams);
      setRemoteStream(event.streams[0]);
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };

    pc.onconnectionstatechange = () => {
      console.log('Connection state:', pc.connectionState);
      setPeerConnectionState(pc.connectionState);
    };

    pc.oniceconnectionstatechange = () => {
      console.log('ICE connection state:', pc.iceConnectionState);
    };

    return pc;
  }, [roomId]);

  const joinRoom = async () => {
    try {
      const currentUser = await base44.auth.me();
      
      const response = await base44.functions.invoke('signaling', {
        action: 'join',
        roomId,
        userName,
        userRole
      });

      const { participants, pendingOffer } = response.data;
      
      // Check if there's another participant
      const others = participants.filter(p => p.email !== currentUser.email);
      
      if (others.length > 0) {
        setRemoteParticipant(others[0]);
        
        if (pendingOffer) {
          // We received an offer, answer it
          await handleIncomingOffer(pendingOffer);
        } else {
          // We're first or they haven't offered yet, create offer
          isInitiatorRef.current = true;
          await createOffer();
        }
      }

      // Start polling for signaling messages
      startPolling();
    } catch (err) {
      console.error('Join room error:', err);
      setError(t.connectionError);
    }
  };

  const createOffer = async () => {
    const stream = localStreamRef.current;
    if (!stream) return;

    const pc = createPeerConnection();
    peerConnectionRef.current = pc;

    // Add local tracks
    stream.getTracks().forEach(track => {
      pc.addTrack(track, stream);
    });

    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      await base44.functions.invoke('signaling', {
        action: 'offer',
        roomId,
        data: pc.localDescription
      });

      console.log('Offer sent');
    } catch (err) {
      console.error('Create offer error:', err);
    }
  };

  const handleIncomingOffer = async (offerData) => {
    const stream = localStreamRef.current;
    if (!stream) return;

    const pc = createPeerConnection();
    peerConnectionRef.current = pc;

    // Add local tracks
    stream.getTracks().forEach(track => {
      pc.addTrack(track, stream);
    });

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(offerData.sdp));
      
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      await base44.functions.invoke('signaling', {
        action: 'answer',
        roomId,
        data: {
          targetEmail: offerData.fromEmail,
          sdp: pc.localDescription
        }
      });

      // Apply any pending ICE candidates
      for (const candidate of pendingCandidatesRef.current) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      }
      pendingCandidatesRef.current = [];

      console.log('Answer sent');
    } catch (err) {
      console.error('Handle offer error:', err);
    }
  };

  const startPolling = () => {
    pollingRef.current = setInterval(async () => {
      try {
        const response = await base44.functions.invoke('signaling', {
          action: 'poll',
          roomId
        });

        const { participants, pendingOffer, pendingAnswer, pendingCandidates } = response.data;

        // Update remote participant
        const user = await base44.auth.me();
        const others = participants.filter(p => p.email !== user.email);
        if (others.length > 0 && !remoteParticipant) {
          setRemoteParticipant(others[0]);
        }

        // Handle incoming offer
        if (pendingOffer && !peerConnectionRef.current) {
          await handleIncomingOffer(pendingOffer);
        }

        // Handle incoming answer
        if (pendingAnswer && peerConnectionRef.current) {
          try {
            await peerConnectionRef.current.setRemoteDescription(
              new RTCSessionDescription(pendingAnswer.sdp)
            );
            // Les candidats ICE arrivés avant la réponse sont enfin applicables
            for (const candidate of pendingCandidatesRef.current) {
              try {
                await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
              } catch (err) {
                console.error('Add pending ICE candidate error:', err);
              }
            }
            pendingCandidatesRef.current = [];
            console.log('Answer received and set');
          } catch (err) {
            console.error('Set remote description error:', err);
          }
        }

        // Handle incoming ICE candidates
        if (pendingCandidates && pendingCandidates.length > 0) {
          for (const candidateData of pendingCandidates) {
            if (peerConnectionRef.current && peerConnectionRef.current.remoteDescription) {
              try {
                await peerConnectionRef.current.addIceCandidate(
                  new RTCIceCandidate(candidateData.candidate)
                );
              } catch (err) {
                console.error('Add ICE candidate error:', err);
              }
            } else {
              pendingCandidatesRef.current.push(candidateData.candidate);
            }
          }
        }
      } catch (err) {
        console.error('Polling error:', err);
      }
    }, 1000);
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);
      }
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);
      }
    }
  };

  const toggleScreenShare = async () => {
    if (isScreenSharing) {
      const current = screenStreamRef.current;
      if (current) {
        current.getTracks().forEach(track => track.stop());
        screenStreamRef.current = null;
        setScreenStream(null);
      }
      setIsScreenSharing(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: { cursor: "always" },
          audio: false
        });
        
        screenStreamRef.current = stream;
        setScreenStream(stream);
        setIsScreenSharing(true);
        
        if (screenVideoRef.current) {
          screenVideoRef.current.srcObject = stream;
        }

        // Replace video track in peer connection
        if (peerConnectionRef.current) {
          const sender = peerConnectionRef.current.getSenders()
            .find(s => s.track?.kind === 'video');
          if (sender) {
            sender.replaceTrack(stream.getVideoTracks()[0]);
          }
        }
        
        stream.getVideoTracks()[0].onended = () => {
          screenStreamRef.current = null;
          setScreenStream(null);
          setIsScreenSharing(false);
          
          // Restore camera track
          if (peerConnectionRef.current && localStream) {
            const sender = peerConnectionRef.current.getSenders()
              .find(s => s.track?.kind === 'video');
            if (sender && localStream.getVideoTracks()[0]) {
              sender.replaceTrack(localStream.getVideoTracks()[0]);
            }
          }
        };
      } catch (err) {
        console.error("Screen share error:", err);
      }
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleEndCall = () => {
    cleanup();
    onClose?.();
  };

  const formatDuration = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const isPeerConnected = peerConnectionState === 'connected';

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-50 bg-gray-900 flex flex-col"
    >
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 p-4 bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/20 rounded-full">
              <Shield className="w-4 h-4 text-green-400" />
              <span className="text-green-400 text-sm font-medium">{t.secureCall}</span>
            </div>
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${
              isPeerConnected ? 'bg-blue-500/20' : 'bg-yellow-500/20'
            }`}>
              {isPeerConnected ? (
                <Wifi className="w-4 h-4 text-blue-400" />
              ) : (
                <WifiOff className="w-4 h-4 text-yellow-400" />
              )}
              <span className={`text-sm font-medium ${
                isPeerConnected ? 'text-blue-400' : 'text-yellow-400'
              }`}>
                {isPeerConnected ? t.peerConnected : t.waitingPeer}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-white font-mono text-lg">{formatDuration(callDuration)}</span>
          </div>
        </div>
      </div>

      {/* Video Area */}
      <div className="flex-1 relative">
        {/* Error State */}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
                <VideoOff className="w-8 h-8 text-red-400" />
              </div>
              <p className="text-red-400 mb-4">{error}</p>
              <Button onClick={() => window.location.reload()} variant="outline">
                {t.retry}
              </Button>
            </div>
          </div>
        )}

        {/* Connecting State */}
        {connectionState === 'connecting' && !error && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="w-12 h-12 text-blue-400 animate-spin mx-auto mb-4" />
              <p className="text-white text-lg">{t.connecting}</p>
            </div>
          </div>
        )}

        {/* Main Video - Remote or Screen Share */}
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
                <div className="absolute top-16 left-4 flex items-center gap-2 px-3 py-2 bg-green-500 rounded-lg">
                  <Monitor className="w-4 h-4 text-white" />
                  <span className="text-white text-sm font-medium">{t.screenSharing}</span>
                </div>
              </div>
            ) : remoteStream ? (
              <div className="relative w-full h-full">
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain bg-gray-900"
                />
                {/* Remote participant name overlay */}
                {remoteParticipant && (
                  <div className="absolute bottom-28 left-4 bg-black/60 px-3 py-2 rounded-lg">
                    <p className="text-white font-medium">{remoteParticipant.name}</p>
                    <p className="text-gray-400 text-sm">
                      {remoteParticipant.role === 'therapist' ? t.therapist : t.patient}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center">
                <div className="w-32 h-32 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <User className="w-16 h-16 text-white" />
                </div>
                {remoteParticipant ? (
                  <>
                    <p className="text-white text-xl font-semibold">{remoteParticipant.name}</p>
                    <p className="text-gray-400 text-sm mt-1">
                      {remoteParticipant.role === 'therapist' ? t.therapist : t.patient}
                    </p>
                  </>
                ) : (
                  <p className="text-gray-400">{t.waitingOther}</p>
                )}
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
  );
}