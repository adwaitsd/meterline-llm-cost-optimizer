"use client";

import { useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { MODEL_CATALOG } from "@/lib/pricing";
import type { WorkloadLine } from "@/types/workload";

const STORAGE_KEY = "meterline-workload-v1";

export default function ImportPage() {
  const router = useRouter();
  const [status, setStatus] = useState("");

  function handleCsvUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || "");
        const rows = text.split(/\r?\n/).map((r) => r.trim()).filter(Boolean);
        if (rows.length < 2) {
          setStatus("CSV must include a header row and at least one data row.");
          return;
        }
        const parsed: WorkloadLine[] = rows.slice(1, 9).map((row, idx) => {
          const cols = row.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
          const name = cols[0] || `Imported workload ${idx + 1}`;
          const requests = Math.max(1, Number(cols[1]) || 10_000);
          const inputTokens = Math.max(1, Number(cols[2]) || 1_200);
          const outputTokens = Math.max(1, Number(cols[3]) || 250);
          const fallbackModel = MODEL_CATALOG[0];
          return {
            id: `csv-${Date.now()}-${idx}`,
            name,
            provider: fallbackModel.provider,
            modelId: fallbackModel.id,
            requestsPerMonth: requests,
            inputTokens,
            outputTokens,
            taskType: "chat",
            qualityRequirement: "balanced",
            repeatedPrefixShare: 0.3,
            batchEligibleShare: 0.2
          };
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        setStatus(`Imported ${parsed.length} workload line(s). Redirecting to calculator…`);
        setTimeout(() => router.push("/#builder"), 600);
      } catch {
        setStatus("Could not parse CSV. Ensure format: name,requests,input_tokens,output_tokens");
      }
    };
    reader.readAsText(file);
  }

  return (
    <main className="page-shell">
      <SiteHeader alwaysScrolled />

      <section className="advisory-band">
        <div className="band-header">
          <p className="eyebrow">USAGE IMPORT</p>
          <h1>Import a usage CSV</h1>
          <p>Upload a CSV exported from your provider console (`name, requests_per_month, input_tokens, output_tokens`) to pre-fill the calculator.</p>
        </div>

        <div className="intake-panel">
          <label htmlFor="csv-file" className="button button-outline" style={{ cursor: "pointer" }}>
            Choose CSV file
          </label>
          <input id="csv-file" type="file" accept=".csv,text/csv" onChange={handleCsvUpload} style={{ display: "none" }} />
          {status && <p className="inline-message" role="status" style={{ marginTop: "16px" }}>{status}</p>}
        </div>
      </section>
    </main>
  );
}
