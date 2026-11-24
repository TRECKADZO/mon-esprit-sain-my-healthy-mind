import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Send, Paperclip, Smile, Lock } from "lucide-react";
import SecureFileSharing from "./SecureFileSharing";
import { motion } from "framer-motion";

const translations = {
  fr: {
    typeMessage: "Écrivez votre message...",
    send: "Envoyer",
    sending: "Envoi...",
    attachFile: "Joindre",
    emoji: "Emoji",
    encrypted: "Chiffré de bout en bout"
  },
  en: {
    typeMessage: "Type your message...",
    send: "Send",
    sending: "Sending...",
    attachFile: "Attach",
    emoji: "Emoji",
    encrypted: "End-to-end encrypted"
  }
};

export default function EnhancedMessageInput({ 
  value, 
  onChange, 
  onSend, 
  disabled, 
  language = "fr",
  isEncrypted = false,
  onFilesChange
}) {
  const [files, setFiles] = useState([]);
  const [showFileSharing, setShowFileSharing] = useState(false);
  const t = translations[language];

  const handleFileUploaded = (fileData) => {
    const updatedFiles = [...files, fileData];
    setFiles(updatedFiles);
    onFilesChange && onFilesChange(updatedFiles);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (value.trim() || files.length > 0) {
      onSend(e);
      setFiles([]);
      setShowFileSharing(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Encryption Badge */}
      {isEncrypted && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Badge className="bg-green-100 text-green-800">
            <Lock className="w-3 h-3 mr-1" />
            {t.encrypted}
          </Badge>
        </motion.div>
      )}

      {/* File Sharing Component */}
      {showFileSharing && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
        >
          <SecureFileSharing 
            language={language}
            onFileUploaded={handleFileUploaded}
            uploadedFiles={files}
          />
        </motion.div>
      )}

      {/* Message Input */}
      <form onSubmit={handleSend} className="flex gap-3">
        <div className="flex gap-2">
          <Button 
            type="button" 
            variant="ghost" 
            size="icon" 
            aria-label="Joindre un fichier"
            onClick={() => setShowFileSharing(!showFileSharing)}
            className={showFileSharing ? 'bg-blue-100 text-blue-600' : ''}
          >
            <Paperclip className="w-5 h-5" />
          </Button>
        </div>
        
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t.typeMessage}
          className="flex-1 min-h-[60px] max-h-[150px] resize-none"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend(e);
            }
          }}
        />
        
        <Button 
          type="submit" 
          disabled={disabled || (!value.trim() && files.length === 0)}
          className="bg-gradient-to-r from-blue-500 to-purple-500 hover:opacity-90 text-white self-end px-6"
        >
          <Send className="w-5 h-5 mr-2" />
          {disabled ? t.sending : t.send}
        </Button>
      </form>
    </div>
  );
}