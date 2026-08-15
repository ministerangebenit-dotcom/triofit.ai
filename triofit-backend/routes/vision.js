import express from "express";
import { analyzeImage } from "../lib/vision.js";
import { supabase } from "../lib/supabase.js";

const router = express.Router();

router.post("/wardrobe-analysis", async (req, res) => {
  try {
    const { session_id, image_base64, lang } = req.body;
    if (!image_base64) return res.status(400).json({ error: "Missing image" });

    const langInstruction = lang === "fr" ? "Répondez entièrement en français." : "Respond entirely in English.";

    const prompt = `You are a personal stylist looking at a photo of someone's wardrobe or clothing collection. ${langInstruction}

Describe:
1. What types of garments and colors you can see
2. The overall style direction (e.g. classic, streetwear, mixed)
3. One gap or opportunity — something missing that would round out the wardrobe
4. One specific piece already visible that's particularly strong

Keep it to 4-5 sentences total, direct and concrete, addressed to the person as "you".`;

    const result = await analyzeImage(image_base64, prompt);

    if (session_id) {
      await supabase.from("messages").insert({
        session_id,
        sender: "admin",
        message: result.text,
        message_type: "text",
      });
    }

    res.json({ analysis: result.text, provider: result.provider });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Wardrobe analysis failed" });
  }
});

router.post("/body-assessment", async (req, res) => {
  try {
    const { session_id, image_base64, lang } = req.body;
    if (!image_base64) return res.status(400).json({ error: "Missing image" });

    const langInstruction = lang === "fr" ? "Répondez entièrement en français." : "Respond entirely in English.";

    const prompt = `You are a personal stylist looking at a full-body photo to give general fit guidance. ${langInstruction}

IMPORTANT: You cannot measure exact body dimensions from a photo — do not state specific numbers (no cm, no inches, no exact sizes). Instead, describe:
1. General body shape/build in stylist language (e.g. "athletic build", "broad shoulders", "lean frame")
2. What cuts and fits tend to work well for that general build
3. One specific styling tip based on what you see

Keep it to 3-4 sentences, direct, addressed to the person as "you". Never claim precise measurements.`;

    const result = await analyzeImage(image_base64, prompt);

    if (session_id) {
      await supabase.from("messages").insert({
        session_id,
        sender: "admin",
        message: result.text,
        message_type: "text",
      });
    }

    res.json({ assessment: result.text, provider: result.provider });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Body assessment failed" });
  }
});

export default router;
