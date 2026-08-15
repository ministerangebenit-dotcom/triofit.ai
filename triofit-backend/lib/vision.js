import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

async function tryGroqVision(imageBase64, prompt) {
  const res = await axios.post(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      model: "llama-3.2-11b-vision-preview",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            { type: "image_url", image_url: { url: `data:image/jpeg;base64,${imageBase64}` } },
          ],
        },
      ],
      max_tokens: 500,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      timeout: 30000,
    }
  );
  return res.data?.choices?.[0]?.message?.content;
}

async function tryGeminiVision(imageBase64, prompt) {
  const res = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      contents: [
        {
          parts: [
            { text: prompt },
            { inline_data: { mime_type: "image/jpeg", data: imageBase64 } },
          ],
        },
      ],
    },
    { headers: { "Content-Type": "application/json" }, timeout: 30000 }
  );
  return res.data?.candidates?.[0]?.content?.parts?.[0]?.text;
}

export async function analyzeImage(imageBase64, prompt) {
  try {
    const result = await tryGroqVision(imageBase64, prompt);
    if (result) return { text: result, provider: "groq" };
  } catch (err) {
    console.error("Groq vision failed, falling back to Gemini:", err.response?.data || err.message);
  }

  if (!process.env.GEMINI_API_KEY) {
    throw new Error("No vision provider available — Groq failed and no Gemini key configured.");
  }

  const result = await tryGeminiVision(imageBase64, prompt);
  return { text: result, provider: "gemini" };
}
