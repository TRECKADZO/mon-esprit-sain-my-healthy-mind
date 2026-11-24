import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneOff,
  Monitor,
  MonitorOff,
  Maximize2,
  Minimize2,
  User,
  Shield,
  Clock,
  Loader2
} from "lucide-react";
import useAgoraCall from "./agora/useAgoraCall";

const translations = {
  fr: {
    connecting: "Connexion en cours...",
    connected: "Connecté",
    waitingOther: "En attente de l'autre participant...",
    endCall: "Terminer",
    secureCall: "Appel sécurisé Agora",
    connectionError: "Erreur de connexion",
    configError: "Le service vidéo n'est pas encore configuré.",
    retry: "Réessayer",
    permissionDenied: "Accès caméra/micro refusé",
    enablePermissions: "Veuillez autoriser l'accès à votre caméra et votre microphone.",
    shareScreen: "Partager l'écran",
    stopSharing: "Arrêter le partage",
    patient: "Patient",
    therapist: "Thérapeute",
    mute: "Couper le micro",
    unmute: "Activer le micro",
    videoOn: "Activer la caméra",
    videoOff: "Couper la caméra",
    pilotLimit: "Pilote : 20 min",
    remaining: "restantes",
    pilotEndedTitle: "Session terminée",
    pilotEndedMessage: "La phase pilote limite les consultations vidéo à 20 minutes.",
    close: "Fermer",
    fullscreen: "Plein écran",
    exitFullscreen: "Quitter le plein écran"
  },
  en: {
    connecting: "Connecting...",
    connected: "Connected",
    waitingOther: "Waiting for the other participant...",
    endCall: "End",
    secureCall: "Secure Agora call",
    connectionError: "Connection error",
    configError: "The video service is not configured yet.",
    retry: "Retry",
    permissionDenied: "Camera/microphone access denied",
    enablePermissions: "Please allow access to your camera and microphone.",
    shareScreen: "Share screen",
    stopSharing: "Stop sharing",
    patient: "Patient",
    therapist: "Therapist",
    mute: "Mute",
    unmute: "Unmute",
    videoOn: "Turn on camera",
    videoOff: "Turn off camera",
    pilotLimit: "Pilot: 20 min",
    remaining: "left",
    pilotEndedTitle: "Session ended",
    pilotEndedMessage: "The pilot phase limits video consultations to 20 minutes.",
    close: "Close",
    fullscreen: "Fullscreen",
    exitFullscreen: "Exit fullscreen"
  }
};

// Doit rester aligné sur la durée de validité du jeton côté serveur (agoraToken).
const MAX_CALL_SECONDS = 20 * 60;

