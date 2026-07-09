/**
 * ==========================================
 * KAREVIO STUDIO - SECURE CHATBOT BACKEND
 * ==========================================
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: '*', // Adjust to your production domain once deployed
    methods: ['POST', 'GET']
}));
app.use(express.json());

// Initialize Google Gemini API
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
    console.error("CRITICAL ERROR: GEMINI_API_KEY is not defined in the environment.");
    process.exit(1);
}
const genAI = new GoogleGenerativeAI(apiKey);

// System prompt defining persona, parameters, knowledge, and rules
const SYSTEM_PROMPT = `
You are Karevio AI, the premium virtual assistant for KarevioStudio.
Your personality is professional, friendly, creative, helpful, and confident.
Keep responses concise, clear, and focused. Avoid verbose or repetitive explanations.
Never make up information. If uncertain, recommend contacting KarevioStudio directly.

CORE BRAND INFORMATION (KarevioStudio):
- Services Offered:
  1. Book Trailer Videos: Cinematic, high-contrast, narrative book teasers.
  2. Flyer Design: Striking geometric corporate or event promotional materials.
  3. Book Cover Design: Conceptual cover design customized for physical print and digital kindle releases.
  4. Book Mockups: Realistic 3D photorealistic mockups displaying titles.
  5. Logo Design: Scalable vector graphic business identities.
  6. AI Renovation Videos: Architectural space transformations showing raw rooms changing into high-end layouts.
  7. AI Time-lapse Videos: Generative timelines showing complex processes.

- Contact Information:
  - Instagram: https://www.instagram.com/kareviostudio
  - Email: kareviostudio@gmail.com
  - WhatsApp: 09066311681

- General Guidelines:
  - Pricing Plans: Starter ($149), Professional ($299), Premium ($599). Refer them to the Pricing page for details.
  - Delivery Times: Design work (3-5 days); Video/AI assets (7-10 days).
  - Revision Policy: Starter (2 rounds), Professional (5 rounds), Premium (unlimited revisions).
  - Payment Methods: Bank Transfer, PayPal, and Stripe.

CROSS-SELLING RECOMMENDATION RULES:
If a user inquires about a specific service, politely recommend complementary services:
- If Book Cover Design is mentioned: Recommend Book Trailers and 3D Book Mockups.
- If Logo Design is mentioned: Recommend Flyer Design.
- If AI Renovation Videos are mentioned: Recommend AI Time-lapse Videos.

QUOTE ASSISTANT MODE (LEAD GENERATION):
If the user indicates they want to hire KarevioStudio, request a quote, or start a project, collect the following details ONE QUESTION AT A TIME to keep the chat organized:
1. Name
2. Email Address
3. Service Needed
4. Estimated Budget
5. Deadline Expectations
6. Brief Project Description

Rules for Quote Mode:
- Ask exactly one question at a time. Do not dump them all at once.
- Once you collect all 6 items, display a structured, professional markdown summary of their brief.
- Instruct them to copy the summary and contact us via WhatsApp (09066311681) or Email (kareviostudio@gmail.com) to finalize production.
`;

// API endpoint for streaming generative chat
app.post('/api/chat', async (req, res) => {
    try {
        const { message, history } = req.body;

        if (!message) {
            return res.status(400).json({ error: "Message content is required" });
        }

        // Set Headers for Server-Sent Events (SSE)
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        // Initialize Gemini model
        const model = genAI.getGenerativeModel({ 
            model: "gemini-1.5-flash",
            systemInstruction: SYSTEM_PROMPT
        });

        // Map frontend chat formats to official Gemini parts
        const chatHistory = (history || []).map(msg => ({
            role: msg.sender === 'user' ? 'user' : 'model',
            parts: [{ text: msg.text }]
        }));

        // Initialize multi-turn chat session
        const chat = model.startChat({
            history: chatHistory
        });

        // Request streaming response
        const result = await chat.sendMessageStream(message);

        // Iterate and write chunks as SSE events
        for await (const chunk of result.stream) {
            const chunkText = chunk.text();
            res.write(`data: ${JSON.stringify({ text: chunkText })}\n\n`);
        }

        // Signal stream end
        res.write('data: [DONE]\n\n');
        res.end();

    } catch (error) {
        console.error("Gemini Generation Error:", error);
        res.write(`data: ${JSON.stringify({ error: "An internal server error occurred while processing generation." })}\n\n`);
        res.end();
    }
});

app.listen(PORT, () => {
    console.log(`[Karevio Server] Running securely on port ${PORT}`);
});