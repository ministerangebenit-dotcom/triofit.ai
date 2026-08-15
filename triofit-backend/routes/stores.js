import express from "express";
import { supabase } from "../lib/supabase.js";
import { chatCompletion } from "../lib/groq.js";
import { hashPassword, verifyPassword } from "../lib/auth.js";

const router = express.Router();

router.post("/store/register", async (req, res) => {
  const { business_name, email, password, city } = req.body;
  if (!business_name || !email || !password) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const { data: existing } = await supabase.from("stores").select("id").eq("email", email).maybeSingle();
  if (existing) return res.status(409).json({ error: "An account with this email already exists" });

  const { data, error } = await supabase
    .from("stores")
    .insert({ business_name, email, password_hash: hashPassword(password), city })
    .select("id, business_name, email, city")
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.post("/store/login", async (req, res) => {
  const { email, password } = req.body;
  const { data: store, error } = await supabase
    .from("stores")
    .select("*")
    .eq("email", email)
    .maybeSingle();

  if (error || !store || !verifyPassword(password, store.password_hash)) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const { password_hash, ...safeStore } = store;
  res.json(safeStore);
});

router.get("/store/:storeId/inventory", async (req, res) => {
  const { data, error } = await supabase
    .from("outfit_templates")
    .select("*")
    .eq("store_owner_id", req.params.storeId)
    .order("created_at", { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.post("/store/:storeId/inventory", async (req, res) => {
  const {
    description, occasion, gender, style_tag, image_url,
    base_confidence, base_authority, base_trust, base_approachability, base_style_fit,
  } = req.body;

  const { data, error } = await supabase
    .from("outfit_templates")
    .insert({
      description, occasion, gender, style_tag, image_url,
      base_confidence, base_authority, base_trust, base_approachability, base_style_fit,
      store_owner_id: req.params.storeId,
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.delete("/store/:storeId/inventory/:templateId", async (req, res) => {
  const { error } = await supabase
    .from("outfit_templates")
    .delete()
    .eq("id", req.params.templateId)
    .eq("store_owner_id", req.params.storeId);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true });
});

router.post("/store/:storeId/style-customer", async (req, res) => {
  try {
    const { storeId } = req.params;
    const { situation, goal, gender } = req.body;

    const { data: inventory, error } = await supabase
      .from("outfit_templates")
      .select("*")
      .eq("store_owner_id", storeId)
      .or(`gender.eq.${gender},gender.is.null`);

    if (error) return res.status(500).json({ error: error.message });
    if (!inventory || inventory.length === 0) {
      return res.json({ suggestion: null, message: "No matching items in this store's inventory yet." });
    }

    const itemList = inventory.map((t, i) => `${i}: ${t.description} (style: ${t.style_tag}, occasion: ${t.occasion})`).join("\n");
    const prompt = `A customer is in the store right now. Their situation: "${situation}". Their goal: "${goal}".

Available items in THIS store's inventory only:
${itemList}

Reply in exactly this format:
INDEX: [number]
REASON: [one sentence on why this fits, addressed to the customer as "you"]`;

    const raw = await chatCompletion([{ role: "user", text: prompt }]);
    const idx = parseInt(raw.match(/INDEX:\s*(\d+)/)?.[1] ?? "0", 10);
    const reason = raw.match(/REASON:\s*(.+)/)?.[1]?.trim() || "";
    const chosen = inventory[idx] || inventory[0];

    res.json({ suggestion: chosen, reason, allInventory: inventory });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Styling failed" });
  }
});

export default router;
