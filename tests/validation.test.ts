import { describe, expect, it } from "vitest";
import { IntakeOutputSchema, IntakeRequestSchema, WorkloadLineSchema } from "@/lib/validation";

const validLine = {
  name: "Support bot",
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

describe("intake and workload schemas", () => {
  it("accepts valid workload input", () => {
    expect(WorkloadLineSchema.safeParse({ id: "line-test", ...validLine }).success).toBe(true);
  });

  it("rejects out-of-range token and share values", () => {
    const invalid = { ...validLine, inputTokens: -5, repeatedPrefixShare: 1.2 };
    expect(WorkloadLineSchema.safeParse(invalid).success).toBe(false);
  });

  it("rejects descriptions outside the intake length bounds", () => {
    expect(IntakeRequestSchema.safeParse({ description: "short" }).success).toBe(false);
    expect(IntakeRequestSchema.safeParse({ description: "A".repeat(10_001) }).success).toBe(false);
  });

  it("accepts valid structured AI extraction output", () => {
    const result = IntakeOutputSchema.safeParse({ lines: [validLine], notes: ["Request count inferred"] });
    expect(result.success).toBe(true);
  });

  it("rejects AI output with an unsupported provider or task", () => {
    const result = IntakeOutputSchema.safeParse({ lines: [{ ...validLine, provider: "Unknown", taskType: "misc" }] });
    expect(result.success).toBe(false);
  });
});
