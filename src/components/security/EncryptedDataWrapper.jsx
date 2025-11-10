import React, { useState, useEffect } from "react";
import { useEncryption } from "./useEncryption";
import { Shield, Lock, Unlock } from "lucide-react";
import { motion } from "framer-motion";

/**
 * Wrapper component to automatically encrypt/decrypt data
 * Usage: <EncryptedDataWrapper data={data} recipientEmail={email}>
 */
export default function EncryptedDataWrapper({ 
  data, 
  recipientEmail, 
  onEncrypted, 
  onDecrypted,
  children,
  userEmail 
}) {
  const { encryptMessage, decryptMessage, isInitialized } = useEncryption(userEmail);
  const [processedData, setProcessedData] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const processData = async () => {
      if (!data || !isInitialized) return;

      setIsProcessing(true);
      setError(null);

      try {
        // Check if data is already encrypted (has encrypted_data field)
        if (data.encrypted_data) {
          // Decrypt
          const decrypted = await decryptMessage(data);
          setProcessedData(decrypted);
          if (onDecrypted) onDecrypted(decrypted);
        } else if (recipientEmail) {
          // Encrypt for recipient
          const encrypted = await encryptMessage(data, recipientEmail);
          setProcessedData(encrypted);
          if (onEncrypted) onEncrypted(encrypted);
        } else {
          // No encryption needed
          setProcessedData(data);
        }
      } catch (err) {
        console.error("Error processing data:", err);
        setError(err.message);
        setProcessedData(data); // Fallback to original data
      } finally {
        setIsProcessing(false);
      }
    };

    processData();
  }, [data, recipientEmail, isInitialized]);

  if (isProcessing) {
    return (
      <div className="flex items-center justify-center p-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Lock className="w-6 h-6 text-purple-500" />
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-sm text-red-700">Erreur de cryptage: {error}</p>
      </div>
    );
  }

  return children({ data: processedData, isEncrypted: !!data?.encrypted_data });
}

/**
 * Hook for encrypting/decrypting specific data fields
 */
export function useEncryptedField(fieldValue, recipientEmail, userEmail) {
  const { encryptMessage, decryptMessage, isInitialized } = useEncryption(userEmail);
  const [encryptedValue, setEncryptedValue] = useState(null);
  const [decryptedValue, setDecryptedValue] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const encrypt = async () => {
    if (!fieldValue || !recipientEmail || !isInitialized) return null;
    
    setIsProcessing(true);
    try {
      const encrypted = await encryptMessage({ value: fieldValue }, recipientEmail);
      setEncryptedValue(encrypted);
      return encrypted;
    } catch (error) {
      console.error("Encryption error:", error);
      return null;
    } finally {
      setIsProcessing(false);
    }
  };

  const decrypt = async (encryptedData) => {
    if (!encryptedData || !isInitialized) return null;
    
    setIsProcessing(true);
    try {
      const decrypted = await decryptMessage(encryptedData);
      setDecryptedValue(decrypted.value);
      return decrypted.value;
    } catch (error) {
      console.error("Decryption error:", error);
      return null;
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    encrypt,
    decrypt,
    encryptedValue,
    decryptedValue,
    isProcessing,
    isInitialized
  };
}