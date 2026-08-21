import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";

import sessionRoutes from "./routes/session.js";
import messageRoutes from "./routes/messages.js";
import analysisRoutes from "./routes/analysis.js";
import templateRoutes from "./routes/templates.js";
import analyticsRoutes from "./routes/analytics.js";
import storeRoutes from "./routes/stores.js";
import visionRoutes from "./routes/vision.js";
import { supabase } from "./lib/supabase.js";

dotenv.config();

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

// CORS – allow all origins (fine for debugging, you can tighten later)
app.use(cors({ origin: true }));

// Body parsers
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));

// ------------------------------------------------------------
// 1. Mount routes under /api (original behaviour)
// ------------------------------------------------------------
app.use("/api", sessionRoutes);
app.use("/api", messageRoutes);
app.use("/api", analysisRoutes);
app.use("/api", templateRoutes);
app.use("/api", analyticsRoutes);
app.use("/api", storeRoutes);
app.use("/api", visionRoutes);

// ------------------------------------------------------------
// 2. ALSO mount routes at root (no /api) to match frontend calls
//    This makes /messages, /extract, /history/... work.
// ------------------------------------------------------------
app.use("/", sessionRoutes);
app.use("/", messageRoutes);
app.use("/", analysisRoutes);
app.use("/", templateRoutes);
app.use("/", analyticsRoutes);
app.use("/", storeRoutes);
app.use("/", visionRoutes);

// ------------------------------------------------------------
// Upload endpoint (stays under /api because frontend may call it)
// ------------------------------------------------------------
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

// Health check – remains accessible at /health
app.get("/health", (req, res) => res.json({ ok: true }));

// Start server
app.listen(process.env.PORT || 3001, "0.0.0.0", () => {
  console.log("Triofit backend running on port", process.env.PORT || 3001);
});
