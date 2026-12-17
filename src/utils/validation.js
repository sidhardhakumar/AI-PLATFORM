export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_REGEX = /^[6-9]\d{9}$/;

/**
 * Password must be at least 8 chars, include 1 number and 1 special character.
 */
export function validatePassword(password) {
  const checks = {
    minLength: password.length >= 8,
    hasNumber: /\d/.test(password),
    hasSpecial: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
  };
  const score = Object.values(checks).filter(Boolean).length;
  return {
    isValid: checks.minLength && checks.hasNumber && checks.hasSpecial,
    checks,
    score, // 0 to 3
    label: score === 3 ? 'Strong' : score === 2 ? 'Medium' : 'Weak',
  };
}

export function validateEmail(email) {
  return EMAIL_REGEX.test((email || '').trim());
}

export function validateIndianPhone(phone) {
  const digits = (phone || '').replace(/\D/g, '');
  return PHONE_REGEX.test(digits);
}

/**
 * Validates image file: JPG, PNG, WEBP only, max 5MB.
 */
export function validateImageFile(file) {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB

  const name = (file.name || '').toLowerCase();
  const hasValidExt = allowedExts.some((ext) => name.endsWith(ext));

  if (!allowedTypes.includes(file.type) && !hasValidExt) {
    return { valid: false, error: 'Only JPG, PNG, or WEBP images are allowed.' };
  }
  if (file.size > maxSize) {
    return { valid: false, error: 'Image must be under 5MB.' };
  }
  return { valid: true, error: null };
}

/**
 * Validates video file: MP4, WEBM, MOV only, max 50MB.
 */
export function validateVideoFile(file) {
  const allowedTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
  const allowedExts = ['.mp4', '.webm', '.mov'];
  const maxSize = 50 * 1024 * 1024; // 50MB

  const name = (file.name || '').toLowerCase();
  const hasValidExt = allowedExts.some((ext) => name.endsWith(ext));

  if (!allowedTypes.includes(file.type) && !hasValidExt) {
    return { valid: false, error: 'Only MP4, WEBM, or MOV videos are allowed.' };
  }
  if (file.size > maxSize) {
    return { valid: false, error: 'Video must be under 50MB.' };
  }
  return { valid: true, error: null };
}

/**
 * Reads video duration in seconds using HTML5 video metadata.
 */
export function getVideoDuration(fileOrBlob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(fileOrBlob);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(video.duration);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read video metadata.'));
    };
    video.src = url;
  });
}
