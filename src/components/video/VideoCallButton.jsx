import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { 
  Video, 
  Shield,
  Users,
  Clock,
  Loader2
} from "lucide-react";
// Chargé à la demande : le SDK Agora reste hors du bundle initial
const AgoraVideoCall = React.lazy(() => import("./AgoraVideoCall"));
import VideoWaitingRoom from "./VideoWaitingRoom";
import WaitingRoomHost from "./WaitingRoomHost";

const translations = {
  fr: {
    startCall: "Démarrer la consultation vidéo",
    joinCall: "Rejoindre la consultation",
    secureCall: "Appel sécurisé",
    simulation: "Vidéo sécurisée Agora",
    participants: "Participants",
    duration: "Durée estimée",
    minutes: "minutes",
    preCallTitle: "Prêt pour la consultation ?",
    preCallDesc: "Vérifiez que votre caméra et microphone fonctionnent correctement.",
    startNow: "Commencer maintenant",
    cancel: "Annuler",
    tips: "Conseils",
    tip1: "Assurez-vous d'être dans un endroit calme",
    tip2: "Vérifiez votre connexion internet",
    tip3: "Autorisez l'accès à la caméra et au micro"
  },
  en: {
    startCall: "Start video consultation",
    joinCall: "Join consultation",
    secureCall: "Secure call",
    simulation: "Secure Agora video",
    participants: "Participants",
    duration: "Estimated duration",
    minutes: "minutes",
    preCallTitle: "Ready for consultation?",
    preCallDesc: "Make sure your camera and microphone are working properly.",
    startNow: "Start now",
    cancel: "Cancel",
    tips: "Tips",
    tip1: "Make sure you're in a quiet place",
    tip2: "Check your internet connection",
    tip3: "Allow camera and microphone access"
  }
};

export default function VideoCallButton({
  appointmentId,
  roomId,
  userName,
  userEmail,
  patientEmail: patientEmailProp,
  specialistEmail,
  isHost = false,
  language = "fr",
  duration = 60,
  variant = "default",
  size = "default",
  className = "",
  onCallStart,
  onCallEnd
}) {
  const [showPreCall, setShowPreCall] = useState(false);
  const [showWaiting, setShowWaiting] = useState(false);
  const [showCall, setShowCall] = useState(false);
  const [agoraConfig, setAgoraConfig] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const t = translations[language];

  // Salle d'appel : identifiant de conversation, sinon identifiant du rendez-vous
  const channelName = roomId || (appointmentId ? `consultation-${appointmentId}` : "consultation-direct");
  const patientEmail = patientEmailProp || userEmail;
  // Le patient passe par la salle d'attente ; le thérapeute (hôte) admet
  const useWaitingRoom = !isHost && !!specialistEmail;

  const handleStartCall = async () => {
    setIsLoading(true);
    try {
      setAgoraConfig({
        channelName,
        userName: userName || 'Participant'
      });
      
      setShowPreCall(false);
      if (useWaitingRoom) {
        setShowWaiting(true);
      } else {
        setShowCall(true);
        onCallStart?.();
      }
    } catch (error) {
      console.error("Error starting call:", error);
      alert(language === 'fr' ? "Erreur de connexion. Veuillez réessayer." : "Connection error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEndCall = () => {
    setShowCall(false);
    onCallEnd?.();
  };

  // Le thérapeute admet un patient : l'appel démarre pour lui
  const handleAdmitted = () => {
    setShowWaiting(false);
    setShowCall(true);
    onCallStart?.();
  };

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setShowPreCall(true)}
        className={`gap-2 ${className}`}
      >
        <Video className="w-4 h-4" />
        {isHost ? t.startCall : t.joinCall}
      </Button>

      {/* Pre-call Dialog */}
      <Dialog open={showPreCall} onOpenChange={setShowPreCall}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Video className="w-5 h-5 text-blue-500" />
              {t.preCallTitle}
            </DialogTitle>
            <DialogDescription>{t.preCallDesc}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Salle d'attente : le thérapeute voit les patients qui attendent */}
            {isHost && (
              <WaitingRoomHost channelName={channelName} language={language} onAdmit={handleAdmitted} />
            )}

            {/* Security Badge */}
            <div className="flex items-center gap-2 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <Shield className="w-5 h-5 text-yellow-600" />
              <div>
                <p className="text-sm font-medium text-yellow-800">{t.secureCall}</p>
                <p className="text-xs text-yellow-600">{t.simulation}</p>
              </div>
            </div>

            {/* Call Info */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 text-gray-600 mb-1">
                  <Clock className="w-4 h-4" />
                  <span className="text-xs">{t.duration}</span>
                </div>
                <p className="font-semibold">{duration} {t.minutes}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 text-gray-600 mb-1">
                  <Users className="w-4 h-4" />
                  <span className="text-xs">{t.participants}</span>
                </div>
                <p className="font-semibold">2</p>
              </div>
            </div>

            {/* Tips */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">{t.tips}:</p>
              <ul className="space-y-1 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                  {t.tip1}
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                  {t.tip2}
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                  {t.tip3}
                </li>
              </ul>
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setShowPreCall(false)} className="flex-1" disabled={isLoading}>
              {t.cancel}
            </Button>
            <Button onClick={handleStartCall} disabled={isLoading} className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white">
              {isLoading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Video className="w-4 h-4 mr-2" />
              )}
              {t.startNow}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Salle d'attente (patient) */}
      {showWaiting && agoraConfig && (
        <VideoWaitingRoom
          channelName={agoraConfig.channelName}
          patientName={userName || "Patient"}
          patientEmail={patientEmail}
          specialistEmail={specialistEmail}
          appointmentId={appointmentId}
          language={language}
          onAdmitted={handleAdmitted}
          onCancel={() => {
            setShowWaiting(false);
            setAgoraConfig(null);
          }}
        />
      )}

      {/* Video Call */}
      {showCall && agoraConfig && (
        <React.Suspense
          fallback={
            <div className="flex items-center justify-center p-10">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          }
        >
          <AgoraVideoCall
            channelName={agoraConfig.channelName}
            userName={agoraConfig.userName}
            userRole={isHost ? 'therapist' : 'patient'}
            language={language}
            onClose={handleEndCall}
          />
        </React.Suspense>
      )}
    </>
  );
}