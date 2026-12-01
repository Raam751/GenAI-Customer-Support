
import express from "express";
import agent from "./agent.js";
import searchTool from "./search.js";
import { buildPrompt } from "./prompt.js";

const app = express();

app.use(express.json());

// Helper function to validate strings
function isValidString(value) {
    return typeof value === "string" && value.trim() !== "";
}

// Extract URLs from actual Tavily tool results
function getRetrievedUrls(messages) {
    const urls = new Set();

    for (const message of messages) {
        if (
            message.type !== "tool" ||
            message.name !== searchTool.name ||
            message.status === "error"
        ) {
            continue;
        }

        try {
            const data = typeof message.content === "string"
                ? JSON.parse(message.content)
                : message.content;

            if (Array.isArray(data?.results)) {
                for (const result of data.results) {
                    if (
                        typeof result.url === "string" &&
                        /^https?:\/\//.test(result.url) &&
                        isValidString(result.content)
                    ) {
                        urls.add(result.url);
                    }
                }
            }
        } catch {
            // Ignore malformed search results
        }
    }

    return urls;
}

app.get("/", (req, res) => {
    res.send("AI Career Research Assistant is running");
});

app.post("/career/analyze", async (req, res) => {

    const {
        targetRole,
        currentSkills,
        experienceLevel,
        location,
        weeksAvailable = 4
    } = req.body ?? {};

    // Validate required string fields
    if (
        !isValidString(targetRole) ||
        !isValidString(experienceLevel) ||
        !isValidString(location)
    ) {
        return res.status(400).json({
            error: "targetRole, experienceLevel and location must be non-empty strings."
        });
    }

    // Validate skills array
    if (
        !Array.isArray(currentSkills) ||
        !currentSkills.every(isValidString)
    ) {
        return res.status(400).json({
            error: "currentSkills must be an array of non-empty strings."
        });
    }

    // Validate optional weeksAvailable
    if (
        !Number.isInteger(weeksAvailable) ||
        weeksAvailable < 1 ||
        weeksAvailable > 52
    ) {
        return res.status(400).json({
            error: "weeksAvailable must be an integer between 1 and 52."
        });
    }

    try {
        const prompt = buildPrompt(
            targetRole.trim(),
            currentSkills.map(skill => skill.trim()),
            experienceLevel.trim(),
            location.trim(),
            weeksAvailable
        );

        console.log("Calling career research agent...");

        const result = await agent.invoke({
            messages: [
                {
                    role: "user",
                    content: prompt
                }
            ]
        }, {
            recursionLimit: 20
        });

        // Inspect the agent execution sequence
        for (const message of result.messages) {
            console.log("Message type:", message.type);

            if (message.tool_calls?.length) {
                console.log(
                    "Tools requested:",
                    message.tool_calls.map(call => call.name)
                );
            }

            if (message.type === "tool") {
                console.log("Tool executed:", message.name);
            }
        }

        // Verify that search returned actual evidence
        const retrievedUrls = getRetrievedUrls(result.messages);

        console.log("Retrieved sources:", retrievedUrls.size);

        if (retrievedUrls.size === 0) {
            return res.status(502).json({
                error: "Search failed or insufficient research evidence was retrieved."
            });
        }

        // Extract the final AI message
        const finalMessage = result.messages.at(-1);// Unlike llm.invoke(), the agent returns a state containing the sequence of messages exchanged during execution.

        if (finalMessage?.type !== "ai") {
            return res.status(502).json({
                error: "Agent did not return a final answer."
            });
        }

        const response = finalMessage.text;

        // Validate final text
        if (!isValidString(response)) {
            return res.status(502).json({
                error: "Agent returned an empty response."
            });
        }

        // Verify that cited URLs came from search results
        const citedUrls =
            response.match(/https?:\/\/[^\s<>"`)\]]+/g) ?? [];

        const unsupportedUrl = citedUrls.some(url =>
            !retrievedUrls.has(url.replace(/[.,;!?]+$/, ""))
        );

        if (citedUrls.length === 0 || unsupportedUrl) {
            return res.status(502).json({
                error: "The agent response contains missing or unverified sources."
            });
        }

        return res.status(200).json({
            response: response.trim()
        });

    } catch (error) {
        console.error("Error name:", error.name);
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);
    
        return res.status(502).json({
            error: "Failed to generate career analysis due to a model or search error."
        });
    }
});

const PORT = process.env.PORT || 3002;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
