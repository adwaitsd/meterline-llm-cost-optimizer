import { describe, expect, it } from "vitest";
import { calculateReport, estimateModelCost } from "@/lib/cost-engine";
import { MODEL_CATALOG } from "@/lib/pricing";
import type { WorkloadLine } from "@/types/workload";

const baseLine: WorkloadLine = {
  id: "line-test",
  name: "Ticket classifier",
  provider: "OpenAI",
  modelId: "openai-gpt-63-astra",
  requestsPerMonth: 100_000,
  inputTokens: 1_200,
  outputTokens: 160,
  taskType: "classification",
  qualityRequirement: "cheapest",
  repeatedPrefixShare: 0.6,
  batchEligibleShare: 0.7
};

function model(id: string) {
  const selected = MODEL_CATALOG.find((entry) => entry.id === id);
  if (!selected) throw new Error(`Test model ${id} missing`);
  return selected;
}

describe("deterministic cost engine", () => {
  it("calculates current input and output spend from per-million-token prices", () => {
    const simpleLine = { ...baseLine, requestsPerMonth: 10, inputTokens: 1_000, outputTokens: 500, repeatedPrefixShare: 0, batchEligibleShare: 0 };
    const cost = estimateModelCost(model("openai-gpt-63-astra"), simpleLine);
    expect(cost).toBeCloseTo(0.28, 8);
  });

  it("reduces input spend when a repeated prefix has cache pricing", () => {
    const selected = model("anthropic-haiku-55");
    const withoutCache = estimateModelCost(selected, baseLine);
    const withCache = estimateModelCost(selected, baseLine, { useCache: true });
    expect(withCache).toBeLessThan(withoutCache);
  });

  it("applies batch discounts only to the eligible share of requests", () => {
    const selected = model("openai-gpt-62-sol");
    const noBatch = estimateModelCost(selected, baseLine);
    const allBatchEligible = estimateModelCost(selected, { ...baseLine, batchEligibleShare: 1 }, { useBatch: true });
    const halfBatchEligible = estimateModelCost(selected, { ...baseLine, batchEligibleShare: 0.5 }, { useBatch: true });
    expect(allBatchEligible).toBeLessThan(halfBatchEligible);
    expect(halfBatchEligible).toBeLessThan(noBatch);
  });

  it("does not count caching as savings when cache write and read rates are not available", () => {
    const selected = model("groq-gpt-oss-120b");
    const noCache = estimateModelCost(selected, baseLine);
    const cacheAttempt = estimateModelCost(selected, baseLine, { useCache: true });
    expect(cacheAttempt).toBeCloseTo(noCache, 10);
  });

  it("keeps the sum of sequential levers aligned with total savings", () => {
    const report = calculateReport([baseLine]);
    const line = report.lines[0];
    const leverSum = Object.values(line.levers).reduce((sum, value) => sum + value, 0);
    expect(leverSum).toBeCloseTo(line.currentMonthlyCost - line.optimisedMonthlyCost, 3);
    expect(line.optimisedMonthlyCost).toBeLessThanOrEqual(line.currentMonthlyCost);
  });

  it("does not recommend a model that violates the selected task quality floor", () => {
    const line = { ...baseLine, taskType: "agentic" as const, qualityRequirement: "cheapest" as const, modelId: "openai-gpt-6-luna" };
    const report = calculateReport([line]);
    expect(report.lines[0].recommendedModel).toBe("GPT-6 Luna");
    expect(report.lines[0].reason).toContain("No model meeting the selected quality floor");
  });

  it("handles multiple workload lines without mixing their separate totals", () => {
    const second = { ...baseLine, id: "line-2", name: "Nightly summary", taskType: "summarisation" as const, requestsPerMonth: 20_000 };
    const report = calculateReport([baseLine, second]);
    expect(report.lines).toHaveLength(2);
    expect(report.currentMonthlySpend).toBeCloseTo(report.lines.reduce((sum, line) => sum + line.currentMonthlyCost, 0), 4);
  }
  );
});
