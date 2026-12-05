import express from "express";
import agent from "./agent.js";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.send("AI Smart Expense tracker is running");

});

app.post("/expenses/chat", async (req, res) => {

    const { prompt } = req.body ?? {};

    // validate
    if(typeof prompt !== "string" || prompt.trim() === ""){
        return res.status(400).json({
            error: "prompt must be a non-empty string."
        });
    }

    try {
        console.log("Calling expense tracker agent...");

        // messages here means the conversation history, which can be used to maintain context across multiple turns of the conversation. The agent will use this history to generate more relevant responses based on previous interactions.
        // but only the last 20 messages will be used
        // since recursionLimit is set to 20, it is the context window size for the agent to consider when generating responses.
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

        for(const message of result.messages){
            
            console.log("Message type:", message.type);

            if(message.tool_calls?.length){
                
                for(const call of message.tool_calls){
                    console.log("Tool requested:", call.name);
                    console.log("Tool input:", call.args);
                }
            }

            if(message.type === "tool"){
                console.log("Tool executed:", message.content);
            }
        }

        const successfulToolMessages = result.messages.filter(message => message.type === "tool" && message.content);

        if (successfulToolMessages.length === 0) {
            return res.status(502).json({
                error: "Unable to retrieve expense information."
            });
        }

        const finalMessage = result.messages.at(-1);

        const response = finalMessage.text;

        if (
            typeof response !== "string" ||
            response.trim() === ""
        ) {
            return res.status(502).json({
                error: "Failed to generate expense analysis."
            });
        }

        return res.status(200).json({
            response: response.trim()
        });

    } catch (error) {
        
        console.error("Error during agent invocation:", error);

        return res.status(500).json({
            error: "Internal server error during expense analysis."
        });
    }

});

const PORT = process.env.PORT || 3004;


app.listen(process.env.PORT || 3004, () => {
    console.log(`Server is running on port ${process.env.PORT || 3004}`);
});
