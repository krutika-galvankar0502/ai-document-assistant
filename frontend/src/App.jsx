import { useState, useRef } from "react";

const API_BASE = "http://localhost:5001";

export default function App() {
  const [file, setFile] = useState(null);
  const [summary, setSummary] = useState("");
  const [context, setContext] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingAnswer, setLoadingAnswer] = useState(false);
  const [error, setError] = useState("");
  const [chat, setChat] = useState([]);
  const fileRef = useRef();

  async function handleUpload() {
    if (!file) { setError("Please select a PDF file first."); return; }
    setError(""); setLoadingSummary(true); setSummary(""); setChat([]); setContext("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${API_BASE}/summarize`, { method: "POST", body: formData });
      const data = await res.json();
      if (data.error) { setError(data.error); return; }
      setSummary(data.summary);
      setContext(data.text);
    } catch {
      setError("Could not connect to server. Make sure Flask is running on port 5001.");
    } finally {
      setLoadingSummary(false);
    }
  }

  async function handleAsk() {
    if (!question.trim()) return;
    if (!context) { setError("Please upload a PDF first."); return; }
    setError(""); setLoadingAnswer(true);

    const userQ = question;
    setQuestion("");
    setChat(prev => [...prev, { role: "user", text: userQ }]);

    try {
      const res = await fetch(`${API_BASE}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userQ, context })
      });
      const data = await res.json();
      if (data.error) { setError(data.error); return; }
      setChat(prev => [...prev, { role: "assistant", text: data.answer }]);
    } catch {
      setError("Could not connect to server.");
    } finally {
      setLoadingAnswer(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0f1117", fontFamily: "'DM Sans', sans-serif", color: "#e2e8f0", padding: "40px 20px" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700;800&family=DM+Mono&display=swap" rel="stylesheet" />

      <div style={{ maxWidth: 780, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📄</div>
          <h1 style={{ fontSize: 36, fontWeight: 800, margin: "0 0 10px", color: "#fff" }}>AI Document Assistant</h1>
          <p style={{ color: "#7a8aaa", fontSize: 16, margin: 0 }}>Upload a PDF → Get a summary → Ask questions about it</p>
        </div>

        {/* Upload */}
        <div style={{ background: "#1a1f2e", borderRadius: 16, padding: 28, border: "1px solid #2a3a5a", marginBottom: 20 }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: "#7a8aaa", letterSpacing: 1, display: "block", marginBottom: 10 }}>UPLOAD PDF</label>
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <input ref={fileRef} type="file" accept=".pdf" onChange={e => { setFile(e.target.files[0]); setSummary(""); setChat([]); setContext(""); }}
              style={{ flex: 1, padding: "10px 14px", borderRadius: 10, background: "#0f1117", border: "1px solid #2a3a5a", color: "#e2e8f0", fontSize: 14, fontFamily: "inherit" }} />
            <button onClick={handleUpload} disabled={loadingSummary} style={{
              padding: "11px 24px", borderRadius: 10, border: "none", cursor: loadingSummary ? "wait" : "pointer",
              background: loadingSummary ? "#2a3a5a" : "linear-gradient(135deg, #6366f1, #8b5cf6)",
              color: "#fff", fontWeight: 700, fontSize: 14, fontFamily: "inherit"
            }}>
              {loadingSummary ? "Summarising..." : "Summarise"}
            </button>
          </div>
          {file && <p style={{ fontSize: 12, color: "#7a8aaa", margin: "8px 0 0" }}>Selected: {file.name}</p>}
        </div>

        {error && <div style={{ background: "#ff4d6d11", border: "1px solid #ff4d6d33", borderRadius: 10, padding: "12px 16px", color: "#ff4d6d", fontSize: 14, marginBottom: 16 }}>{error}</div>}

        {/* Summary */}
        {summary && (
          <div style={{ background: "#1a1f2e", borderRadius: 16, padding: 24, border: "1px solid #2a3a5a", marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#6366f1", letterSpacing: 1, marginBottom: 12 }}>SUMMARY</div>
            <div style={{ color: "#b0bcd4", fontSize: 14, lineHeight: 1.8, whiteSpace: "pre-wrap" }}>{summary}</div>
          </div>
        )}

        {/* Q&A */}
        {context && (
          <div style={{ background: "#1a1f2e", borderRadius: 16, padding: 24, border: "1px solid #2a3a5a" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#6366f1", letterSpacing: 1, marginBottom: 16 }}>ASK A QUESTION</div>

            {/* Chat history */}
            {chat.length > 0 && (
              <div style={{ marginBottom: 16, maxHeight: 320, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
                {chat.map((msg, i) => (
                  <div key={i} style={{
                    padding: "10px 14px", borderRadius: 10, fontSize: 14, lineHeight: 1.6,
                    background: msg.role === "user" ? "#6366f122" : "#0f1117",
                    border: msg.role === "user" ? "1px solid #6366f133" : "1px solid #2a3a5a",
                    alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                    maxWidth: "85%", color: msg.role === "user" ? "#a5b4fc" : "#b0bcd4"
                  }}>
                    {msg.text}
                  </div>
                ))}
                {loadingAnswer && <div style={{ padding: "10px 14px", borderRadius: 10, fontSize: 14, background: "#0f1117", border: "1px solid #2a3a5a", color: "#7a8aaa", alignSelf: "flex-start" }}>Thinking...</div>}
              </div>
            )}

            <div style={{ display: "flex", gap: 10 }}>
              <input value={question} onChange={e => setQuestion(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleAsk()}
                placeholder="Ask anything about the document..."
                style={{ flex: 1, padding: "12px 16px", borderRadius: 10, background: "#0f1117", border: "1px solid #2a3a5a", color: "#e2e8f0", fontSize: 14, outline: "none", fontFamily: "inherit" }} />
              <button onClick={handleAsk} disabled={loadingAnswer || !question.trim()} style={{
                padding: "12px 20px", borderRadius: 10, border: "none", cursor: "pointer",
                background: "#6366f1", color: "#fff", fontWeight: 700, fontSize: 14, fontFamily: "inherit"
              }}>Ask</button>
            </div>
          </div>
        )}

        <p style={{ textAlign: "center", color: "#2a3a5a", fontSize: 12, marginTop: 32 }}>Built with React + Flask + OpenAI API</p>
      </div>
    </div>
  );
}
