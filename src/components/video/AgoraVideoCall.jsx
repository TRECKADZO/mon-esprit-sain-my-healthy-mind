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
    secureCall: "Appel sécurisé et chiffré",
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
    secureCall: "Secure and encrypted call",
    connectionError: "Connection error",
    retry: "Retry",
    permissionDenied: "Camera/microphone access denied",
    enablePermissions: "Please allow access to your camera and microphone"
  }
};

export default function AgoraVideoCall({
  channelName,
  token,
  uid,
  appId,
  userName = "Participant",
  language = "fr",
  onClose
}) {
  const [localTracks, setLocalTracks] = useState({ videoTrack: null, audioTrack: null });
  const [remoteUsers, setRemoteUsers] = useState([]);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [connectionState, setConnectionState] = useState("connecting");
  const [error, setError] = useState(null);
  const [callDuration, setCallDuration] = useState(0);
  
  const clientRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const timerRef = useRef(null);

  const t = translations[language];

  useEffect(() => {
    let AgoraRTC;
    
    const initAgora = async () => {
      try {
        // Dynamic import of Agora SDK
        const agoraModule = await import("agora-rtc-sdk-ng");
        AgoraRTC = agoraModule.default;
        
        // Create client
        const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
        clientRef.current = client;

        // Set up event handlers
        client.on("user-published", async (user, mediaType) => {
          await client.subscribe(user, mediaType);
          
          if (mediaType === "video") {
            setRemoteUsers(prev => {
              if (prev.find(u => u.uid === user.uid)) {
                return prev.map(u => u.uid === user.uid ? user : u);
              }
              return [...prev, user];
            });
            
            if (remoteVideoRef.current) {
              user.videoTrack?.play(remoteVideoRef.current);
            }
          }
          
          if (mediaType === "audio") {
            user.audioTrack?.play();
          }
        });

        client.on("user-unpublished", (user, mediaType) => {
          if (mediaType === "video") {
            setRemoteUsers(prev => prev.filter(u => u.uid !== user.uid));
          }
        });

        client.on("user-left", (user) => {
          setRemoteUsers(prev => prev.filter(u => u.uid !== user.uid));
        });

        client.on("connection-state-change", (curState) => {
          if (curState === "CONNECTED") {
            setConnectionState("connected");
            // Start timer
            timerRef.current = setInterval(() => {
              setCallDuration(prev => prev + 1);
            }, 1000);
          } else if (curState === "DISCONNECTED") {
            setConnectionState("disconnected");
          }
        });

        // Join channel
        await client.join(appId, channelName, token, uid);
        
        // Create local tracks
        const [audioTrack, videoTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
        
        setLocalTracks({ audioTrack, videoTrack });
        
        // Play local video
        if (localVideoRef.current) {
          videoTrack.play(localVideoRef.current);
        }
        
        // Publish tracks
        await client.publish([audioTrack, videoTrack]);
        
      } catch (err) {
        console.error("Agora error:", err);
        if (err.message?.includes("Permission denied") || err.code === "PERMISSION_DENIED") {
          setError("permission");
        } else {
          setError("connection");
        }
        setConnectionState("error");
      }
    };

    initAgora();

    return () => {
      // Cleanup
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      
      if (localTracks.audioTrack) {
        localTracks.audioTrack.close();
      }
      if (localTracks.videoTrack) {
        localTracks.videoTrack.close();
      }
      
      if (clientRef.current) {
        clientRef.current.leave();
      }
    };
  }, [appId, channelName, token, uid]);

  const toggleVideo = async () => {
    if (localTracks.videoTrack) {
      await localTracks.videoTrack.setEnabled(!isVideoEnabled);
      setIsVideoEnabled(!isVideoEnabled);
    }
  };

  const toggleAudio = async () => {
    if (localTracks.audioTrack) {
      await localTracks.audioTrack.setEnabled(!isAudioEnabled);
      setIsAudioEnabled(!isAudioEnabled);
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const handleEndCall = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    if (localTracks.audioTrack) {
      localTracks.audioTrack.close();
    }
    if (localTracks.videoTrack) {
      localTracks.videoTrack.close();
    }
    
    if (clientRef.current) {
      clientRef.current.leave();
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
                <span className="text-white text-sm">{remoteUsers.length + 1}</span>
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

          {/* Remote Video (Main) */}
          {remoteUsers.length > 0 ? (
            <div 
              ref={remoteVideoRef}
              className="absolute inset-0 w-full h-full"
            />
          ) : connectionState === 'connected' && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <Users className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400">{t.waitingOther}</p>
              </div>
            </div>
          )}

          {/* Local Video (Picture-in-Picture) */}
          <div className="absolute bottom-24 right-4 w-40 h-28 md:w-56 md:h-40 rounded-xl overflow-hidden shadow-2xl border-2 border-white/20">
            {isVideoEnabled ? (
              <div 
                ref={localVideoRef}
                className="w-full h-full bg-gray-700"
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