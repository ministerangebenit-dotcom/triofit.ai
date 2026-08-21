import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import LogoOrb from "../components/shared/LogoOrb";

const BACKEND = import.meta.env.VITE_BACKEND_URL || "https://triofitai-production-1114.up.railway.app";

export default function StoreConsole() {
  const navigate = useNavigate();
  const [store, setStore] = useState(null);
  const [tab, setTab] = useState("style");

  const [inventory, setInventory] = useState([]);
  const [newItem, setNewItem] = useState({ description: "", occasion: "A professional interview", gender: "", style_tag: "", image_url: "", base_confidence: 80, base_authority: 80, base_trust: 80, base_approachability: 75, base_style_fit: 80 });

  const [situation, setSituation] = useState("");
  const [goal, setGoal] = useState("authority");
  const [gender, setGender] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("tf_store");
    if (!stored) {
      navigate("/store/login");
      return;
    }
    setStore(JSON.parse(stored));
  }, []);

  useEffect(() => {
    if (store) loadInventory();
  }, [store]);

  async function loadInventory() {
    const res = await axios.get(`${BACKEND}/store/${store.id}/inventory`).catch(() => ({ data: [] }));
    setInventory(res.data || []);
  }

  async function addItem() {
    if (!newItem.description.trim() || !newItem.image_url.trim()) return;
    await axios.post(`${BACKEND}/store/${store.id}/inventory`, newItem);
    setNewItem({ ...newItem, description: "", image_url: "" });
    loadInventory();
  }

  async function deleteItem(id) {
    await axios.delete(`${BACKEND}/store/${store.id}/inventory/${id}`);
    loadInventory();
  }

  async function styleCustomer() {
    if (!situation.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await axios.post(`${BACKEND}/store/${store.id}/style-customer`, { situation, goal, gender });
      setResult(res.data);
    } catch {
      setResult({ suggestion: null, message: "Something went wrong." });
    }
    setLoading(false);
  }

  function logout() {
    localStorage.removeItem("tf_store");
    navigate("/store/login");
  }

  if (!store) return null;

  return (
    <div className="min-h-screen px-6 py-6" style={{ background: "var(--bg)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: "0.14em", color: "var(--gold)", textTransform: "uppercase" }}>TRIOFIT for stores</div>
          <h1 className="font-display" style={{ fontSize: 20, color: "var(--text)" }}>{store.business_name}</h1>
        </div>
        <button onClick={logout} style={{ background: "transparent", border: "1px solid var(--border-soft)", borderRadius: 20, padding: "8px 16px", color: "var(--text-dim)", fontSize: 13, cursor: "pointer" }}>
          Log out
        </button>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        <button onClick={() => setTab("style")} style={tabStyle(tab === "style")}>Style a Customer</button>
        <button onClick={() => setTab("inventory")} style={tabStyle(tab === "inventory")}>Inventory</button>
      </div>

      {tab === "style" && (
        <div style={{ maxWidth: 480 }}>
          <p style={{ fontSize: 13, color: "var(--text-dim)", marginBottom: 16 }}>
            Ask the customer what they need, type it in, and get a recommendation from your own inventory.
          </p>

          <textarea
            value={situation}
            onChange={(e) => setSituation(e.target.value)}
            placeholder="e.g. Customer has a job interview Monday, wants to look sharp but not flashy"
            rows={3}
            style={{ ...inputStyle, resize: "none", marginBottom: 10 }}
          />

          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            <select value={gender} onChange={(e) => setGender(e.target.value)} style={{ ...inputStyle, marginBottom: 0, flex: 1 }}>
              <option value="">Any gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
            <select value={goal} onChange={(e) => setGoal(e.target.value)} style={{ ...inputStyle, marginBottom: 0, flex: 1 }}>
              <option value="job">Job</option>
              <option value="date">Date</option>
              <option value="wealth">Wealth</option>
              <option value="wedding">Wedding</option>
              <option value="authority">Authority</option>
              <option value="brand">Brand</option>
            </select>
          </div>

          <button
            onClick={styleCustomer}
            disabled={loading || !situation.trim()}
            style={{ width: "100%", padding: "14px", borderRadius: 50, background: "var(--gold)", border: "none", color: "#080808", fontWeight: 700, fontSize: 14, cursor: "pointer", marginBottom: 20 }}
          >
            {loading ? "Thinking..." : "Style this customer"}
          </button>

          {loading && (
            <div style={{ display: "flex", justifyContent: "center", padding: 20 }}>
              <LogoOrb size={40} thinking={true} />
            </div>
          )}

          {result && !loading && (
            <div style={{ background: "var(--surface)", border: "1px solid var(--border-soft)", borderRadius: 16, padding: 16 }}>
              {result.suggestion ? (
                <>
                  <img src={result.suggestion.image_url} alt="" style={{ width: "100%", borderRadius: 10, marginBottom: 12 }} />
                  <p style={{ fontSize: 14, color: "var(--text)", marginBottom: 8, fontWeight: 600 }}>{result.suggestion.description}</p>
                  <p style={{ fontSize: 13, color: "var(--text-dim)", lineHeight: 1.6 }}>{result.reason}</p>
                </>
              ) : (
                <p style={{ fontSize: 14, color: "var(--text-dim)" }}>{result.message}</p>
              )}
            </div>
          )}
        </div>
      )}

      {tab === "inventory" && (
        <div>
          <div style={{ background: "var(--surface)", border: "1px solid var(--border-soft)", borderRadius: 16, padding: 20, marginBottom: 24, maxWidth: 420 }}>
            <h3 style={{ fontSize: 14, color: "var(--text)", marginBottom: 14, fontWeight: 600 }}>Add item</h3>
            <input placeholder="Description" value={newItem.description} onChange={(e) => setNewItem({ ...newItem, description: e.target.value })} style={inputStyle} />
            <select value={newItem.occasion} onChange={(e) => setNewItem({ ...newItem, occasion: e.target.value })} style={inputStyle}>
              <option value="A professional interview">Interview</option>
              <option value="An evening out">Evening out</option>
              <option value="A wedding">Wedding</option>
              <option value="Everyday office wear">Office wear</option>
              <option value="A casual event">Casual event</option>
            </select>
            <select value={newItem.gender} onChange={(e) => setNewItem({ ...newItem, gender: e.target.value })} style={inputStyle}>
              <option value="">Any</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
            <input placeholder="Style tag" value={newItem.style_tag} onChange={(e) => setNewItem({ ...newItem, style_tag: e.target.value })} style={inputStyle} />
            <input placeholder="Image URL" value={newItem.image_url} onChange={(e) => setNewItem({ ...newItem, image_url: e.target.value })} style={{ ...inputStyle, marginBottom: 16 }} />
            <button onClick={addItem} style={{ width: "100%", padding: "12px", borderRadius: 50, background: "var(--gold)", border: "none", color: "#080808", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
              Add to inventory
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 12, maxWidth: 700 }}>
            {inventory.map((item) => (
              <div key={item.id} style={{ background: "var(--surface)", border: "1px solid var(--border-soft)", borderRadius: 12, overflow: "hidden" }}>
                <img src={item.image_url} alt="" style={{ width: "100%", aspectRatio: "1", objectFit: "cover" }} />
                <div style={{ padding: 8 }}>
                  <p style={{ fontSize: 11, color: "var(--text-dim)", marginBottom: 6, lineHeight: 1.4 }}>{item.description}</p>
                  <button onClick={() => deleteItem(item.id)} style={{ fontSize: 11, color: "#D85A30", background: "transparent", border: "none", cursor: "pointer" }}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function tabStyle(active) {
  return {
    padding: "9px 18px", borderRadius: 20, fontSize: 13, cursor: "pointer",
    background: active ? "var(--gold)" : "transparent",
    border: active ? "none" : "1px solid var(--border-soft)",
    color: active ? "#080808" : "var(--text-dim)", fontWeight: active ? 700 : 400,
  };
}

const inputStyle = {
  width: "100%", padding: "10px 14px", background: "var(--surface-2)",
  border: "1px solid var(--border-soft)", borderRadius: 10,
  color: "var(--text)", fontSize: 14, outline: "none", marginBottom: 10,
};
