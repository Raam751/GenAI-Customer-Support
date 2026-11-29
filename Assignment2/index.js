import dotenv from "dotenv";
import express from "express";
import { buildPrompt } from "./prompt.js";
import llm from "./llm.js";

const app = express();
app.use(express.json());

dotenv.config();

if (!process.env.GEMINI_API_KEY) {
    throw new Error("API key is missing");
}

app.post("/interview/evaluate", async (req, res) => {
    const {
        topic, 
        difficulty,
        question,
        candidateAnswer,
    } = req.body ?? {};

    // Validate input fields

    if(
        typeof topic !== "string" ||
        topic.trim() === "" ||
        typeof difficulty !== "string" ||
        difficulty.trim() === "" ||
        typeof question !== "string" ||
        question.trim() === "" ||
        typeof candidateAnswer !== "string" ||
        candidateAnswer.trim() === ""
    ) {
        return res.status(400).json({
            error: "Invalid input. Please provide topic, difficulty, question, candidateAnswer as non-empty strings."
        });
    }
    
    // Construct prompt
    const prompt = buildPrompt(
        topic.trim(),
        difficulty.trim(),
        question.trim(),
        candidateAnswer.trim(),
    )
    
    const result = await llm.invoke(prompt);

    const response = result.text;

    if(!response) {
        return res.status(500).json({
            error: "Failed to generate evaluation. Please try again later."
        });
    }

    return res.status(200).json({
        evaluation: response
    });

})

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