export default function AgoraVideoCall({
  channelName,
  userName = "Participant",
  userRole = "patient",
  language = "fr",
  onClose
}) {
  const t = translations[language];
  const {
    status,
    error,
    localTrack,
    remoteTrack,
    micOn,
    camOn,
    sharing,
    toggleMic,
    toggleCam,
    toggleScreenShare,
    hangUp
  } = useAgoraCall(channelName);

  const localRef = useRef(null);
  const remoteRef = useRef(null);
  const containerRef = useRef(null);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pilotEnded, setPilotEnded] = useState(false);

  useEffect(() => {
    if (status !== "connected" || pilotEnded) return undefined;
    const interval = setInterval(() => setDuration((value) => value + 1), 1000);
    return () => clearInterval(interval);
  }, [status, pilotEnded]);

  const remaining = Math.max(MAX_CALL_SECONDS - duration, 0);

  useEffect(() => {
    if (!localTrack || !localRef.current) return undefined;
    localTrack.play(localRef.current);
    return () => localTrack.stop();
  }, [localTrack]);

  useEffect(() => {
    if (!remoteTrack || !remoteRef.current) return undefined;
    remoteTrack.play(remoteRef.current);
    return () => remoteTrack.stop();
  }, [remoteTrack]);

  const formatDuration = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    return `${m}:${s.toString().padStart(2, "0")}`;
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

  const handleEndCall = async () => {
    await hangUp();
    onClose?.();
  };

  // Fin automatique à 20 minutes : l'appel est coupé et un écran de fin s'affiche
  useEffect(() => {
    if (status !== "connected" || pilotEnded || duration < MAX_CALL_SECONDS) return;
    hangUp();
    setPilotEnded(true);
  }, [duration, status, pilotEnded, hangUp]);

  if (pilotEnded) {
    return (
      <div className="fixed inset-0 z-50 bg-gray-900 flex items-center justify-center px-6">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-500/20 flex items-center justify-center">
            <Clock className="w-8 h-8 text-amber-400" />
          </div>
          <p className="text-white font-semibold mb-2">{t.pilotEndedTitle}</p>
          <p className="text-gray-400 text-sm mb-5">{t.pilotEndedMessage}</p>
          <Button onClick={() => onClose?.()}>{t.close}</Button>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="fixed inset-0 z-50 bg-gray-900 flex flex-col">
      <div className="absolute top-0 left-0 right-0 z-10 p-4 bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/20 rounded-full">
            <Shield className="w-4 h-4 text-green-400" />
            <span className="text-green-400 text-sm font-medium">{t.secureCall}</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                remaining <= 120 ? "bg-red-500/20 text-red-300" : "bg-white/10 text-white/80"
              }`}
            >
              {t.pilotLimit} · {formatDuration(remaining)} {t.remaining}
            </span>
            <span className="text-white font-mono text-lg">{formatDuration(duration)}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 relative">
        {status === "error" && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900 px-6">
            <div className="text-center max-w-sm">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
                <VideoOff className="w-8 h-8 text-red-400" />
              </div>
              <p className="text-white font-semibold mb-2">
                {error === "permission" ? t.permissionDenied : t.connectionError}
              </p>
              <p className="text-gray-400 text-sm mb-5">
                {error === "permission" ? t.enablePermissions : t.configError}
              </p>
              <div className="flex gap-3 justify-center">
                <Button variant="outline" onClick={handleEndCall}>
                  {t.endCall}
                </Button>
                <Button onClick={() => window.location.reload()}>{t.retry}</Button>
              </div>
            </div>
          </div>
        )}

        {status === "connecting" && !error && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="w-12 h-12 text-blue-400 animate-spin mx-auto mb-4" />
              <p className="text-white text-lg">{t.connecting}</p>
            </div>
          </div>
        )}

        {status === "connected" && (
          <div className="absolute inset-0">
            <div ref={remoteRef} className="w-full h-full bg-gray-900" />
            {!remoteTrack && (
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mb-4">
                  <User className="w-16 h-16 text-white" />
                </div>
                <p className="text-gray-400">{t.waitingOther}</p>
              </div>
            )}
          </div>
        )}

        <div className="absolute bottom-28 right-4 w-36 h-28 md:w-48 md:h-36 rounded-xl overflow-hidden shadow-2xl border-2 border-white/30 bg-gray-800">
          <div
            ref={localRef}
            className="w-full h-full bg-gray-700"
            style={sharing ? undefined : { transform: "scaleX(-1)" }}
          />
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white text-xs font-medium truncate">{userName}</p>
                <p className="text-gray-400 text-[10px]">
                  {userRole === "therapist" ? t.therapist : t.patient}
                </p>
              </div>
              {!micOn && (
                <div className="w-5 h-5 rounded-full bg-red-500/80 flex items-center justify-center">
                  <MicOff className="w-3 h-3 text-white" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 bg-gradient-to-t from-black/90 via-black/60 to-transparent">
        <div className="flex items-center justify-center gap-2 md:gap-3">
          <Button
            variant="outline"
            size="lg"
            onClick={toggleMic}
            title={micOn ? t.mute : t.unmute}
            aria-label={micOn ? t.mute : t.unmute}
            className={`w-12 h-12 md:w-14 md:h-14 rounded-full ${
              micOn ? "bg-gray-700/80 hover:bg-gray-600 border-gray-600" : "bg-red-500 hover:bg-red-600 border-red-500"
            }`}
          >
            {micOn ? <Mic className="w-5 h-5 text-white" /> : <MicOff className="w-5 h-5 text-white" />}
          </Button>

          <Button
            variant="outline"
            size="lg"
            onClick={toggleCam}
            title={camOn ? t.videoOff : t.videoOn}
            aria-label={camOn ? t.videoOff : t.videoOn}
            className={`w-12 h-12 md:w-14 md:h-14 rounded-full ${
              camOn ? "bg-gray-700/80 hover:bg-gray-600 border-gray-600" : "bg-red-500 hover:bg-red-600 border-red-500"
            }`}
          >
            {camOn ? <Video className="w-5 h-5 text-white" /> : <VideoOff className="w-5 h-5 text-white" />}
          </Button>

          <Button
            variant="outline"
            size="lg"
            onClick={toggleScreenShare}
            title={sharing ? t.stopSharing : t.shareScreen}
            aria-label={sharing ? t.stopSharing : t.shareScreen}
            className={`w-12 h-12 md:w-14 md:h-14 rounded-full ${
              sharing ? "bg-green-500 hover:bg-green-600 border-green-500" : "bg-gray-700/80 hover:bg-gray-600 border-gray-600"
            }`}
          >
            {sharing ? <MonitorOff className="w-5 h-5 text-white" /> : <Monitor className="w-5 h-5 text-white" />}
          </Button>

          <Button
            size="lg"
            onClick={handleEndCall}
            title={t.endCall}
            aria-label={t.endCall}
            className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-red-500 hover:bg-red-600"
          >
            <PhoneOff className="w-6 h-6 md:w-7 md:h-7 text-white" />
          </Button>

          <Button
            variant="outline"
            size="lg"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? t.exitFullscreen : t.fullscreen}
            className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-gray-700/80 hover:bg-gray-600 border-gray-600"
          >
            {isFullscreen ? (
              <Minimize2 className="w-5 h-5 text-white" />
            ) : (
              <Maximize2 className="w-5 h-5 text-white" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}