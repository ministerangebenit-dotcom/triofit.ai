import { useState } from "react";
import { useNavigate } from "react-router-dom";
import LangToggle from "../components/shared/LangToggle";
import PhotoUploadFeature from "../components/shared/PhotoUploadFeature";
import { useLang, t } from "../lib/i18n";

export default function BodyAssessment() {
  const navigate = useNavigate();
  const [lang, setLangState] = useState(useLang());
  const s = t(lang);
  const sessionId = localStorage.getItem("tf_session");

  return (
    <div className="h-screen overflow-y-auto px-6 py-8" style={{ background: "var(--bg)" }}>
      <LangToggle lang={lang} onChange={setLangState} />
      <button
        onClick={() => navigate(-1)}
        style={{ background: "transparent", border: "none", color: "var(--text-dim)", fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, marginBottom: 24 }}
      >
        <i className="ti ti-arrow-left" style={{ fontSize: 16 }} /> {s.backLabel}
      </button>

      <PhotoUploadFeature
        endpoint="/body-assessment"
        title={s.bodyTitle}
        subtitle={s.bodySubtitle}
        buttonLabel={s.bodyButton}
        resultLabel={s.bodyResultLabel}
        sessionId={sessionId}
        lang={lang}
      />
    </div>
  );
}
