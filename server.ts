import { OpenAI, OpenAIEmbedding } from "@llamaindex/openai";
import express from "express";
import multer from "multer";
import dotenv from "dotenv";
import { VectorStoreIndex, Settings } from "llamaindex";
import { SimpleDirectoryReader } from "@llamaindex/readers/directory";
import cors from "cors";

dotenv.config();
if (!process.env.OPENROUTER_API_KEY) {
  throw new Error("OPENROUTER_API_KEY is missing");
}

Settings.embedModel = new OpenAIEmbedding({
  model: "openai/text-embedding-3-small",
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

const app = express();
app.use((req, res, next) => {
  console.log("INCOMING REQUEST:", req.method, req.url);
  next();
});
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
  console.log("PDF UPLOAD ROUTE REACHED");
  console.log("Uploaded file:", req.file?.originalname);
  console.log("File size:", req.file?.size);
  try {
    const reader = new SimpleDirectoryReader();
    const documents = await reader.loadData({ directoryPath: "./uploads" });

    // Parse, chunk, and embed documents into a vector index
    
    console.log("Starting vector indexing...");

    console.time("PDF_INDEXING_TIME");

    globalIndex = await VectorStoreIndex.fromDocuments(documents);

    console.timeEnd("PDF_INDEXING_TIME");

    console.log("Vector indexing completed successfully!");

    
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
  try {
    const { question, isComplex } = req.body;

    if (!question || typeof question !== "string") {
      return res.status(400).json({
        error: "Please enter a valid question."
      });
    }

    if (!globalIndex) {
      return res.status(400).json({
        error: "Please upload a PDF first."
      });
    }

    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({
        error: "OpenRouter API key is missing."
      });
    }

    Settings.llm = new OpenAI({
    model: isComplex ? "openai/gpt-4o" : "openai/gpt-4o-mini",
    apiKey: process.env.OPENROUTER_API_KEY,
    maxTokens: 2048,
    additionalSessionOptions: {
    baseURL: "https://openrouter.ai/api/v1",
  },
});


    const queryEngine = globalIndex.asQueryEngine();
    const response = await queryEngine.query({
      query: question
    });

    return res.json({
      answer: response.response
    });

  } catch (error) {
    console.error("Chat error:", error);

    return res.status(500).json({
      error: "Failed to generate answer. Check backend logs."
    });
  }
});

const PORT = process.env.PORT || 3000;
app.get("/", (req, res) => {
  res.send("Backend is running successfully!");
});
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));