
import express from "express";
import agent from "./agent.js";
import { universityTool } from "./tool.js";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.send("AI University Helpdesk Agent is running");
});

app.post("/helpdesk/chat", async (req, res) => {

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
        console.log("Calling university helpdesk agent...");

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

        // Inspect intermediate messages
        for (const message of result.messages) {

            console.log("Message type:", message.type);

            if (message.tool_calls?.length) {
                console.log(
                    "Requested tools:",
                    message.tool_calls.map(call => call.name)
                );
            }

            if (message.type === "tool") {
                console.log("Tool result:", message.name);
            }
        }

        // Verify successful tool execution
        const toolMessages = result.messages.filter(
            message =>
                message.type === "tool" &&
                message.name === universityTool.name &&
                message.status !== "error"
        );

        if (toolMessages.length === 0) {
            return res.status(502).json({
                error: "Unable to retrieve university information."
            });
        }

        // Extract final AI message
        const finalMessage = result.messages.at(-1);

        if (
            finalMessage?.type !== "ai" ||
            finalMessage.tool_calls?.length
        ) {
            return res.status(502).json({
                error: "Failed to generate helpdesk response."
            });
        }

        const response = finalMessage.text;

        // Validate final response
        if (
            typeof response !== "string" ||
            response.trim() === ""
        ) {
            return res.status(502).json({
                error: "Failed to generate helpdesk response."
            });
        }

        return res.status(200).json({
            response: response.trim()
        });

    } catch (error) {

        console.error("Helpdesk error:", error.name);

        return res.status(502).json({
            error: "Failed to generate helpdesk response."
        });
    }
});

const PORT = process.env.PORT || 3003;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
