import { ChatGoogle } from "@langchain/google";
import dotenv from "dotenv";

dotenv.config();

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
    maxRetries: 1
})

export default llm;