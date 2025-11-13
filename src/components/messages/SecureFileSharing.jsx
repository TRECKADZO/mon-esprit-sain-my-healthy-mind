import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Paperclip, 
  Upload, 
  File, 
  X, 
  Lock,
  Download,
  FileText,
  Image as ImageIcon,
  FileAudio,
  FileVideo,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const translations = {
  fr: {
    attachFile: "Joindre un fichier",
    uploading: "Envoi en cours...",
    uploaded: "Fichier envoyé",
    maxSize: "Max 10 MB",
    secureUpload: "Chiffrement sécurisé",
    selectFile: "Sélectionner un fichier",
    remove: "Retirer",
    download: "Télécharger",
    encrypted: "Chiffré",
    supportedFormats: "PDF, Images, Audio, Vidéo (max 10MB)"
  },
  en: {
    attachFile: "Attach file",
    uploading: "Uploading...",
    uploaded: "File uploaded",
    maxSize: "Max 10 MB",
    secureUpload: "Secure encryption",
    selectFile: "Select a file",
    remove: "Remove",
    download: "Download",
    encrypted: "Encrypted",
    supportedFormats: "PDF, Images, Audio, Video (max 10MB)"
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

export default function SecureFileSharing({ language = "fr", onFileUploaded, uploadedFiles = [] }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const t = translations[language];

  const uploadFileMutation = useMutation({
    mutationFn: async (file) => {
      setUploadProgress(30);
      
      // Upload to private storage for security
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({
        file: file
      });
      
      setUploadProgress(100);
      
      return {
        uri: file_uri,
        name: file.name,
        size: file.size,
        type: file.type,
        uploadedAt: new Date().toISOString()
      };
    },
    onSuccess: (fileData) => {
      onFileUploaded && onFileUploaded(fileData);
      setSelectedFile(null);
      setUploadProgress(0);
    },
    onError: (error) => {
      console.error("Upload error:", error);
      setUploadProgress(0);
      alert("Erreur lors de l'envoi du fichier");
    }
  });

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      alert("Fichier trop volumineux (max 10MB)");
      return;
    }

    setSelectedFile(file);
    uploadFileMutation.mutate(file);
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getFileIcon = (type) => {
    return fileIcons[type] || File;
  };

  return (
    <div className="space-y-3">
      {/* Upload Button */}
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="relative overflow-hidden"
          disabled={uploadFileMutation.isPending}
        >
          <input
            type="file"
            onChange={handleFileSelect}
            className="absolute inset-0 opacity-0 cursor-pointer"
            accept=".pdf,.jpg,.jpeg,.png,.gif,.mp3,.wav,.mp4,.mpeg"
          />
          <Paperclip className="w-4 h-4 mr-2" />
          {t.attachFile}
        </Button>
        <Badge variant="secondary" className="text-xs">
          <Lock className="w-3 h-3 mr-1" />
          {t.secureUpload}
        </Badge>
      </div>

      {/* Upload Progress */}
      <AnimatePresence>
        {uploadFileMutation.isPending && selectedFile && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="p-3 bg-blue-50 rounded-lg border border-blue-200"
          >
            <div className="flex items-center gap-3 mb-2">
              <Upload className="w-5 h-5 text-blue-600 animate-pulse" />
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-900">{t.uploading}</p>
                <p className="text-xs text-blue-700">{selectedFile.name}</p>
              </div>
            </div>
            <Progress value={uploadProgress} className="h-2" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Uploaded Files List */}
      <AnimatePresence>
        {uploadedFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2"
          >
            {uploadedFiles.map((file, idx) => {
              const Icon = getFileIcon(file.type);
              
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-200"
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {file.name}
                    </p>
                    <div className="flex items-center gap-2">
                      <p className="text-xs text-gray-600">
                        {formatFileSize(file.size)}
                      </p>
                      <Badge className="bg-green-100 text-green-800 text-xs">
                        <Lock className="w-3 h-3 mr-1" />
                        {t.encrypted}
                      </Badge>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      <p className="text-xs text-gray-500">{t.supportedFormats}</p>
    </div>
  );
}