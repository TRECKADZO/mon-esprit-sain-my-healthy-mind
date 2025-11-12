/**
 * End-to-End Encryption Utilities
 * Uses Web Crypto API for secure client-side encryption
 */

// Generate RSA key pair for asymmetric encryption
export async function generateKeyPair() {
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

// Generate AES key for symmetric encryption (faster for large data)
export async function generateAESKey() {
  return await window.crypto.subtle.generateKey(
    {
      name: "AES-GCM",
      length: 256,
    },
    true,
    ["encrypt", "decrypt"]
  );
}

// Encrypt data with AES (for actual content)
export async function encryptDataAES(data, aesKey) {
  try {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(JSON.stringify(data));
    
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    
    const encryptedData = await window.crypto.subtle.encrypt(
      {
        name: "AES-GCM",
        iv: iv,
      },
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
export async function decryptDataAES(encryptedData, iv, aesKey) {
  try {
    const encryptedBuffer = base64ToArrayBuffer(encryptedData);
    const ivBuffer = base64ToArrayBuffer(iv);

    const decryptedData = await window.crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: ivBuffer,
      },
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

// Encrypt AES key with RSA public key (for sharing)
export async function encryptAESKeyWithRSA(aesKey, publicKeyString) {
  try {
    const publicKeyBuffer = base64ToArrayBuffer(publicKeyString);
    const publicKey = await window.crypto.subtle.importKey(
      "spki",
      publicKeyBuffer,
      {
        name: "RSA-OAEP",
        hash: "SHA-256",
      },
      true,
      ["encrypt"]
    );

    const exportedAESKey = await window.crypto.subtle.exportKey("raw", aesKey);
    
    const encryptedAESKey = await window.crypto.subtle.encrypt(
      {
        name: "RSA-OAEP",
      },
      publicKey,
      exportedAESKey
    );

    return arrayBufferToBase64(encryptedAESKey);
  } catch (error) {
    console.error("Error encrypting AES key with RSA:", error);
    throw error;
  }
}

// Decrypt AES key with RSA private key
export async function decryptAESKeyWithRSA(encryptedAESKey, privateKeyString) {
  try {
    const privateKeyBuffer = base64ToArrayBuffer(privateKeyString);
    const privateKey = await window.crypto.subtle.importKey(
      "pkcs8",
      privateKeyBuffer,
      {
        name: "RSA-OAEP",
        hash: "SHA-256",
      },
      true,
      ["decrypt"]
    );

    const encryptedKeyBuffer = base64ToArrayBuffer(encryptedAESKey);
    
    const decryptedAESKeyBuffer = await window.crypto.subtle.decrypt(
      {
        name: "RSA-OAEP",
      },
      privateKey,
      encryptedKeyBuffer
    );

    return await window.crypto.subtle.importKey(
      "raw",
      decryptedAESKeyBuffer,
      {
        name: "AES-GCM",
        length: 256,
      },
      true,
      ["encrypt", "decrypt"]
    );
  } catch (error) {
    console.error("Error decrypting AES key with RSA:", error);
    throw error;
  }
}

// Complete encryption flow for sensitive data
export async function encryptForRecipient(data, recipientPublicKey) {
  try {
    // Generate AES key for this message
    const aesKey = await generateAESKey();
    
    // Encrypt data with AES
    const { encrypted, iv } = await encryptDataAES(data, aesKey);
    
    // Encrypt AES key with recipient's public key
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
export async function decryptFromSender(encryptedPayload, privateKeyString) {
  try {
    const { encrypted_data, encrypted_key, iv } = encryptedPayload;
    
    // Decrypt AES key with private key
    const aesKey = await decryptAESKeyWithRSA(encrypted_key, privateKeyString);
    
    // Decrypt data with AES key
    const data = await decryptDataAES(encrypted_data, iv, aesKey);
    
    return data;
  } catch (error) {
    console.error("Error in decryption flow:", error);
    throw error;
  }
}

// Store private key securely in IndexedDB
export async function storePrivateKey(userEmail, privateKey) {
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
      const db = event.target.result;
      const transaction = db.transaction(['keys'], 'readwrite');
      const store = transaction.objectStore('keys');
      
      store.put({ userEmail, privateKey, timestamp: Date.now() });
      
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    };
  });
}

// Retrieve private key from IndexedDB
export async function retrievePrivateKey(userEmail) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('MonEspritSain_Secure', 1);
    
    request.onerror = () => reject(request.error);
    
    request.onsuccess = (event) => {
      const db = event.target.result;
      const transaction = db.transaction(['keys'], 'readonly');
      const store = transaction.objectStore('keys');
      const getRequest = store.get(userEmail);
      
      getRequest.onsuccess = () => {
        if (getRequest.result) {
          resolve(getRequest.result.privateKey);
        } else {
          resolve(null);
        }
      };
      
      getRequest.onerror = () => reject(getRequest.error);
    };
  });
}

// Utility functions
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

// Hash function for verification (not encryption)
export async function hashData(data) {
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', dataBuffer);
  return arrayBufferToBase64(hashBuffer);
}