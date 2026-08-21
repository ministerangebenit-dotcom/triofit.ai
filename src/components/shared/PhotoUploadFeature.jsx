import { useState, useRef } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import LogoOrb from "./LogoOrb";

const BACKEND = import.meta.env.VITE_BACKEND_URL || "https://triofitai-production-1114.up.railway.app:";

export default function PhotoUploadFeature({ endpoint, title, subtitle, buttonLabel, sessionId, lang, resultLabel }) {
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const fileRef = useRef(null);

  function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  }

  async function submit() {
    if (!preview) return;
    setLoading(true);
    setResult(null);
    try {
      const base64 = preview.split(",")[1];
      const res = await axios.post(`${BACKEND}${endpoint}`, { session_id: sessionId, image_base64: base64, lang });
      setResult(res.data.analysis || res.data.assessment);
    } catch {
      setResult(null);
    }
    setLoading(false);
  }

  return (
    <div style={{ maxWidth: 420, margin: "0 auto", padding: "20px 0" }}>
      <h2 className="font-display" style={{ fontSize: 20, color: "var(--text)", marginBottom: 6 }}>{title}</h2>
      <p style={{ fontSize: 13, color: "var(--text-dim)", marginBottom: 20, lineHeight: 1.6 }}>{subtitle}</p>

      <div
        onClick={() => fileRef.current?.click()}
        style={{
          border: "1.5px dashed var(--border-soft)", borderRadius: 16, padding: preview ? 0 : 40,
          textAlign: "center", cursor: "pointer", marginBottom: 16, overflow: "hidden",
          background: "var(--surface)",
        }}
      >
        {preview ? (
          <img src={preview} alt="Preview" style={{ width: "100%", display: "block", maxHeight: 320, objectFit: "cover" }} />
        ) : (
          <>
            <i className="ti ti-camera" style={{ fontSize: 32, color: "var(--text-dim)", marginBottom: 10, display: "block" }} />
            <span style={{ fontSize: 13, color: "var(--text-dim)" }}>Tap to select a photo</span>
          </>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} />

      <button
        onClick={submit}
        disabled={!preview || loading}
        style={{
          width: "100%", padding: "14px", borderRadius: 50,
          background: preview && !loading ? "var(--gold)" : "var(--surface-2)",
          border: "none", color: preview && !loading ? "#080808" : "var(--text-dim)",
          fontWeight: 700, fontSize: 14, cursor: preview && !loading ? "pointer" : "default",
        }}
      >
        {loading ? "Analyzing..." : buttonLabel}
      </button>

      {loading && (
        <div style={{ display: "flex", justifyContent: "center", padding: 24 }}>
          <LogoOrb size={40} thinking={true} />
        </div>
      )}

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ background: "var(--surface)", border: "1px solid var(--border-soft)", borderRadius: 14, padding: 16, marginTop: 16 }}
        >
          <div style={{ fontSize: 11, letterSpacing: "0.1em", color: "var(--gold)", textTransform: "uppercase", marginBottom: 8, fontWeight: 700 }}>
            {resultLabel}
          </div>
          <p style={{ fontSize: 14, color: "var(--text)", lineHeight: 1.7 }}>{result}</p>
        </motion.div>
      )}
    </div>
  );
}
