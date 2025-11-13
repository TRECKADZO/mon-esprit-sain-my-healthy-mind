import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  File, 
  Download, 
  Lock,
  FileText,
  Image as ImageIcon,
  FileAudio,
  FileVideo,
  Loader2
} from "lucide-react";
import { motion } from "framer-motion";

const translations = {
  fr: {
    download: "Télécharger",
    downloading: "Téléchargement...",
    encrypted: "Sécurisé",
    viewFile: "Voir le fichier"
  },
  en: {
    download: "Download",
    downloading: "Downloading...",
    encrypted: "Secure",
    viewFile: "View file"
  }
};

const fileIcons = {
  'application/pdf': FileText,
  'image/jpeg': ImageIcon,
  'image/png': ImageIcon,
  'image/gif': ImageIcon,
  'audio/mpeg': FileAudio,
  'audio/wav': FileAudio,
  'video/mp4': FileVideo,
  'video/mpeg': FileVideo
};

export default function FileAttachment({ fileUri, fileName, fileType, fileSize, language = "fr" }) {
  const [isDownloading, setIsDownloading] = useState(false);
  const t = translations[language];
  const Icon = fileIcons[fileType] || File;

  const downloadFileMutation = useMutation({
    mutationFn: async () => {
      setIsDownloading(true);
      
      // Create signed URL for private file
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({
        file_uri: fileUri,
        expires_in: 3600 // 1 hour
      });
      
      // Open in new tab or download
      window.open(signed_url, '_blank');
      
      setIsDownloading(false);
    },
    onError: (error) => {
      console.error("Download error:", error);
      setIsDownloading(false);
      alert("Erreur lors du téléchargement");
    }
  });

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="my-2"
    >
      <Card className="border border-gray-200 bg-white hover:shadow-md transition-all max-w-sm">
        <CardContent className="p-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-lg flex items-center justify-center flex-shrink-0">
              <Icon className="w-6 h-6 text-white" />
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {fileName}
              </p>
              <div className="flex items-center gap-2">
                {fileSize && (
                  <p className="text-xs text-gray-600">
                    {formatFileSize(fileSize)}
                  </p>
                )}
                <Badge className="bg-green-100 text-green-800 text-xs">
                  <Lock className="w-3 h-3 mr-1" />
                  {t.encrypted}
                </Badge>
              </div>
            </div>

            <Button
              size="sm"
              onClick={() => downloadFileMutation.mutate()}
              disabled={isDownloading}
              className="bg-blue-500 hover:bg-blue-600 text-white"
            >
              {isDownloading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}