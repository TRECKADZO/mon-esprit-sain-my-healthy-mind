import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { 
  Video, 
  Phone,
  Copy,
  Check,
  ExternalLink,
  Shield,
  Users,
  Clock
} from "lucide-react";
import { motion } from "framer-motion";
import JitsiVideoCall from "./JitsiVideoCall";

const translations = {
  fr: {
    startCall: "Démarrer la consultation vidéo",
    joinCall: "Rejoindre la consultation",
    preparing: "Préparation...",
    roomReady: "Salle prête",
    copyLink: "Copier le lien",
    linkCopied: "Copié !",
    shareInfo: "Partagez ce lien avec le participant",
    secureCall: "Appel sécurisé",
    openSource: "Propulsé par Jitsi (Open Source)",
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
    preparing: "Preparing...",
    roomReady: "Room ready",
    copyLink: "Copy link",
    linkCopied: "Copied!",
    shareInfo: "Share this link with the participant",
    secureCall: "Secure call",
    openSource: "Powered by Jitsi (Open Source)",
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
  const [linkCopied, setLinkCopied] = useState(false);
  
  const t = translations[language];
  
  const generatedRoomId = roomId || `monesprit-consultation-${appointmentId || Date.now()}`;
  const meetingUrl = `https://meet.jit.si/${generatedRoomId}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(meetingUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleStartCall = () => {
    setShowPreCall(false);
    setShowCall(true);
    onCallStart?.();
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
            <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
              <Shield className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-green-800">{t.secureCall}</p>
                <p className="text-xs text-green-600">{t.openSource}</p>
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

            {/* Share Link (for host) */}
            {isHost && (
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-xs text-blue-700 mb-2">{t.shareInfo}</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={meetingUrl}
                    readOnly
                    className="flex-1 text-xs bg-white border rounded px-2 py-1.5 truncate"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCopyLink}
                    className="flex-shrink-0"
                  >
                    {linkCopied ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            )}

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
            <Button variant="outline" onClick={() => setShowPreCall(false)} className="flex-1">
              {t.cancel}
            </Button>
            <Button onClick={handleStartCall} className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white">
              <Video className="w-4 h-4 mr-2" />
              {t.startNow}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Video Call */}
      {showCall && (
        <JitsiVideoCall
          appointmentId={appointmentId}
          roomId={generatedRoomId}
          userName={userName}
          userEmail={userEmail}
          isHost={isHost}
          language={language}
          onClose={handleEndCall}
          onCallEnd={handleEndCall}
        />
      )}
    </>
  );
}