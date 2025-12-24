import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  Share2, 
  MessageCircle, 
  Facebook, 
  Twitter, 
  Linkedin, 
  Mail, 
  Copy, 
  Check,
  X,
  Heart,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    share: "Partager",
    shareApp: "Partager Mon Esprit Sain",
    shareSuccess: "Prenez soin de votre bien-être mental avec Mon Esprit Sain - l'app qui m'aide au quotidien ! 🌟",
    shareInvite: "Rejoignez-moi sur Mon Esprit Sain, votre compagnon de bien-être mental 💙",
    copyLink: "Copier le lien",
    copied: "Copié !",
    whatsapp: "WhatsApp",
    facebook: "Facebook",
    twitter: "X (Twitter)",
    linkedin: "LinkedIn",
    email: "Email",
    close: "Fermer",
    shareAchievement: "Partagez votre succès",
    inviteFriends: "Inviter des amis"
  },
  en: {
    share: "Share",
    shareApp: "Share My Healthy Mind",
    shareSuccess: "Take care of your mental wellbeing with My Healthy Mind - the app helping me daily! 🌟",
    shareInvite: "Join me on My Healthy Mind, your mental wellness companion 💙",
    copyLink: "Copy link",
    copied: "Copied!",
    whatsapp: "WhatsApp",
    facebook: "Facebook",
    twitter: "X (Twitter)",
    linkedin: "LinkedIn",
    email: "Email",
    close: "Close",
    shareAchievement: "Share your success",
    inviteFriends: "Invite friends"
  }
};

export default function SocialShare({ 
  language = "fr", 
  message, 
  variant = "button", // "button" | "fab" | "inline"
  achievement = null 
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const t = translations[language];

  const appUrl = window.location.origin + window.location.pathname;
  const shareMessage = message || (achievement ? t.shareAchievement : t.shareInvite);
  const fullMessage = `${shareMessage}\n\n${appUrl}`;

  const shareLinks = {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(fullMessage)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(appUrl)}&quote=${encodeURIComponent(shareMessage)}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareMessage)}&url=${encodeURIComponent(appUrl)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(appUrl)}`,
    email: `mailto:?subject=${encodeURIComponent(t.shareApp)}&body=${encodeURIComponent(fullMessage)}`
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  const handleShare = (platform) => {
    window.open(shareLinks[platform], '_blank', 'width=600,height=400');
  };

  const socialButtons = [
    { id: 'whatsapp', icon: MessageCircle, label: t.whatsapp, color: 'from-green-500 to-green-600' },
    { id: 'facebook', icon: Facebook, label: t.facebook, color: 'from-blue-600 to-blue-700' },
    { id: 'twitter', icon: Twitter, label: t.twitter, color: 'from-gray-800 to-black' },
    { id: 'linkedin', icon: Linkedin, label: t.linkedin, color: 'from-blue-700 to-blue-800' },
    { id: 'email', icon: Mail, label: t.email, color: 'from-gray-600 to-gray-700' }
  ];

  if (variant === "fab") {
    return (
      <>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(true)}
          className="fixed bottom-24 right-6 md:bottom-8 md:right-8 z-40 w-14 h-14 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full shadow-2xl flex items-center justify-center text-white"
        >
          <Share2 className="w-6 h-6" />
        </motion.button>

        <AnimatePresence>
          {isOpen && (
            <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4 bg-black/50">
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 50 }}
                className="w-full max-w-md"
              >
                <ShareContent 
                  t={t} 
                  socialButtons={socialButtons}
                  handleShare={handleShare}
                  handleCopy={handleCopy}
                  copied={copied}
                  onClose={() => setIsOpen(false)}
                  achievement={achievement}
                />
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </>
    );
  }

  if (variant === "inline") {
    return (
      <ShareContent 
        t={t} 
        socialButtons={socialButtons}
        handleShare={handleShare}
        handleCopy={handleCopy}
        copied={copied}
        achievement={achievement}
        inline
      />
    );
  }

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        variant="outline"
        size="sm"
        className="gap-2"
      >
        <Share2 className="w-4 h-4" />
        {t.share}
      </Button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4 bg-black/50">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="w-full max-w-md"
            >
              <ShareContent 
                t={t} 
                socialButtons={socialButtons}
                handleShare={handleShare}
                handleCopy={handleCopy}
                copied={copied}
                onClose={() => setIsOpen(false)}
                achievement={achievement}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

function ShareContent({ t, socialButtons, handleShare, handleCopy, copied, onClose, achievement, inline = false }) {
  return (
    <Card className={`${inline ? '' : 'border-none shadow-2xl'}`}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-purple-600 rounded-2xl flex items-center justify-center">
              {achievement ? <Sparkles className="w-6 h-6 text-white" /> : <Heart className="w-6 h-6 text-white" />}
            </div>
            <div>
              <h3 className="font-bold text-gray-900">{achievement ? t.shareAchievement : t.inviteFriends}</h3>
              <p className="text-xs text-gray-600">{t.shareApp}</p>
            </div>
          </div>
          {!inline && onClose && (
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {achievement && (
          <div className="mb-4 p-4 bg-gradient-to-br from-yellow-50 to-orange-50 border border-orange-200 rounded-xl">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{achievement.icon || '🎉'}</span>
              <div>
                <p className="font-bold text-gray-900 text-sm">{achievement.title}</p>
                <p className="text-xs text-gray-600">{achievement.description}</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 gap-3 mb-4">
          {socialButtons.map((social) => {
            const Icon = social.icon;
            return (
              <motion.button
                key={social.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleShare(social.id)}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl bg-gradient-to-br ${social.color} hover:opacity-90 transition-opacity active:scale-95`}
              >
                <Icon className="w-6 h-6 text-white" />
                <span className="text-[10px] font-semibold text-white text-center">
                  {social.label}
                </span>
              </motion.button>
            );
          })}
        </div>

        <Button
          onClick={handleCopy}
          variant="outline"
          className="w-full gap-2"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-green-600" />
              {t.copied}
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              {t.copyLink}
            </>
          )}
        </Button>
      </div>
    </Card>
  );
}