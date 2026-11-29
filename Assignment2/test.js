import test from "node:test";
import llm from "./llm.js";

async function testLLM() {
    try{
        console.log("API key exists:", !!process.env.GEMINI_API_KEY);
        console.log("Model:", process.env.GEMINI_MODEL);
        console.log("Sending request to LLM...");

        const response = await llm.invoke(  // llm.invoke is used to send a request to the LLM model
            "explain Javascript in one sentence."
        );

        console.log(response);
        console.log("Generated text:", response.text);
    }
    catch (error) {
        console.error("Error:", error.message);
    }
}

testLLM();