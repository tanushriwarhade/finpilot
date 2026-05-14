import express from "express";
import { model } from "../services/gemini.js";

const router = express.Router();

router.post("/analyze", async (req, res) => {
  try {
    const { input } = req.body;

    if (!input) {
      return res.status(400).json({ error: "Input is required" });
    }

    const prompt = `
You are a smart financial assistant.

User data:
${input}

Give:
1. Spending insights
2. Warnings
3. Savings suggestions
Keep it simple and practical.
`;

    const result = await model.generateContent(prompt);

    const response = await result.response;
    const text = response.text();

    if (!text) {
      return res.status(500).json({ error: "Empty AI response" });
    }

    res.json({ output: text });

  } catch (err) {
    console.error("AI ERROR:", err);

    res.status(500).json({
      error: "AI failed",
      details: err.message || "Unknown error"
    });
  }
});

export default router;