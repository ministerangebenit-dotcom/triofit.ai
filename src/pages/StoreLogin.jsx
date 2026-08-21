import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const BACKEND = import.meta.env.VITE_BACKEND_URL || "https://triofitai-production-1114.up.railway.app";

export default function StoreLogin() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ business_name: "", email: "", password: "", city: "" });
  const [error, setError] = useState("");

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function submit() {
    setError("");
    try {
      if (mode === "login") {
        const res = await axios.post(`${BACKEND}/store/login`, { email: form.email, password: form.password });
        localStorage.setItem("tf_store", JSON.stringify(res.data));
        navigate("/store/console");
      } else {
        const res = await axios.post(`${BACKEND}/store/register`, form);
        localStorage.setItem("tf_store", JSON.stringify(res.data));
        navigate("/store/console");
      }
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong.");
    }
  }

  return (
    <div className="h-screen flex flex-col items-center justify-center px-8" style={{ background: "var(--bg)" }}>
      <div style={{ width: "100%", maxWidth: 360 }}>
        <div style={{ fontSize: 11, letterSpacing: "0.18em", color: "var(--gold)", textTransform: "uppercase", marginBottom: 8, textAlign: "center" }}>
          TRIOFIT FOR STORES
        </div>
        <h1 className="font-display" style={{ fontSize: 24, color: "var(--text)", marginBottom: 24, textAlign: "center" }}>
          {mode === "login" ? "Store Login" : "Register Your Store"}
        </h1>

        {mode === "register" && (
          <>
            <input
              placeholder="Business name"
              value={form.business_name}
              onChange={(e) => update("business_name", e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="City"
              value={form.city}
              onChange={(e) => update("city", e.target.value)}
              style={inputStyle}
            />
          </>
        )}

        <input
          placeholder="Email"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          style={inputStyle}
        />
        <input
          placeholder="Password"
          type="password"
          value={form.password}
          onChange={(e) => update("password", e.target.value)}
          style={{ ...inputStyle, marginBottom: 16 }}
        />

        {error && <p style={{ color: "#D85A30", fontSize: 13, marginBottom: 12 }}>{error}</p>}

        <button
          onClick={submit}
          style={{ width: "100%", padding: "14px 24px", borderRadius: 50, background: "var(--gold)", border: "none", color: "#080808", fontWeight: 700, fontSize: 14, cursor: "pointer", marginBottom: 14 }}
        >
          {mode === "login" ? "Log in" : "Create account"}
        </button>

        <button
          onClick={() => setMode(mode === "login" ? "register" : "login")}
          style={{ width: "100%", background: "transparent", border: "none", color: "var(--text-dim)", fontSize: 13, cursor: "pointer" }}
        >
          {mode === "login" ? "New store? Register here" : "Already have an account? Log in"}
        </button>
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%", padding: "14px 18px", background: "var(--surface-2)",
  border: "1.5px solid var(--border-soft)", borderRadius: 12,
  color: "var(--text)", fontSize: 15, outline: "none", marginBottom: 12,
};
