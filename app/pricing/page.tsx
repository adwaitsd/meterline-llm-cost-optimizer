"use client";

import { useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { MODEL_CATALOG, PRICING_CHECKED } from "@/lib/pricing";
import type { Provider } from "@/types/workload";

const PROVIDERS: Array<Provider | "All"> = ["All", "OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Groq"];

export default function PricingPage() {
  const [selectedProvider, setSelectedProvider] = useState<Provider | "All">("All");
  const models = selectedProvider === "All"
    ? MODEL_CATALOG
    : MODEL_CATALOG.filter((m) => m.provider === selectedProvider);

  return (
    <main className="page-shell">
      <SiteHeader alwaysScrolled />

      <section className="advisory-band">
        <div className="band-header">
          <p className="eyebrow">RATE CARD CATALOG · CHECKED {PRICING_CHECKED}</p>
          <h1>Published API Pricing</h1>
          <p>All {MODEL_CATALOG.length} priced model and mode options across six providers, in USD per 1M tokens.</p>
        </div>

        <div className="pill-group" style={{ marginBottom: "28px" }}>
          {PROVIDERS.map((p) => (
            <button
              key={p}
              type="button"
              className={`pill-option ${selectedProvider === p ? "is-active" : ""}`}
              onClick={() => setSelectedProvider(p)}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="alternatives-table-wrap">
          <table className="alternatives-table">
            <thead>
              <tr>
                <th>Provider</th>
                <th>Model</th>
                <th>Tier</th>
                <th>Input / 1M</th>
                <th>Output / 1M</th>
                <th>Cache Read / 1M</th>
                <th>Batch Discount</th>
              </tr>
            </thead>
            <tbody>
              {models.map((m) => {
                const tier = m.taskTiers.chat ?? m.taskTiers.classification ?? "balanced";
                return (
                  <tr key={m.id}>
                    <td>{m.provider}</td>
                    <td><strong>{m.name}</strong></td>
                    <td><span className={`tier tier-${tier}`}>{tier}</span></td>
                    <td>${m.inputPerMillion.toFixed(2)}</td>
                    <td>${m.outputPerMillion.toFixed(2)}</td>
                    <td>{m.cacheReadPerMillion !== undefined ? `$${m.cacheReadPerMillion.toFixed(2)}` : "—"}</td>
                    <td>{m.batchDiscount > 0 ? `${Math.round(m.batchDiscount * 100)}%` : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
