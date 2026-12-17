# Deployment Guide — AI Projects Showcase

## 1. Environment Variables
Copy `.env.example` to `.env` and fill in:
- `VITE_GEMINI_API_KEY` (from Google AI Studio)
- `VITE_ENCRYPTION_SECRET` (random 32-char string)
- `VITE_FIREBASE_*` (from Firebase Console -> Project Settings -> Web App)

## 2. Deploy to Vercel
1. Push your repository to GitHub (`.env` is ignored via `.gitignore`).
2. Import the repository in **Vercel**.
3. Add all `VITE_*` environment variables in Vercel Project Settings.
4. Build Command: `npm run build` | Output Directory: `dist`.
5. Click **Deploy**.

## 3. Deploy to Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
npm run build
firebase deploy
```
