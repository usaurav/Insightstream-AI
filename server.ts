import express from "express";
import multer from "multer";
import dotenv from "dotenv";
import { VectorStoreIndex, Settings } from "llamaindex";
import { OpenAI } from "@llamaindex/openai";
import { SimpleDirectoryReader } from "@llamaindex/readers/directory";
import cors from "cors";

dotenv.config();

const app = express();
app.use(cors({
  origin: "https://insightstream-ai-frontend-vmao.onrender.com"
}));
app.use(express.json());

// Setup Multer to store uploaded files in 'uploads/'
const upload = multer({ dest: "uploads/" });

// In-memory vector store index
let globalIndex: VectorStoreIndex | null = null;

// ==========================================
// STEP 3: PDF Document Ingestion Route
// ==========================================
app.post("/api/upload", upload.single("file"), async (req, res) => {
  try {
    const reader = new SimpleDirectoryReader();
    const documents = await reader.loadData({ directoryPath: "./uploads" });

    // Parse, chunk, and embed documents into a vector index
    globalIndex = await VectorStoreIndex.fromDocuments(documents);

    res.json({ message: "PDF successfully chunked and indexed!" });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ error: "Failed to process PDF" });
  }
});

// ==========================================
// STEP 4: Dynamic OpenRouter Chat Route
// ==========================================
app.post("/api/chat", async (req, res) => {
  const { question, isComplex } = req.body;

  if (!globalIndex) {
    return res.status(400).json({ error: "Please upload a PDF first." });
  }

  // Dynamically configure model based on flag
  Settings.llm = new OpenAI({
    model: isComplex ? "openai/gpt-4o" : "openai/gpt-4o-mini",
    apiKey: process.env.OPENROUTER_API_KEY,
    additionalSessionOptions: {
      baseURL: "https://openrouter.ai/api/v1",
    },
  });

  try {
    const queryEngine = globalIndex.asQueryEngine();
    const response = await queryEngine.query({ query: question });

    res.json({ answer: response.response });
  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({ error: "Failed to query document." });
  }
});

const PORT = process.env.PORT || 3000;
app.get("/", (req, res) => {
  res.send("Backend is running successfully!");
});
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));