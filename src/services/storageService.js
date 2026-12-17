import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage, isFirebaseConfigured } from './firebase';
import { generateSafeFilename } from '../utils/security';

/**
 * Uploads an image or video file to Firebase Storage (or converts to Data/Object URL in Demo Mode).
 */
export async function uploadMediaFile(file, folder = 'screenshots', onProgress) {
  const safeName = generateSafeFilename(file.name || 'media.bin');

  if (isFirebaseConfigured && storage) {
    const storageRef = ref(storage, `${folder}/${safeName}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    return new Promise((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const pct = Math.round(
            (snapshot.bytesTransferred / snapshot.totalBytes) * 100
          );
          if (onProgress) onProgress(pct);
        },
        (error) => reject(error),
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(url);
        }
      );
    });
  }

  // Demo Mode: simulate upload progress and return Object URL / Data URL
  if (onProgress) {
    onProgress(40);
    await new Promise((r) => setTimeout(r, 150));
    onProgress(100);
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}
