import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { 
  generateKeyPair, 
  storePrivateKey, 
  retrievePrivateKey,
  encryptForRecipient,
  decryptFromSender
} from "../utils/encryption";

export function useEncryption(userEmail) {
  const [publicKey, setPublicKey] = useState(null);
  const [privateKey, setPrivateKey] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (userEmail) {
      initializeEncryption();
    }
  }, [userEmail]);

  const initializeEncryption = async () => {
    try {
      setIsLoading(true);

      // Check if user already has keys in IndexedDB
      const storedPrivateKey = await retrievePrivateKey(userEmail);
      
      if (storedPrivateKey) {
        // User has existing keys
        setPrivateKey(storedPrivateKey);
        
        // Fetch public key from database
        const keys = await base44.entities.UserEncryptionKey.filter({ user_email: userEmail });
        if (keys && keys[0]) {
          setPublicKey(keys[0].public_key);
          setIsInitialized(true);
        }
      } else {
        // Generate new key pair
        const { publicKey: newPublicKey, privateKey: newPrivateKey } = await generateKeyPair();
        
        // Store private key locally
        await storePrivateKey(userEmail, newPrivateKey);
        setPrivateKey(newPrivateKey);
        
        // Store public key in database
        await base44.entities.UserEncryptionKey.create({
          user_email: userEmail,
          public_key: newPublicKey,
          key_version: 1,
          created_at: new Date().toISOString()
        });
        
        setPublicKey(newPublicKey);
        setIsInitialized(true);
      }
    } catch (error) {
      console.error("Error initializing encryption:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getRecipientPublicKey = async (recipientEmail) => {
    try {
      const keys = await base44.entities.UserEncryptionKey.filter({ user_email: recipientEmail });
      if (keys && keys[0]) {
        return keys[0].public_key;
      }
      return null;
    } catch (error) {
      console.error("Error fetching recipient public key:", error);
      return null;
    }
  };

  const encryptMessage = async (message, recipientEmail) => {
    try {
      const recipientPublicKey = await getRecipientPublicKey(recipientEmail);
      if (!recipientPublicKey) {
        throw new Error("Recipient public key not found");
      }
      
      return await encryptForRecipient(message, recipientPublicKey);
    } catch (error) {
      console.error("Error encrypting message:", error);
      throw error;
    }
  };

  const decryptMessage = async (encryptedPayload) => {
    try {
      if (!privateKey) {
        throw new Error("Private key not available");
      }
      
      return await decryptFromSender(encryptedPayload, privateKey);
    } catch (error) {
      console.error("Error decrypting message:", error);
      throw error;
    }
  };

  return {
    publicKey,
    privateKey,
    isInitialized,
    isLoading,
    encryptMessage,
    decryptMessage,
    getRecipientPublicKey
  };
}