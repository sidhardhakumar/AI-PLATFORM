import CryptoJS from 'crypto-js';

const SECRET_KEY =
  import.meta.env.VITE_ENCRYPTION_SECRET || 'ai-showcase-fallback-aes-key-2026';

/**
 * Encrypts a JSON-serializable value using AES before storing in localStorage.
 */
export function encryptData(data) {
  try {
    const json = JSON.stringify(data);
    return CryptoJS.AES.encrypt(json, SECRET_KEY).toString();
  } catch {
    return null;
  }
}

/**
 * Decrypts an AES-encrypted string back into its original JS value.
 */
export function decryptData(cipherText) {
  try {
    if (!cipherText) return null;
    const bytes = CryptoJS.AES.decrypt(cipherText, SECRET_KEY);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);
    if (!decrypted) return null;
    return JSON.parse(decrypted);
  } catch {
    return null;
  }
}

export function setEncryptedItem(key, value) {
  const encrypted = encryptData(value);
  if (encrypted) {
    localStorage.setItem(key, encrypted);
  }
}

export function getEncryptedItem(key) {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  return decryptData(raw);
}
