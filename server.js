import dotenv from "dotenv";
dotenv.config({ path: "./.env" });

import express from "express";
import aiRoutes from "./src/routes/ai.js";

const app = express();

// Middleware
app.use(express.json());

// Routes
app.use("/api/ai", aiRoutes);

// Health check
app.get("/", (req, res) => {
  res.send("FinPilot AI Backend Running 🚀");
});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});