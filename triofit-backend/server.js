import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import { supabase } from "./lib/supabase.js";

dotenv.config();

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

// CORS
app.use(cors({ origin: true }));

// Body parsers
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));

// ============================================================
// ROUTES THAT YOUR FRONTEND EXPECTS
// ============================================================

// 1. GET /history/:userId - Get chat history
app.get("/history/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    console.log(`📜 Fetching history for user: ${userId}`);
    
    // TEMPORARY: Return mock history
    res.json({
      success: true,
      history: [
        { role: "user", content: "Hello", timestamp: new Date().toISOString() },
        { role: "assistant", content: "Hi! How can I help?", timestamp: new Date().toISOString() }
      ]
    });
    
  } catch (error) {
    console.error("❌ History error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 2. POST /session - Create or get user session
app.post("/session", async (req, res) => {
  try {
    const { userId, userData } = req.body;
    console.log(`🔐 Session request for user:`, userId);
    
    // TEMPORARY: Return a mock session
    res.json({
      success: true,
      session: {
        userId: userId,
        sessionId: `session_${Date.now()}`,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      }
    });
    
  } catch (error) {
    console.error("❌ Session error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. POST /messages - Send a message and get AI response
app.post("/messages", async (req, res) => {
  try {
    const { message, userId } = req.body;
    console.log(`💬 Message from user ${userId}:`, message);
    
    // TEMPORARY: Return a mock AI response
    res.json({
      success: true,
      response: `I received your message: "${message}". This is a placeholder response.`,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error("❌ Messages error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. POST /extract - Extract information from user input
app.post("/extract", async (req, res) => {
  try {
    const { text, userId } = req.body;
    console.log(`🔍 Extracting from:`, text);
    
    // TEMPORARY: Return mock extraction
    res.json({
      success: true,
      extracted: {
        intent: "general_query",
        entities: [],
        sentiment: "neutral"
      }
    });
    
  } catch (error) {
    console.error("❌ Extract error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 5. POST /api/upload - Upload files
app.post("/api/upload", upload.single("file"), async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: "No file" });

    const path = `chat-images/${Date.now()}_${file.originalname}`;
    const { error: uploadError } = await supabase.storage
      .from("chat-images")
      .upload(path, file.buffer, { contentType: file.mimetype });

    if (uploadError) return res.status(500).json({ error: uploadError.message });

    const { data: urlData } = supabase.storage.from("chat-images").getPublicUrl(path);
    res.json({ url: urlData.publicUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. GET /health - Health check
app.get("/health", (req, res) => res.json({ ok: true, status: "running" }));

// 7. Root endpoint
app.get("/", (req, res) => {
  res.json({
    status: "Triofit AI Backend",
    endpoints: [
      "GET  /health",
      "GET  /history/:userId",
      "POST /session",
      "POST /messages",
      "POST /extract",
      "POST /api/upload"
    ]
  });
});

// ============================================================
// ERROR HANDLING
// ============================================================
app.use((err, req, res, next) => {
  console.error("❌ Server Error:", err);
  res.status(500).json({ 
    success: false, 
    error: err.message,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined
  });
});

// ============================================================
// START SERVER
// ============================================================
const PORT = process.env.PORT || 3001;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Triofit backend running on port ${PORT}`);
  console.log(`📍 Health: http://localhost:${PORT}/health`);
});
