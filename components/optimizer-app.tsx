"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  CustomCursor,
  FaqAccordion,
  FloatingJumpButton,
  HoldToConfirmButton,
  Magnetic,
  ScrollProgressBar
} from "@/components/motion-primitives";
import { calculateReport } from "@/lib/cost-engine";
import { MODEL_CATALOG, PRICING_CHECKED } from "@/lib/pricing";
import type { CostReport, Provider, TaskType, WorkloadLine } from "@/types/workload";

const STORAGE_KEY = "meterline-workload-v1";
const PROVIDERS: Provider[] = ["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Groq"];
const TASKS: Array<{ value: TaskType; label: string }> = [
  { value: "chat", label: "Chat assistant" },
  { value: "classification", label: "Classification / extraction" },
  { value: "summarisation", label: "Summarisation" },
  { value: "code", label: "Code generation" },
  { value: "rag", label: "RAG / Q&A" },
  { value: "agentic", label: "Agentic / multi-step" }
];

const INITIAL_LINE: WorkloadLine = {
  id: "workload-1",
  name: "Support assistant",
  provider: "OpenAI",
  modelId: "openai-gpt-63-astra",
  requestsPerMonth: 40_000,
  inputTokens: 1_800,
  outputTokens: 320,
  taskType: "chat",
  qualityRequirement: "balanced",
  repeatedPrefixShare: 0.55,
  batchEligibleShare: 0.3
};

function money(value: number, maximumFractionDigits = 2) {
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD", maximumFractionDigits, minimumFractionDigits: 0
  }).format(value);
}

function percent(value: number) {
  return `${Math.round(value * 100)}%`;
}

function newLine(index: number): WorkloadLine {
  return {
    ...INITIAL_LINE,
    id: `workload-${Date.now()}-${index}`,
    name: `Workload ${index}`,
    modelId: "openai-gpt-62-sol",
    requestsPerMonth: 10_000,
    inputTokens: 900,
    outputTokens: 180,
    taskType: "classification",
    qualityRequirement: "cheapest",
    repeatedPrefixShare: 0.15,
    batchEligibleShare: 0.8
  };
}

