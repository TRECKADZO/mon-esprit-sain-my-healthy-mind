import React from "react";

/**
 * Client-side encryption utility for sensitive data
 * Uses Web Crypto API for end-to-end encryption
 */

const ALGORITHM = {
  name: "AES-GCM",
  length: 256
};

export class ClientEncryption {
  /**
   * Generate encryption key from user password
   */
  static async deriveKey(password, salt) {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      enc.encode(password),
      { name: "PBKDF2" },
      false,
      ["deriveBits", "deriveKey"]
    );

    return crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: salt,
        iterations: 100000,
        hash: "SHA-256"
      },
      keyMaterial,
      ALGORITHM,
      false,
      ["encrypt", "decrypt"]
    );
  }

  /**
   * Encrypt sensitive text
   */
  static async encrypt(text, password) {
    if (!text) return null;
    
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await this.deriveKey(password, salt);
    
    const enc = new TextEncoder();
    const encrypted = await crypto.subtle.encrypt(
      {
        name: "AES-GCM",
        iv: iv
      },
      key,
      enc.encode(text)
    );

    // Combine salt + iv + encrypted data
    const combined = new Uint8Array(salt.length + iv.length + encrypted.byteLength);
    combined.set(salt, 0);
    combined.set(iv, salt.length);
    combined.set(new Uint8Array(encrypted), salt.length + iv.length);

    return btoa(String.fromCharCode(...combined));
  }

  /**
   * Decrypt sensitive text
   */
  static async decrypt(encryptedData, password) {
    if (!encryptedData) return null;

    try {
      const combined = Uint8Array.from(atob(encryptedData), c => c.charCodeAt(0));
      
      const salt = combined.slice(0, 16);
      const iv = combined.slice(16, 28);
      const data = combined.slice(28);
      
      const key = await this.deriveKey(password, salt);
      
      const decrypted = await crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv: iv
        },
        key,
        data
      );

      const dec = new TextDecoder();
      return dec.decode(decrypted);
    } catch (error) {
      console.error("Decryption failed:", error);
      return null;
    }
  }
}

/**
 * Hook for encryption operations
 */
export function useEncryption() {
  const [encryptionKey, setEncryptionKey] = React.useState(null);

  const setupEncryption = React.useCallback(async (userEmail) => {
    // Use user email as base for key (in production, use proper key management)
    const key = await ClientEncryption.deriveKey(userEmail, new TextEncoder().encode("mon-esprit-sain-salt"));
    setEncryptionKey(key);
  }, []);

  const encryptText = React.useCallback(async (text) => {
    if (!encryptionKey) return text;
    return await ClientEncryption.encrypt(text, encryptionKey);
  }, [encryptionKey]);

  const decryptText = React.useCallback(async (encryptedText) => {
    if (!encryptionKey) return encryptedText;
    return await ClientEncryption.decrypt(encryptedText, encryptionKey);
  }, [encryptionKey]);

  return {
    setupEncryption,
    encryptText,
    decryptText,
    isReady: !!encryptionKey
  };
}