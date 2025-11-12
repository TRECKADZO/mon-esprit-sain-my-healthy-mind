import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";

// Utility functions for encryption
function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToArrayBuffer(base64) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

// Initialize IndexedDB
function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('MonEspritSain_Secure', 1);
    
    request.onerror = () => reject(request.error);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('keys')) {
        db.createObjectStore('keys', { keyPath: 'userEmail' });
      }
    };
    
    request.onsuccess = (event) => {
      resolve(event.target.result);
    };
  });
}

// Generate RSA key pair
async function generateKeyPair() {
  try {
    const keyPair = await window.crypto.subtle.generateKey(
      {
        name: "RSA-OAEP",
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: "SHA-256",
      },
      true,
      ["encrypt", "decrypt"]
    );

    const publicKey = await window.crypto.subtle.exportKey("spki", keyPair.publicKey);
    const privateKey = await window.crypto.subtle.exportKey("pkcs8", keyPair.privateKey);

    return {
      publicKey: arrayBufferToBase64(publicKey),
      privateKey: arrayBufferToBase64(privateKey),
      keyPair
    };
  } catch (error) {
    console.error("Error generating key pair:", error);
    throw error;
  }
}

// Generate AES key
async function generateAESKey() {
  return await window.crypto.subtle.generateKey(
    {
      name: "AES-GCM",
      length: 256,
    },
    true,
    ["encrypt", "decrypt"]
  );
}

// Encrypt data with AES
async function encryptDataAES(data, aesKey) {
  try {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(JSON.stringify(data));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    
    const encryptedData = await window.crypto.subtle.encrypt(
      { name: "AES-GCM", iv: iv },
      aesKey,
      dataBuffer
    );

    return {
      encrypted: arrayBufferToBase64(encryptedData),
      iv: arrayBufferToBase64(iv)
    };
  } catch (error) {
    console.error("Error encrypting data with AES:", error);
    throw error;
  }
}

// Decrypt data with AES
async function decryptDataAES(encryptedData, iv, aesKey) {
  try {
    const encryptedBuffer = base64ToArrayBuffer(encryptedData);
    const ivBuffer = base64ToArrayBuffer(iv);

    const decryptedData = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: ivBuffer },
      aesKey,
      encryptedBuffer
    );

    const decoder = new TextDecoder();
    return JSON.parse(decoder.decode(decryptedData));
  } catch (error) {
    console.error("Error decrypting data with AES:", error);
    throw error;
  }
}

// Encrypt AES key with RSA
async function encryptAESKeyWithRSA(aesKey, publicKeyString) {
  try {
    const publicKeyBuffer = base64ToArrayBuffer(publicKeyString);
    const publicKey = await window.crypto.subtle.importKey(
      "spki",
      publicKeyBuffer,
      { name: "RSA-OAEP", hash: "SHA-256" },
      true,
      ["encrypt"]
    );

    const exportedAESKey = await window.crypto.subtle.exportKey("raw", aesKey);
    const encryptedAESKey = await window.crypto.subtle.encrypt(
      { name: "RSA-OAEP" },
      publicKey,
      exportedAESKey
    );

    return arrayBufferToBase64(encryptedAESKey);
  } catch (error) {
    console.error("Error encrypting AES key with RSA:", error);
    throw error;
  }
}

// Decrypt AES key with RSA
async function decryptAESKeyWithRSA(encryptedAESKey, privateKeyString) {
  try {
    const privateKeyBuffer = base64ToArrayBuffer(privateKeyString);
    const privateKey = await window.crypto.subtle.importKey(
      "pkcs8",
      privateKeyBuffer,
      { name: "RSA-OAEP", hash: "SHA-256" },
      true,
      ["decrypt"]
    );

    const encryptedKeyBuffer = base64ToArrayBuffer(encryptedAESKey);
    const decryptedAESKeyBuffer = await window.crypto.subtle.decrypt(
      { name: "RSA-OAEP" },
      privateKey,
      encryptedKeyBuffer
    );

    return await window.crypto.subtle.importKey(
      "raw",
      decryptedAESKeyBuffer,
      { name: "AES-GCM", length: 256 },
      true,
      ["encrypt", "decrypt"]
    );
  } catch (error) {
    console.error("Error decrypting AES key with RSA:", error);
    throw error;
  }
}

// Complete encryption flow
async function encryptForRecipient(data, recipientPublicKey) {
  try {
    const aesKey = await generateAESKey();
    const { encrypted, iv } = await encryptDataAES(data, aesKey);
    const encryptedKey = await encryptAESKeyWithRSA(aesKey, recipientPublicKey);
    
    return {
      encrypted_data: encrypted,
      encrypted_key: encryptedKey,
      iv: iv,
      version: 1
    };
  } catch (error) {
    console.error("Error in encryption flow:", error);
    throw error;
  }
}

// Complete decryption flow
async function decryptFromSender(encryptedPayload, privateKeyString) {
  try {
    const { encrypted_data, encrypted_key, iv } = encryptedPayload;
    const aesKey = await decryptAESKeyWithRSA(encrypted_key, privateKeyString);
    const data = await decryptDataAES(encrypted_data, iv, aesKey);
    return data;
  } catch (error) {
    console.error("Error in decryption flow:", error);
    throw error;
  }
}

// Store private key in IndexedDB
async function storePrivateKey(userEmail, privateKey) {
  try {
    const db = await openDatabase();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['keys'], 'readwrite');
      const store = transaction.objectStore('keys');
      const request = store.put({ userEmail, privateKey, timestamp: Date.now() });
      
      transaction.oncomplete = () => {
        db.close();
        resolve();
      };
      
      transaction.onerror = () => {
        db.close();
        reject(transaction.error);
      };
      
      request.onerror = () => {
        db.close();
        reject(request.error);
      };
    });
  } catch (error) {
    console.error("Error storing private key:", error);
    throw error;
  }
}

// Retrieve private key from IndexedDB
async function retrievePrivateKey(userEmail) {
  try {
    const db = await openDatabase();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['keys'], 'readonly');
      const store = transaction.objectStore('keys');
      const request = store.get(userEmail);
      
      request.onsuccess = () => {
        db.close();
        resolve(request.result ? request.result.privateKey : null);
      };
      
      request.onerror = () => {
        db.close();
        reject(request.error);
      };
      
      transaction.onerror = () => {
        db.close();
        reject(transaction.error);
      };
    });
  } catch (error) {
    console.error("Error retrieving private key:", error);
    return null; // Return null instead of throwing to allow graceful degradation
  }
}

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

      const storedPrivateKey = await retrievePrivateKey(userEmail);
      
      if (storedPrivateKey) {
        setPrivateKey(storedPrivateKey);
        
        const keys = await base44.entities.UserEncryptionKey.filter({ user_email: userEmail });
        if (keys && keys[0]) {
          setPublicKey(keys[0].public_key);
          setIsInitialized(true);
        }
      } else {
        const { publicKey: newPublicKey, privateKey: newPrivateKey } = await generateKeyPair();
        
        await storePrivateKey(userEmail, newPrivateKey);
        setPrivateKey(newPrivateKey);
        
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
      return keys && keys[0] ? keys[0].public_key : null;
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