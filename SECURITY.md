# Security Architecture — AI Projects Showcase

## 1. Authentication Security
- **Firebase Auth** (or hashed demo credentials—never plain-text passwords).
- **Password Policy**: Minimum 8 characters, at least 1 number and 1 special character (`validatePassword` in `src/utils/validation.js`).
- **Brute-Force Protection**: Login rate limiter (`checkLoginRateLimit` in `src/utils/security.js`) locks login for 5 minutes after 5 failed attempts.
- **Inactivity Auto-Logout**: Automatically clears session after 30 minutes of inactivity.

## 2. Authorization (RBAC)
- Strict role separation between `CLIENT` and `PUBLISHER` enforced by `ProtectedRoute.jsx`.
- Publishers can only manage/delete their own projects (`publisherId === user.uid`).

## 3. Encryption & Data Privacy
- **AES Encryption**: Sensitive session data in `localStorage` is encrypted using `crypto-js` AES (`src/utils/encryption.js`) with `VITE_ENCRYPTION_SECRET` from `.env`.
- **Phone Number Masking**: Builder WhatsApp numbers are masked in the UI (`+91 98XXXXXX10` via `maskPhoneNumber`) until the client clicks **Contact on WhatsApp**.

## 4. Input & XSS Protection
- All user-submitted text (project titles, descriptions, booking messages, chatbot queries) is sanitized via `sanitizeInput()` in `src/utils/security.js`.

## 5. File Upload Security
- **Strict MIME + Extension Validation**:
  - Images: `JPG`, `PNG`, `WEBP` only, max `5MB`.
  - Videos: `MP4`, `WEBM`, `MOV` only, max `50MB`, max `120 seconds` (verified via HTML5 video metadata).
- **Safe Filenames**: Uploaded files are renamed with `crypto.randomUUID()` to prevent path traversal or executable uploads.

## 6. API Key & Environment Security
- `VITE_GEMINI_API_KEY` and Firebase config are read exclusively from `.env` (`import.meta.env.*`).
- `.env` is listed in `.gitignore` and never committed to GitHub.
