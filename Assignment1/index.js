
import express from "express";
import ai from "./gemini.js";
import { buildPrompt } from "./prompt.js";

const app = express();

app.use(express.json());

const allowedTones = ["professional", "friendly", "empathetic"];

app.get("/", (req, res) => {
    res.send("Server is running");
});

app.post("/api/reply", async (req, res) => {

    const { customerName, complaint, tone } = req.body ?? {};

    // Validate input fields
    if (
        typeof customerName !== "string" ||
        customerName.trim() === "" ||
        typeof complaint !== "string" ||
        complaint.trim() === "" ||
        typeof tone !== "string" ||
        tone.trim() === ""
    ) {
        return res.status(400).json({
            error: "Invalid input. Please provide customerName, complaint, and tone as non-empty strings."
        });
    }

    // Validate tone
    if (!allowedTones.includes(tone.trim().toLowerCase())) {
        return res.status(400).json({
            error: `Invalid tone. Allowed tones are: ${allowedTones.join(", ")}`
        });
    }

    // Construct prompt
    const prompt = buildPrompt(
        customerName.trim(),
        complaint.trim(),
        tone.trim().toLowerCase()
    );

    try {
        console.log("Calling Gemini API...");

        const response = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL,
            contents: prompt,
            config: {
                temperature: 0.3
            }
        });

        const reply = response.text;

        if (typeof reply !== "string" || reply.trim() === "") {
            return res.status(502).json({
                error: "Failed to generate customer support reply"
            });
        }

        return res.status(200).json({
            reply: reply.trim()
        });

    } catch (error) {
        console.error("Gemini API failed:", error.status ?? "unknown");

        return res.status(502).json({
            error: "Failed to generate customer support reply"
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
