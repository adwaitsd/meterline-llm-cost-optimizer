import { SiteHeader } from "@/components/site-header";

export default function MethodologyPage() {
  return (
    <main className="page-shell">
      <SiteHeader alwaysScrolled />

      <section className="distinction-band">
        <div className="band-header">
          <p className="eyebrow">DETERMINISTIC COST ENGINE</p>
          <h1>How Meterline calculates savings without double-counting.</h1>
          <p>Levers interact. Applying caching savings on a model you just replaced would inflate the result, so every lever is applied in strict sequence.</p>
        </div>

        <div className="three-col-grid">
          <div className="distinction-item">
            <span className="distinction-num">01</span>
            <h3>Model Right-Sizing</h3>
            <p>Selects the cheapest model whose quality tier meets your requirement for that specific task type (chat, classification, summarisation, code, RAG, or agentic).</p>
          </div>
          <div className="distinction-item">
            <span className="distinction-num">02</span>
            <h3>Prompt Caching &amp; Batch</h3>
            <p>Applies provider-specific cache-read rates to your repeated prefix share, then applies batch API discounts only to the remaining non-cached traffic eligible for 24h turnaround.</p>
          </div>
          <div className="distinction-item">
            <span className="distinction-num">03</span>
            <h3>Routing &amp; Committed Capacity</h3>
            <p>Models a conservative split of simpler requests routed to a small tier, followed by Meterline&apos;s illustrative 20% committed-capacity discount on the remaining spend.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