export default function OptimizerApp() {
  const [lines, setLines] = useState<WorkloadLine[]>([INITIAL_LINE]);
  const [description, setDescription] = useState("");
  const [intakeMessage, setIntakeMessage] = useState("");
  const [intakeBusy, setIntakeBusy] = useState(false);
  const [report, setReport] = useState<CostReport | null>(null);
  const [reportId, setReportId] = useState("");
  const [reportUrl, setReportUrl] = useState("");
  const [reportBusy, setReportBusy] = useState(false);
  const [leadEmail, setLeadEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("prefer-not-to-say");
  const [leadMessage, setLeadMessage] = useState("");
  const [leadBusy, setLeadBusy] = useState(false);
  const [activeTab, setActiveTab] = useState<"builder" | "results">("builder");
  const [isScrolled, setIsScrolled] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return;
      const parsed = JSON.parse(stored) as WorkloadLine[];
      if (Array.isArray(parsed) && parsed.length > 0) setLines(parsed);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [report, lines.length]);

  const totalRequests = useMemo(() => lines.reduce((sum, line) => sum + line.requestsPerMonth, 0), [lines]);

  function updateLine(id: string, patch: Partial<WorkloadLine>) {
    setLines((current) => current.map((line) => line.id === id ? { ...line, ...patch } : line));
    setReport(null);
    setReportId("");
    setReportUrl("");
  }

  function handleModelChange(line: WorkloadLine, modelId: string) {
    const model = MODEL_CATALOG.find((item) => item.id === modelId);
    if (model) updateLine(line.id, { modelId, provider: model.provider, inferredFields: [] });
  }

  function handleAddLine() {
    if (lines.length >= 8) return;
    setLines((current) => [...current, newLine(current.length + 1)]);
    setReport(null);
  }

  function handleRemoveLine(id: string) {
    if (lines.length <= 1) return;
    setLines((current) => current.filter((line) => line.id !== id));
    setReport(null);
  }

  async function handleIntake() {
    setIntakeMessage("");
    if (description.trim().length < 10) {
      setIntakeMessage("Add a little more detail, such as request volume, model and typical prompt size.");
      return;
    }
    setIntakeBusy(true);
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "AI intake is unavailable. Continue with the manual form.");
      const extracted = (data.lines as Array<Omit<WorkloadLine, "id"> & { inferredFields?: string[] }>).map((line, index) => ({
        ...line,
        id: `intake-${Date.now()}-${index}`
      }));
      setLines(extracted);
      setReport(null);
      setReportId("");
      setReportUrl("");
      setIntakeMessage(`Extracted ${extracted.length} workload line(s). Review inferred values before calculating.`);
    } catch (error) {
      setIntakeMessage(error instanceof Error ? `${error.message} Manual entry remains available.` : "AI intake failed. Manual entry remains available.");
    } finally {
      setIntakeBusy(false);
    }
  }

  function handleCalculate() {
    try {
      const nextReport = calculateReport(lines);
      setReportLoading(true);
      setActiveTab("results");
      setReportId("");
      setReportUrl("");
      setLeadMessage("");
      setTimeout(() => {
        setReport(nextReport);
        setReportLoading(false);
        setTimeout(() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" }), 20);
      }, 260);
    } catch (error) {
      setReportLoading(false);
      setIntakeMessage(error instanceof Error ? error.message : "Check the workload values.");
    }
  }

  function handleResetWorkloads() {
    setLines([INITIAL_LINE]);
    setReport(null);
    setReportId("");
    setReportUrl("");
    setIntakeMessage("Workloads reset to the default example.");
  }

  async function ensureShareableReport(): Promise<string> {
    if (reportId) return reportId;
    if (!report) throw new Error("Calculate a report first.");
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not save the report. Configure Supabase first.");
    setReportId(data.id);
    setReportUrl(data.url);
    return data.id as string;
  }

  async function handleShare() {
    setReportBusy(true);
    setLeadMessage("");
    try {
      await ensureShareableReport();
      setLeadMessage("Public report link created. Use the copy button to share it.");
    } catch (error) {
      setLeadMessage(error instanceof Error ? error.message : "Could not create a shareable report.");
    } finally {
      setReportBusy(false);
    }
  }

  async function handleSaveLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLeadBusy(true);
    setLeadMessage("");
    try {
      const id = await ensureShareableReport();
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: leadEmail,
          companyName,
          role,
          spendBand,
          reportId: id,
          intent: report && report.monthlySavings < 50 ? "price-alert" : "save-report"
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save your details.");
      setLeadMessage(data.message || "Your details were saved.");
    } catch (error) {
      setLeadMessage(error instanceof Error ? error.message : "Could not save your details.");
    } finally {
      setLeadBusy(false);
    }
  }

  function handleCopyLink() {
    if (!reportUrl) return;
    navigator.clipboard.writeText(reportUrl).then(
      () => setLeadMessage("Link copied to your clipboard."),
      () => setLeadMessage("Copy failed. Select the report URL and copy it manually.")
    );
  }

  const totalSavings = report?.monthlySavings ?? 0;
  const isHighSavings = totalSavings > 1000;
  const isLowSavings = report !== null && totalSavings < 50;
  const leverRows = report ? [
    { label: "Model downgrade", value: report.totalLevers.downgrade },
    { label: "Prompt caching", value: report.totalLevers.caching },
    { label: "Batch pricing", value: report.totalLevers.batch },
    { label: "Routing", value: report.totalLevers.routing },
    { label: "Committed capacity", value: report.totalLevers.committedCapacity }
  ] : [];
  const largestLever = Math.max(1, ...leverRows.map((row) => row.value));

  return (
    <main className="page-shell">
      <ScrollProgressBar />
      <CustomCursor />
      <FloatingJumpButton hasReport={Boolean(report)} />

      <div className="animated-bg" aria-hidden="true" />

      <header className={`site-header ${isScrolled ? "is-scrolled" : ""}`}>
        <a className="wordmark" href="#top" aria-label="Meterline home">meterline<span>.</span></a>
        <nav aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#pricing-notes">Pricing notes</a>
          <a href="#faq">FAQ</a>
          <Magnetic strength={0.18}>
            <a href="#builder" className="nav-cta">Run an estimate</a>
          </Magnetic>
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow hero-reveal" style={{ animationDelay: "40ms" }}>A PRACTICAL LLM SPEND AUDIT</p>
          <h1 className="hero-reveal" style={{ animationDelay: "110ms" }}>Stop sending every request to your most expensive model.</h1>
          <p className="hero-lede hero-reveal" style={{ animationDelay: "180ms" }}>Map your workload, compare current model prices, and see what caching, batch processing and smarter routing could change.</p>
          <div className="hero-actions hero-reveal" style={{ animationDelay: "250ms" }}>
            <Magnetic>
              <a className="button button-dark" href="#builder">Analyse my workload</a>
            </Magnetic>
            <span className="quiet-note">No account required to calculate</span>
          </div>
        </div>
        <div className="hero-aside hero-reveal" style={{ animationDelay: "200ms" }} aria-label="Product summary">
          <div className="aside-rule" />
          <p className="aside-label">THE QUESTION</p>
          <p className="aside-question">Which model can do this job well enough, at a lower cost?</p>
          <p className="aside-footnote">A deterministic estimate with price sources and assumptions visible.</p>
        </div>
      </section>

      <section className="trust-strip" aria-label="Product principles">
        <span>Published API pricing</span><span>Deterministic cost maths</span><span>Manual entry always available</span><span>Shareable reports</span>
      </section>

      <section className="builder-section" id="builder">
        <div className="section-intro">
          <p className="eyebrow">01 / YOUR WORKLOAD</p>
          <h2>Start with the work your API is doing.</h2>
          <p>Enter one or more request patterns. You can keep the numbers approximate, but review them before relying on the estimate.</p>
        </div>

        <div className="workspace">
          <div className="workspace-main">
            <section className="intake-panel">
              <div className="panel-heading">
                <div><p className="eyebrow">PLAIN-ENGLISH INTAKE</p><h3>Describe it in your own words</h3></div>
                <span className="optional-label">Optional AI assist</span>
              </div>
              <textarea
                aria-label="Describe your LLM workload"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder={'Example: We run a support assistant on GPT-6.3 Astra, around 40,000 chats a month. Each request has about 1,800 input tokens and 320 output tokens. The system prompt is mostly repeated, and about a third of requests can wait overnight.'}
                rows={4}
                maxLength={10_000}
              />
              <div className="intake-bottom"><span>Extracted values are marked for review. Cost calculations never use an LLM.</span><button className="button button-outline" type="button" onClick={handleIntake} disabled={intakeBusy}>{intakeBusy ? "Reading workload…" : "Extract workload"}</button></div>
              {intakeMessage && <p className="inline-message" role="status">{intakeMessage}</p>}
            </section>

            <div className="workload-heading">
              <div><p className="eyebrow">WORKLOAD LINES</p><h3>{lines.length} of 8 configured</h3></div>
              <div className="workload-actions">
                <HoldToConfirmButton label="Reset" holdingLabel="Keep holding…" onConfirm={handleResetWorkloads} />
                <button type="button" className="text-button" onClick={handleAddLine} disabled={lines.length >= 8}>+ Add workload line</button>
              </div>
            </div>

            {lines.map((line, index) => (
              <article className="workload-card" key={line.id}>
                <div className="workload-card-top">
                  <div className="workload-index">0{index + 1}</div>
                  <div className="workload-title"><label htmlFor={`name-${line.id}`}>Workload name</label><input id={`name-${line.id}`} value={line.name} onChange={(event) => updateLine(line.id, { name: event.target.value })} maxLength={100} /></div>
                  {lines.length > 1 && <button type="button" className="remove-button" onClick={() => handleRemoveLine(line.id)} aria-label={`Remove ${line.name}`}>Remove</button>}
                </div>
                <div className="form-grid form-grid-model">
                  <div className="field"><label htmlFor={`provider-${line.id}`}>Provider</label><select id={`provider-${line.id}`} value={line.provider} onChange={(event) => {
                    const provider = event.target.value as Provider;
                    const nextModel = MODEL_CATALOG.find((model) => model.provider === provider);
                    if (nextModel) updateLine(line.id, { provider, modelId: nextModel.id });
                  }}>{PROVIDERS.map((provider) => <option key={provider} value={provider}>{provider}</option>)}</select></div>
                  <div className="field field-wide"><label htmlFor={`model-${line.id}`}>Current model</label><select id={`model-${line.id}`} value={line.modelId} onChange={(event) => handleModelChange(line, event.target.value)}>{MODEL_CATALOG.filter((model) => model.provider === line.provider).map((model) => <option key={model.id} value={model.id}>{model.name}</option>)}</select></div>
                </div>
                <div className="form-grid form-grid-numbers">
                  <div className="field"><label htmlFor={`requests-${line.id}`}>Requests / month</label><input id={`requests-${line.id}`} type="number" min="1" step="1" value={line.requestsPerMonth} onChange={(event) => updateLine(line.id, { requestsPerMonth: Math.max(1, Number(event.target.value) || 1) })} /></div>
                  <div className="field"><label htmlFor={`input-${line.id}`}>Input tokens / request</label><input id={`input-${line.id}`} type="number" min="1" step="1" value={line.inputTokens} onChange={(event) => updateLine(line.id, { inputTokens: Math.max(1, Number(event.target.value) || 1) })} /></div>
                  <div className="field"><label htmlFor={`output-${line.id}`}>Output tokens / request</label><input id={`output-${line.id}`} type="number" min="1" step="1" value={line.outputTokens} onChange={(event) => updateLine(line.id, { outputTokens: Math.max(1, Number(event.target.value) || 1) })} /></div>
                </div>
                <div className="form-grid form-grid-context">
                  <div className="field"><label htmlFor={`task-${line.id}`}>Task type</label><select id={`task-${line.id}`} value={line.taskType} onChange={(event) => updateLine(line.id, { taskType: event.target.value as TaskType })}>{TASKS.map((task) => <option key={task.value} value={task.value}>{task.label}</option>)}</select></div>
                  <div className="field"><label htmlFor={`quality-${line.id}`}>Quality requirement</label><select id={`quality-${line.id}`} value={line.qualityRequirement} onChange={(event) => updateLine(line.id, { qualityRequirement: event.target.value as WorkloadLine["qualityRequirement"] })}><option value="frontier">Must stay frontier</option><option value="balanced">Good enough is fine</option><option value="cheapest">Cheapest that works</option></select></div>
                </div>
                <div className="range-grid">
                  <div className="range-field"><div className="range-label"><label htmlFor={`prefix-${line.id}`}>Repeated input prefix</label><strong>{percent(line.repeatedPrefixShare)}</strong></div><input id={`prefix-${line.id}`} type="range" min="0" max="100" step="5" value={Math.round(line.repeatedPrefixShare * 100)} onChange={(event) => updateLine(line.id, { repeatedPrefixShare: Number(event.target.value) / 100 })} /><small>System prompt or shared context repeated across requests.</small></div>
                  <div className="range-field"><div className="range-label"><label htmlFor={`batch-${line.id}`}>Can wait up to 24 hours</label><strong>{percent(line.batchEligibleShare)}</strong></div><input id={`batch-${line.id}`} type="range" min="0" max="100" step="5" value={Math.round(line.batchEligibleShare * 100)} onChange={(event) => updateLine(line.id, { batchEligibleShare: Number(event.target.value) / 100 })} /><small>Traffic that can be sent through an eligible batch API.</small></div>
                </div>
                {line.inferredFields && line.inferredFields.length > 0 && <p className="inferred-note">AI-inferred fields: {line.inferredFields.join(", ")}. Review and edit them before calculating.</p>}
              </article>
            ))}

            <div className="calculate-row">
              <div><strong>{totalRequests.toLocaleString("en-US")}</strong><span>monthly requests across all lines</span></div>
              <button type="button" className="button button-dark button-large" onClick={handleCalculate}>Calculate my spend</button>
            </div>
          </div>

          <aside className="workspace-aside" id="how-it-works">
            <p className="eyebrow">HOW THE ESTIMATE WORKS</p>
            <ol className="method-list">
              <li><strong>Model fit first</strong><span>Candidate models must meet the selected quality floor for that task.</span></li>
              <li><strong>Apply price levers</strong><span>Caching, batch and routing are applied to the remaining cost, in sequence.</span></li>
              <li><strong>Show every assumption</strong><span>Provider rates, cache-hit assumptions and the Meterline discount stay visible.</span></li>
            </ol>
            <div className="aside-divider" />
            <p className="aside-label">PRICE DATA CHECKED</p>
            <p className="date-display">{new Date(`${PRICING_CHECKED}T00:00:00`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })}</p>
            <p className="muted small-copy">Prices are USD list rates. Regional pricing, token thresholds, service tiers and promotions can change your bill.</p>
            <a className="inline-link" href="#pricing-notes">See source notes</a>
          </aside>
        </div>
      </section>

      {reportLoading && (
        <section className="results-section skeleton-section" aria-label="Calculating report">
          <div className="skeleton-line skeleton-sm" />
          <div className="skeleton-line skeleton-lg" />
          <div className="skeleton-grid">
            <div className="skeleton-card" />
            <div className="skeleton-card" />
            <div className="skeleton-card" />
          </div>
        </section>
      )}

      {report && !reportLoading && (
        <section className="results-section reveal is-visible" id="results">
          <div className="results-topline"><p className="eyebrow">02 / YOUR COST REPORT</p><span>Estimate generated from {lines.length} workload line(s)</span></div>
          <div className="results-heading"><div><h2>Your optimisation picture.</h2><p>Review each recommendation and validate model quality before you route production traffic.</p></div><div className="tab-switch" data-active={activeTab}><span className="tab-pill" aria-hidden="true" /><button className={activeTab === "results" ? "active" : ""} onClick={() => setActiveTab("results")}>Results</button><button className={activeTab === "builder" ? "active" : ""} onClick={() => { setActiveTab("builder"); document.getElementById("builder")?.scrollIntoView({ behavior: "smooth" }); }}>Edit workload</button></div></div>

          <div className="report-metrics">
            <div className="tilt-card" data-spotlight="true"><span>Current monthly spend</span><strong>{money(report.currentMonthlySpend)}</strong></div>
            <div className="tilt-card" data-spotlight="true"><span>Optimised monthly spend</span><strong>{money(report.optimisedMonthlySpend)}</strong></div>
            <div className="tilt-card" data-spotlight="true"><span>Annual savings potential</span><strong className="accent-text">{money(report.annualSavings)}</strong></div>
          </div>
          <div className="savings-caption"><strong>{money(report.monthlySavings)} / month</strong><span>{report.totalSavingsPercent.toFixed(1)}% estimated reduction across this workload</span></div>

          {isHighSavings && <div className="meterline-callout"><div><p className="eyebrow">METERLINE MAY BE RELEVANT</p><h3>Your workload has more than $1,000/month in potential savings.</h3><p>The model estimate already includes a flat 20% committed-capacity assumption. Meterline&apos;s real offer and eligibility would need to be confirmed with its team.</p></div><a href="#lead-capture" className="button button-dark">Discuss committed capacity</a></div>}
          {isLowSavings && <div className="low-savings-note"><strong>Your current setup looks relatively efficient.</strong><span>The estimate found less than $50/month in potential savings. We will not inflate the number. You can request a price-change alert instead.</span></div>}

          <div className="results-grid">
            <section className="result-panel lever-panel">
              <div className="panel-title"><div><p className="eyebrow">SAVINGS CONTRIBUTION</p><h3>What moves the number</h3></div><span className="unit-label">USD / month</span></div>
              {leverRows.map((lever) => <div className="bar-row" key={lever.label}><div className="bar-label"><span>{lever.label}</span><strong>{money(lever.value)}</strong></div><div className="bar-track"><div className="bar-fill" style={{ width: `${Math.max(0, (lever.value / largestLever) * 100)}%` }} /></div></div>)}
              <p className="chart-footnote">Negative or unavailable opportunities are shown as $0 rather than being counted as savings.</p>
            </section>
            <section className="result-panel share-panel">
              <p className="eyebrow">SHARE YOUR RESULT</p><h3>A report worth sending to your team.</h3><p>A public link contains model names, workload volumes and savings. Contact details are stored separately and never appear on the report.</p>
              <button type="button" className="button button-outline" onClick={handleShare} disabled={reportBusy}>{reportBusy ? "Creating link…" : reportUrl ? "Refresh report link" : "Create public report link"}</button>
              {reportUrl && <div className="copy-row"><input aria-label="Public report URL" readOnly value={reportUrl} /><button type="button" onClick={handleCopyLink}>Copy</button></div>}
            </section>
          </div>

          <section className="line-results">
            <div className="panel-title"><div><p className="eyebrow">PER-WORKLOAD RECOMMENDATIONS</p><h3>Model by model</h3></div></div>
            {report.lines.map((line) => (
              <article className="line-result" key={line.lineId}>
                <div className="line-result-main"><p className="line-kicker">{line.name}</p><h4>{line.currentModel} <span className="muted">→</span> {line.recommendedModel}</h4><p>{line.reason}</p><div className="line-chips"><span>{line.recommendedProvider}</span><span>{line.routingShare > 0 ? `${Math.round(line.routingShare * 100)}% routed to ${line.routingModel}` : "No additional routing saving"}</span></div></div>
                <div className="line-result-number"><span>{money(line.currentMonthlyCost)} today</span><strong>{money(line.optimisedMonthlyCost)}</strong><small>{money(line.savings)} saved / month</small></div>
                <div className="alternatives-table-wrap"><table className="alternatives-table"><thead><tr><th>Model option</th><th>Quality tier</th><th>Est. monthly cost</th><th>Trade-off</th></tr></thead><tbody>{line.alternatives.map((alternative) => <tr key={alternative.modelId}><td>{alternative.name}</td><td><span className={`tier tier-${alternative.qualityTier}`}>{alternative.qualityTier}</span></td><td>{money(alternative.monthlyCost)}</td><td>{alternative.tradeoff}</td></tr>)}</tbody></table></div>
              </article>
            ))}
          </section>

          <section className="assumptions-panel" id="pricing-notes">
            <p className="eyebrow">METHODOLOGY & LIMITATIONS</p><h3>What this estimate assumes</h3>
            <ul>{report.assumptions.map((assumption) => <li key={assumption}>{assumption}</li>)}</ul>
            <p className="disclaimer">The model quality tiers are screening heuristics supported by provider documentation and public benchmarking references. They are not guarantees that two models behave identically on your prompts.</p>
          </section>

          <section className="lead-section" id="lead-capture">
            <div className="lead-copy"><p className="eyebrow">03 / KEEP THE REPORT</p><h3>{isLowSavings ? "Want to know when your stack gets cheaper?" : "Send the report to your inbox."}</h3><p>{isLowSavings ? "Leave your email for a price-change alert for the models in this workload." : "Your report is already visible. Add an email only when you want to save the link for later."}</p></div>
            <form className="lead-form" onSubmit={handleSaveLead}>
              <div className="field"><label htmlFor="lead-email">Work email</label><input id="lead-email" type="email" required value={leadEmail} onChange={(event) => setLeadEmail(event.target.value)} placeholder="you@company.com" /></div>
              <div className="form-grid form-grid-lead"><div className="field"><label htmlFor="company">Company <span>(optional)</span></label><input id="company" value={companyName} onChange={(event) => setCompanyName(event.target.value)} placeholder="Company name" /></div><div className="field"><label htmlFor="role">Role <span>(optional)</span></label><input id="role" value={role} onChange={(event) => setRole(event.target.value)} placeholder="Engineering lead" /></div></div>
              <div className="field"><label htmlFor="spend-band">Monthly LLM spend <span>(optional)</span></label><select id="spend-band" value={spendBand} onChange={(event) => setSpendBand(event.target.value)}><option value="prefer-not-to-say">Prefer not to say</option><option value="under-1k">Under $1,000</option><option value="1k-5k">$1,000 to $5,000</option><option value="5k-20k">$5,000 to $20,000</option><option value="20k-100k">$20,000 to $100,000</option><option value="100k-plus">More than $100,000</option></select></div>
              <button className="button button-dark" type="submit" disabled={leadBusy}>{leadBusy ? "Saving…" : isLowSavings ? "Request price alerts" : "Email me the report"}</button>
              <small>Contact details are stored privately. They are not included in the public report.</small>
              {leadMessage && <p className="inline-message" role="status">{leadMessage}</p>}
            </form>
          </section>
        </section>
      )}

      <section className="faq-section reveal" id="faq">
        <div>
          <p className="eyebrow">FREQUENTLY ASKED</p>
          <h2>How the numbers are built.</h2>
        </div>
        <FaqAccordion
          items={[
            {
              q: "Does the cost calculator use an LLM?",
              a: "No. Every cost calculation, caching discount, batch discount, and routing estimate is deterministic TypeScript maths using published provider rate cards."
            },
            {
              q: "Are my prompts or API keys sent anywhere?",
              a: "No API keys are requested or stored. Plain-English intake is optional, and your workload lines stay in your browser unless you explicitly create a public report link."
            },
            {
              q: "How accurate are the quality tier recommendations?",
              a: "Quality tiers are screening heuristics based on provider documentation and public benchmarks. Always validate a candidate model on your own evaluation set before switching production traffic."
            },
            {
              q: "What is included in committed capacity?",
              a: "When monthly savings exceed $1,000, the estimate surfaces a 20% committed-capacity assumption as an illustrative benchmark to confirm directly with providers or Meterline."
            }
          ]}
        />
      </section>

      <section className="pricing-notes-section reveal" id="pricing-notes-start">
        <div><p className="eyebrow">PRICE COVERAGE</p><h2>Six providers. One comparable view.</h2><p>Prices are loaded from provider rate cards and model documentation. The catalog contains 19 priced model or mode options across six providers.</p></div>
        <div className="provider-list">{PROVIDERS.map((provider) => <span key={provider}>{provider}</span>)}</div>
      </section>

      <footer className="site-footer"><a className="wordmark" href="#top">meterline<span>.</span></a><span>Illustrative optimisation estimates. Verify current prices and model quality before deployment.</span><a href="#builder">Run another estimate</a></footer>
    </main>
  );
}
