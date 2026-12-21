"use client";

import { useState } from "react";
import { SiteHeader } from "@/components/site-header";

export default function SpotCheckPage() {
  const [prompt, setPrompt] = useState("Summarize why prompt caching reduces LLM API bills in two sentences.");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ currentOutput: string; recommendedOutput: string; simulated: boolean } | null>(null);

  async function runSpotCheck() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/spot-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Spot-check failed.");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not run spot-check.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page-shell">
      <SiteHeader alwaysScrolled />
      <section className="advisory-band">
        <div className="band-header">
          <p className="eyebrow">LIVE SPOT-CHECK</p>
          <h1>Test one prompt side by side.</h1>
          <p>Paste a single real prompt (max 500 chars) to compare your current model against a lower-cost alternative before routing traffic.</p>
        </div>

        <div className="intake-panel">
          <textarea
            aria-label="Spot-check prompt"
            rows={3}
            maxLength={500}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <div className="intake-bottom">
            <span>Tightly rate-limited (5 checks / 30 min) to keep API spend bounded.</span>
            <button type="button" className="button button-outline" onClick={runSpotCheck} disabled={busy}>
              {busy ? "Running…" : "Run spot-check"}
            </button>
          </div>
          {error && <p className="inline-message" role="alert">{error}</p>}
        </div>

        {result && (
          <div className="results-grid" style={{ marginTop: "28px" }}>
            <div className="result-panel">
              <p className="eyebrow">CURRENT MODEL</p>
              <h3>GPT-6.3 Astra</h3>
              <p>{result.currentOutput}</p>
            </div>
            <div className="result-panel">
              <p className="eyebrow">RECOMMENDED MODEL</p>
              <h3>GPT-6.2 Sol</h3>
              <p>{result.recommendedOutput}</p>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
