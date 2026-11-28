import ai from "./gemini.js";


async function testGemini() {
    console.log("API key exists:", !!process.env.GEMINI_API_KEY);
    console.log("Model:", process.env.GEMINI_MODEL);
    console.log("Sending request to Gemini...");

    try {
        const response = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL,
            contents: "Hello, Gemini! Can you make a simple poem about the beauty of nature?",
        });

        console.log("Response received!");
        console.log(response.text);

    } catch (error) {
        console.error("Error:", error.message);
    }
}

testGemini();
