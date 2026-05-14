import 'dotenv/config';
import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is required');
  }
  return new GoogleGenAI({ apiKey });
};

const parseFinanceText = async (text: string) => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Extract financial details from this text: "${text}". Return as JSON with: amount (number), merchant (string), category (string), type (\"income\" or \"expense\"), date (ISO string). If date is not specified, use current date.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          amount: { type: Type.NUMBER },
          merchant: { type: Type.STRING },
          category: { type: Type.STRING },
          type: { type: Type.STRING, enum: ["income", "expense"] },
          date: { type: Type.STRING }
        },
        required: ["amount", "merchant", "category", "type", "date"]
      }
    }
  });
  return JSON.parse(response.text || "{}");
};

const generateInsights = async (transactions: any[], profile: any) => {
  const ai = getAiClient();
  const dataSummary = transactions.map((t) => `${t.date}: ${t.merchant} - ${t.amount} (${t.type})`).join("\n");
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze these transactions for a user with health score ${profile?.healthScore || 0}:\n${dataSummary}\nProvide 3 concise, actionable financial insights or behavioral patterns. Format: Return a JSON array of strings.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });
  return JSON.parse(response.text || "[]");
};

const predictCashFlow = async (transactions: any[]) => {
  const ai = getAiClient();
  const dataSummary = transactions.map((t) => `${t.date}: ${t.amount} (${t.type})`).join("\n");
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Based on this transaction history:\n${dataSummary}\nPredict total expenses for the next 30 days and the approximate date the user might run out of money if their daily spend continues. Return JSON: { predictedMonthlyExpense: number, survivalDays: number, warningMessage: string }`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          predictedMonthlyExpense: { type: Type.NUMBER },
          survivalDays: { type: Type.NUMBER },
          warningMessage: { type: Type.STRING }
        },
        required: ["predictedMonthlyExpense", "survivalDays", "warningMessage"]
      }
    }
  });
  return JSON.parse(response.text || "{}");
};

const simulateScenario = async (transactions: any[], scenario: string) => {
  const ai = getAiClient();
  const dataSummary = transactions.map((t) => `${t.amount} (${t.type})`).slice(-20).join(", ");
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Current state: Last 20 transactions summary: [${dataSummary}]. Scenario: "${scenario}" Analyze how this purchase or saving plan impacts the user's financial health over the next 6 months. Return JSON: { impactScore: number, summary: string, recommendation: string }`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          impactScore: { type: Type.NUMBER, description: "Scale -10 to +10" },
          summary: { type: Type.STRING },
          recommendation: { type: Type.STRING }
        }
      }
    }
  });
  return JSON.parse(response.text || "{}");
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "FinPilot AI Backend" });
  });

  // Example API route for some generic backend logic if needed
  app.post("/api/echo", (req, res) => {
    res.json({ received: req.body });
  });

  app.post('/api/parse', async (req, res) => {
    try {
      const { text } = req.body;
      if (!text) {
        return res.status(400).json({ error: 'Missing text field' });
      }
      const result = await parseFinanceText(text);
      res.json(result);
    } catch (error) {
      console.error('AI parse error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.post('/api/insights', async (req, res) => {
    try {
      const { transactions, profile } = req.body;
      if (!Array.isArray(transactions)) {
        return res.status(400).json({ error: 'Missing transactions array' });
      }
      const result = await generateInsights(transactions, profile);
      res.json(result);
    } catch (error) {
      console.error('AI insights error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.post('/api/predict', async (req, res) => {
    try {
      const { transactions } = req.body;
      if (!Array.isArray(transactions)) {
        return res.status(400).json({ error: 'Missing transactions array' });
      }
      const result = await predictCashFlow(transactions);
      res.json(result);
    } catch (error) {
      console.error('AI predict error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.post('/api/simulate', async (req, res) => {
    try {
      const { transactions, scenario } = req.body;
      if (!Array.isArray(transactions) || typeof scenario !== 'string') {
        return res.status(400).json({ error: 'Missing transactions array or scenario text' });
      }
      const result = await simulateScenario(transactions, scenario);
      res.json(result);
    } catch (error) {
      console.error('AI simulate error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Error starting server:", err);
});
