// testing that both services work.

import llm from "./llm.js";
import searchTool from "./search.js";

async function testServices() {
    try {
        console.log("Testing LLM...");

        const modelResponse = await llm.invoke("Explain backend development in one sentence.");

        console.log("LLM Response:", modelResponse.text);

        const searchResponse = await searchTool.invoke("Recent backend developer job requirements for freshers in India");

        console.log("Search Response:", searchResponse.text);
    }
    catch (error) {
        console.error("Error:", error.message);
    }
}

testServices();