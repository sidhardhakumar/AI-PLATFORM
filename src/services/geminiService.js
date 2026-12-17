import { sanitizeInput } from '../utils/security';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

let lastMessageTimestamp = 0;

function getFallbackResponse(message, { role, currentPath, projectContext }) {
  const q = message.toLowerCase();

  if (q.includes('video') || q.includes('2 min') || q.includes('limit')) {
    return 'Demo videos must be under 2 minutes (120 seconds) and max 50MB in MP4, WEBM, or MOV format. You can also record directly using your camera on the Publish page.';
  }
  if (q.includes('publish') || q.includes('post') || q.includes('upload')) {
    return 'To publish a project: go to Publish Project, fill in basic details, upload 1–5 screenshots (JPG/PNG/WEBP), add a working demo video (<2 mins), and enter your 10-digit WhatsApp number.';
  }
  if (q.includes('book') || q.includes('whatsapp') || q.includes('contact')) {
    return 'To book a project, open any project card, watch the demo video, follow the builder to unlock in-app DM, or click "Contact on WhatsApp" for instant booking.';
  }
  if (currentPath?.includes('/project/') && projectContext) {
    return `You're viewing "${projectContext.title}" (${projectContext.domain}) priced at ₹${Number(
      projectContext.price
    ).toLocaleString('en-IN')} with ${projectContext.deliveryDays} days delivery by ${projectContext.builderName}.`;
  }
  if (role === 'PUBLISHER') {
    return 'I can help you with publishing your AI project, recording a 2-minute demo video, INR pricing, or improving your description. (Add VITE_GEMINI_API_KEY in .env for live Gemini AI answers.)';
  }
  return 'I can help you find the right AI project for your business, compare prices, or guide you on booking via WhatsApp. (Add VITE_GEMINI_API_KEY in .env for live Gemini AI answers.)';
}

export async function askGeminiAssistant({
  userMessage,
  history = [],
  role = 'GUEST',
  currentPath = '/',
  projectContext = null,
}) {
  const now = Date.now();
  if (now - lastMessageTimestamp < 1500) {
    throw new Error('Please wait a moment between messages.');
  }
  lastMessageTimestamp = now;

  const cleanMessage = sanitizeInput(userMessage);
  if (!cleanMessage) {
    throw new Error('Please enter a message.');
  }

  let systemPrompt =
    'You are the intelligent AI Assistant for AI Showcase, a platform where Indian AI builders showcase working AI projects (with demo videos and screenshots) and clients book them directly via WhatsApp or in-app DM. If the user writes in Telugu-English (Tenglish), reply in simple Telugu-English; otherwise reply in clear English.';

  if (role === 'CLIENT') {
    systemPrompt +=
      ' The user is a CLIENT looking for AI projects for their business. Help them find projects, compare INR prices, and book directly.';
  } else if (role === 'PUBLISHER') {
    systemPrompt +=
      ' The user is a PUBLISHER (AI builder). Help them with INR pricing, 2-minute demo video scripts, screenshot tips, and getting clients.';
  }

  if (currentPath?.includes('/project/') && projectContext) {
    systemPrompt += ` Currently viewing project "${projectContext.title}" (${projectContext.domain}, ₹${projectContext.price}, ${projectContext.deliveryDays} days delivery) by ${projectContext.builderName}. Summary: ${projectContext.shortDescription}`;
  }

  if (!GEMINI_API_KEY) {
    return getFallbackResponse(cleanMessage, { role, currentPath, projectContext });
  }

  // Remember last 10 messages for context memory
  const recentHistory = history.slice(-10).map((m) => ({
    role: m.sender === 'user' ? 'user' : 'model',
    parts: [{ text: m.text }],
  }));

  try {
    const res = await fetch(`${GEMINI_ENDPOINT}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [
          ...recentHistory,
          { role: 'user', parts: [{ text: cleanMessage }] },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 300,
        },
      }),
    });

    if (!res.ok) {
      return getFallbackResponse(cleanMessage, { role, currentPath, projectContext });
    }

    const data = await res.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return reply || getFallbackResponse(cleanMessage, { role, currentPath, projectContext });
  } catch {
    return getFallbackResponse(cleanMessage, { role, currentPath, projectContext });
  }
}
