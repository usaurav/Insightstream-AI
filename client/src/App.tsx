import React, { useState } from 'react';
import './App.css';
import { useUploadPdfMutation, useAskQuestionMutation } from './services/ragApi';

export default function App() {
  const [uploadPdf, { isLoading: isUploading, isSuccess: isUploaded }] = useUploadPdfMutation();
  const [askQuestion, { data, isLoading: isAsking }] = useAskQuestionMutation();

  const [question, setQuestion] = useState("");
  const [isComplex, setIsComplex] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFileName(file.name);
      await uploadPdf(file);
    }
  };

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim()) {
      await askQuestion({ question, isComplex });
    }
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <h1 className="brand-title">InsightStream AI</h1>
        <p className="brand-subtitle">The Dynamic RAG Knowledge Hub by Saurav Upadhyay</p>
        <div className="badge-bar">
          <span className="tech-badge">LlamaIndex</span>
          <span className="tech-badge">OpenRouter</span>
          <span className="tech-badge">RTK Query</span>
        </div>
      </header>

      {/* Document Upload Section */}
      <div className="card">
        <h3 className="card-title">📄 1. Upload Context Document</h3>
        <div className="dropzone">
          <input type="file" accept="application/pdf" className="file-input" onChange={handleUpload} />
          <span className="upload-icon">☁️</span>
          <p style={{ margin: "4px 0", fontWeight: 500 }}>
            {selectedFileName ? selectedFileName : "Click or drag a company PDF here"}
          </p>
          <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>PDF files up to 10MB</span>
        </div>

        {isUploading && (
          <div className="status-pill loading">
            ⚡ Parsing, chunking & indexing vector embeddings...
          </div>
        )}
        {isUploaded && (
          <div className="status-pill success">
            ✓ Document indexed and ready for real-time AI search!
          </div>
        )}
      </div>

      {/* Model Selection & Query Section */}
      <div className="card">
        <h3 className="card-title">💬 2. Ask AI Engine</h3>
        
        {/* Model Selection Toggle */}
        <div className="model-toggle-container">
          <div 
            className={`model-option ${!isComplex ? 'active' : ''}`}
            onClick={() => setIsComplex(false)}
          >
            ⚡ GPT-4o-Mini (Fast & Cheaper)
          </div>
          <div 
            className={`model-option ${isComplex ? 'active' : ''}`}
            onClick={() => setIsComplex(true)}
          >
            🧠 GPT-4o (Deep Analysis)
          </div>
        </div>

        <form onSubmit={handleAsk}>
          <textarea
            className="query-textarea"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a specific question about the uploaded document..."
          />
          
          <button type="submit" className="btn-primary" disabled={isAsking || !question.trim()}>
            {isAsking ? "Analyzing Document..." : "Generate Answer"}
          </button>
        </form>

        {/* AI Answer Card */}
        {data && (
          <div className="answer-box">
            <div style={{ fontWeight: 600, color: "var(--accent-blue)", marginBottom: "8px" }}>
              💡 Answer ({isComplex ? "GPT-4o" : "GPT-4o-mini"}):
            </div>
            {data.answer}
          </div>
        )}
      </div>
    </div>
  );
}