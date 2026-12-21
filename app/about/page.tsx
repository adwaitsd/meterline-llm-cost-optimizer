"use client";

import { useState } from "react";
import { FaqAccordion } from "@/components/motion-primitives";
import { SiteHeader } from "@/components/site-header";
import type { Provider } from "@/types/workload";

const PROVIDERS: Provider[] = ["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Groq"];

const AUDIT_SLIDES = [
  {
    quote: "Moving our 40k/mo support assistant from a frontier model to a balanced tier with 55% prefix caching cut monthly spend by 62% without hurting CSAT.",
    author: "Support Engineering Lead",
    meta: "40,000 req/mo · Chat Assistant"
  },
  {
    quote: "Shifting overnight document classification to a batch API and right-sizing the model saved $1,420/month on a single pipeline.",
    author: "Data Platform Team",
    meta: "120,000 req/mo · Batch Classifier"
  },
  {
    quote: "Routing simple RAG lookups to a lighter model while keeping complex queries on frontier gave us predictable unit economics.",
    author: "AI Product Manager",
    meta: "25,000 req/mo · RAG Pipeline"
  }
];

export default function AboutPage() {
  const [slideIndex, setSlideIndex] = useState(0);

  return (
    <main className="page-shell">
      <SiteHeader alwaysScrolled />

      <section className="distinction-band" id="distinction">
        <div className="band-header">
          <p className="eyebrow">WHY METERLINE?</p>
          <h1>The deterministic distinction.</h1>
        </div>
        <div className="three-col-grid">
          <div className="distinction-item">
            <span className="distinction-num">01</span>
            <h3>Published Rate Cards</h3>
            <p>19 priced model and mode options across six providers, grounded in official documentation.</p>
          </div>
          <div className="distinction-item">
            <span className="distinction-num">02</span>
            <h3>Zero-LLM Maths</h3>
            <p>Every dollar figure is computed with deterministic TypeScript arithmetic—never guessed by a model.</p>
          </div>
          <div className="distinction-item">
            <span className="distinction-num">03</span>
            <h3>Shareable Audits</h3>
            <p>Generate a clean public report link for your engineering or finance team with one click.</p>
          </div>
        </div>
      </section>

      <section className="slideshow-band" id="examples">
        <div className="band-header">
          <p className="eyebrow">EXAMPLE AUDITS</p>
          <h2>Real workload patterns.</h2>
        </div>
        <div className="slideshow-card">
          <blockquote className="slideshow-quote">&ldquo;{AUDIT_SLIDES[slideIndex].quote}&rdquo;</blockquote>
          <div className="slideshow-meta">
            <strong>{AUDIT_SLIDES[slideIndex].author}</strong>
            <span>{AUDIT_SLIDES[slideIndex].meta}</span>
          </div>
          <div className="slideshow-controls">
            <button
              type="button"
              className="button button-outline"
              onClick={() => setSlideIndex((i) => (i - 1 + AUDIT_SLIDES.length) % AUDIT_SLIDES.length)}
            >
              Previous
            </button>
            <span className="slideshow-counter">{slideIndex + 1} / {AUDIT_SLIDES.length}</span>
            <button
              type="button"
              className="button button-outline"
              onClick={() => setSlideIndex((i) => (i + 1) % AUDIT_SLIDES.length)}
            >
              Next
            </button>
          </div>
        </div>
      </section>

      <section className="faq-section" id="faq">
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

      <section className="pricing-notes-section" id="pricing-notes-start">
        <div>
          <p className="eyebrow">PRICE COVERAGE</p>
          <h2>Six providers. One comparable view.</h2>
          <p>Prices are loaded from provider rate cards and model documentation. The catalog contains 19 priced model or mode options across six providers.</p>
        </div>
        <div className="provider-list">{PROVIDERS.map((provider) => <span key={provider}>{provider}</span>)}</div>
      </section>
    </main>
  );
}
