
import express from "express";
import agent from "./agent.js";
import searchTool from "./search.js";

const app = express();

app.use(express.json());

// Extract URLs from actual Tavily search results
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

                for (const item of data.results) {

                    if (
                        typeof item.url === "string" &&
                        /^https?:\/\//.test(item.url) &&
                        typeof item.content === "string" &&
                        item.content.trim()
                    ) {
                        urls.add(item.url);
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
    res.send("AI Shopping Advisor is running");
});

app.post("/shopping/chat", async (req, res) => {

    const { prompt } = req.body ?? {};

    // Validate input
    if (
        typeof prompt !== "string" ||
        prompt.trim() === ""
    ) {
        return res.status(400).json({
            error: "prompt must be a non-empty string."
        });
    }

    try {

        console.log("Calling shopping advisor agent...");

        const result = await agent.invoke(
            {
                messages: [
                    {
                        role: "user",
                        content: prompt.trim()
                    }
                ]
            },
            {
                recursionLimit: 20
            }
        );

        let searchRequested = false;

        // Inspect actual agent execution
        for (const message of result.messages) {

            console.log("Message type:", message.type);

            if (message.tool_calls?.length) {

                for (const call of message.tool_calls) {

                    console.log("Requested tool:", call.name);
                    console.log("Tool arguments:", call.args);

                    if (call.name === searchTool.name) {
                        searchRequested = true;
                    }
                }
            }

            if (message.type === "tool") {

                console.log("Tool completed:", message.name);

                if (message.name === searchTool.name) {
                    searchRequested = true;
                }
            }
        }

        // Extract final AI message
        const finalMessage = result.messages.at(-1);

        if (
            finalMessage?.type !== "ai" ||
            finalMessage.tool_calls?.length
        ) {
            return res.status(502).json({
                error: "Failed to generate shopping advice."
            });
        }

        const response = finalMessage.text;

        // Validate final response
        if (
            typeof response !== "string" ||
            response.trim() === ""
        ) {
            return res.status(502).json({
                error: "Failed to generate shopping advice."
            });
        }

        // Verify external research when search was requested
        const retrievedUrls = getRetrievedUrls(
            result.messages
        );

        const citedUrls =
            response.match(/https?:\/\/[^\s<>"`)\]]+/g) ?? [];

        if (searchRequested) {

            console.log(
                "Retrieved external sources:",
                retrievedUrls.size
            );

            if (retrievedUrls.size === 0) {

                return res.status(502).json({
                    error: "External search failed or insufficient market information was retrieved."
                });
            }

            if (citedUrls.length === 0) {

                return res.status(502).json({
                    error: "The market comparison does not contain verified source links."
                });
            }
        }

        // Reject fabricated or unverified external links
        const hasUnverifiedUrls = citedUrls.some(url =>
            !retrievedUrls.has(
                url.replace(/[.,;!?]+$/, "")
            )
        );

        if (hasUnverifiedUrls) {

            return res.status(502).json({
                error: "The response contains unverified external links."
            });
        }

        return res.status(200).json({
            response: response.trim()
        });

    } catch (error) {

        console.error(
            "Shopping advisor error:",
            error.name
        );

        return res.status(502).json({
            error: "Failed to generate shopping advice due to a model or tool error."
        });
    }
});

const PORT = process.env.PORT || 3005;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
