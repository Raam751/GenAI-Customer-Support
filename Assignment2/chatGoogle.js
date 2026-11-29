import { ChatGoogle } from "@langchain/google";

const chat = new ChatGoogle({
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    apiKey: process.env.GEMINI_API_KEY,
    temperature: 0.7,
    maxOutputTokens: 1024,
    topP: 0.8,
    topK: 40,
    timeout: 15000,
    retryOptions: {
        attempts: 1
    }
});

export default chat;