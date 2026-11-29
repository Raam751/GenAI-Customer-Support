import dotenv from "dotenv";
import { ChatGoogle} from "@langchain/google";

dotenv.config(); // Load environment variables from .env file

if (!process.env.GEMINI_API_KEY) {
    throw new Error("API key is missing");
}

if (!process.env.GEMINI_MODEL) {
    throw new Error("Model is missing");
}

const llm = new ChatGoogle({
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL,
    temperature: 0.3,
    maxOutputTokens: 1024,
    topP: 0.8,
    topK: 40,
    timeout: 15000,
    retryOptions: {
        attempts: 1
    }
});

export default llm;