// this sets up google gemini using langchain's ChatGoogle class.
// without langchain, you would have to set up the API key and model manually, but langchain simplifies this process by providing a wrapper around the Google Gemini API. 
// It reads the API key and model from environment variables and throws an error if they are missing. It also sets the temperature and maxRetries for the model.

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
});

export default llm;

// without langchain you would do like this:
// import axios from "axios";

// axios is a popular HTTP client for making requests to APIs. 
// In this case, you would use it to make requests to the Google Gemini API directly. You would need to set up the API key and model manually, and handle any errors that may occur during the request.

// const apiKey = process.env.GEMINI_API_KEY;
// const model = process.env.GEMINI_MODEL;

// if (!apiKey) {
//     throw new Error("API key is missing");
// }

// if (!model) {
//     throw new Error("Model is missing");
// }

// const llm = axios.create({
//     baseURL: "https://api.google.com/gemini",
//     headers: {
//         "Authorization": `Bearer ${apiKey}`,
//         "Content-Type": "application/json"
//     },
//     params: {
//         model: model,
//         temperature: 0.3,
//         maxRetries: 1
//     }
// });

// export default llm;

