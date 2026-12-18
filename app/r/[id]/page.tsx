import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import type { PublicReportPayload } from "@/types/workload";

interface PageProps { params: Promise<{ id: string }> }

async function loadReport(id: string): Promise<PublicReportPayload | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase.from("public_reports").select("payload").eq("id", id).maybeSingle();
    if (error || !data) return null;
    return data.payload as PublicReportPayload;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const payload = await loadReport(id);
  if (!payload) return { title: "Report not found | Meterline" };
  const savings = Math.round(payload.results.monthlySavings).toLocaleString("en-US");
  const title = `Potentially save $${savings}/month on LLM costs`;
  const description = `A Meterline cost breakdown across ${payload.lines.length} workload line(s).`;
  const image = `/api/og/${id}`;
  return {
    title,
    description,
    openGraph: { title, description, type: "article", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] }
  };
}

function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(value);
}

export default async function PublicReportPage({ params }: PageProps) {
  const { id } = await params;
  const report = await loadReport(id);
  if (!report) notFound();

  const { results } = report;
  const leverRows = [
    ["Model changes", results.totalLevers.downgrade],
    ["Prompt caching", results.totalLevers.caching],
    ["Batch pricing", results.totalLevers.batch],
    ["Routing", results.totalLevers.routing],
    ["Committed capacity", results.totalLevers.committedCapacity]
  ] as const;

  return (
    <main className="public-page">
      <header className="site-header public-header"><Link className="wordmark" href="/">meterline<span>.</span></Link><span>Public cost report</span></header>
      <section className="public-hero">
        <p className="eyebrow">LLM WORKLOAD REPORT</p>
        <h1>Spend less on the work your models already know how to do.</h1>
        <p className="muted">This public link shows model names, workload volumes and estimated savings. Personal contact details are not part of the public report.</p>
      </section>
      <section className="report-metrics public-metrics">
        <div><span>Current monthly spend</span><strong>{money(results.currentMonthlySpend)}</strong></div>
        <div><span>Optimised monthly spend</span><strong>{money(results.optimisedMonthlySpend)}</strong></div>
        <div><span>Potential annual savings</span><strong className="accent-text">{money(results.annualSavings)}</strong></div>
      </section>
      <section className="public-section">
        <div className="section-heading"><div><p className="eyebrow">WORKLOAD BREAKDOWN</p><h2>Where the spend changes</h2></div></div>
        {results.lines.map((line) => (
          <article className="public-line" key={line.lineId}>
            <div><p className="line-kicker">{line.name}</p><h3>{line.currentModel} <span className="muted">to</span> {line.recommendedModel}</h3><p className="muted">{line.reason}</p></div>
            <div className="line-cost"><span>{money(line.currentMonthlyCost)} / month</span><strong>{money(line.savings)} saved</strong></div>
          </article>
        ))}
      </section>
      <section className="public-section lever-section">
        <p className="eyebrow">SAVINGS BY LEVER</p><h2>Applied in sequence</h2>
        {leverRows.map(([label, value]) => <div className="lever-row" key={label}><span>{label}</span><strong>{money(value)}</strong></div>)}
      </section>
      <section className="public-section assumptions-section">
        <p className="eyebrow">READ BEFORE ACTING</p><h2>Assumptions</h2>
        <ul>{results.assumptions.map((assumption) => <li key={assumption}>{assumption}</li>)}</ul>
        <p className="disclaimer">This is a model-based estimate, not a provider quote or a guarantee of output quality. Test candidate models on your own evaluation set before changing production traffic.</p>
      </section>
      <footer className="site-footer"><Link className="wordmark" href="/">meterline<span>.</span></Link><span>Model costs should be explainable.</span></footer>
    </main>
  );
}
