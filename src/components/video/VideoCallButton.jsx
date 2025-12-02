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
import { base44 } from "@/api/base44Client";
import AgoraVideoCall from "./AgoraVideoCall";

const translations = {
  fr: {
    startCall: "Démarrer la consultation vidéo",
    joinCall: "Rejoindre la consultation",
    secureCall: "Appel sécurisé",
    simulation: "Mode simulation",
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
    simulation: "Simulation mode",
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
  const [showCall, setShowCall] = useState(false);
  const [agoraConfig, setAgoraConfig] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const t = translations[language];

  const handleStartCall = async () => {
    setIsLoading(true);
    try {
      // Generate channel name from appointment or room ID
      const channelName = roomId || `consultation-${appointmentId || Date.now()}`;
      
      // Get Agora token from backend
      const response = await base44.functions.invoke('agoraToken', {
        channelName,
        role: isHost ? 'publisher' : 'subscriber'
      });
      
      setAgoraConfig({
        appId: response.data.appId,
        channelName: response.data.channelName,
        token: response.data.token,
        uid: response.data.uid,
        userName: response.data.userName || userName
      });
      
      setShowPreCall(false);
      setShowCall(true);
      onCallStart?.();
    } catch (error) {
      console.error("Error getting Agora config:", error);
      alert(language === 'fr' ? "Erreur de connexion. Veuillez réessayer." : "Connection error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEndCall = () => {
    setShowCall(false);
    onCallEnd?.();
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

      {/* Video Call */}
      {showCall && agoraConfig && (
        <AgoraVideoCall
          appId={agoraConfig.appId}
          channelName={agoraConfig.channelName}
          token={agoraConfig.token}
          uid={agoraConfig.uid}
          userName={agoraConfig.userName}
          language={language}
          onClose={handleEndCall}
        />
      )}
    </>
  );
}