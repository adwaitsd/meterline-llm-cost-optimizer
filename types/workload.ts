export type Provider = "OpenAI" | "Anthropic" | "Google" | "Mistral" | "DeepSeek" | "Groq";
export type TaskType = "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic";
export type QualityRequirement = "frontier" | "balanced" | "cheapest";
export type QualityTier = "efficient" | "balanced" | "frontier";

export interface WorkloadLine {
  id: string;
  name: string;
  provider: Provider;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixShare: number;
  batchEligibleShare: number;
  inferredFields?: string[];
}

export interface ModelOption {
  id: string;
  provider: Provider;
  name: string;
  apiModelId: string;
  inputPerMillion: number;
  outputPerMillion: number;
  cacheReadPerMillion?: number;
  cacheWritePerMillion?: number;
  batchDiscount: number;
  taskTiers: Partial<Record<TaskType, QualityTier>>;
  note: string;
  sourceUrl: string;
  priceChecked: string;
  pricingNote?: string;
}

export interface LeverSavings {
  downgrade: number;
  caching: number;
  batch: number;
  routing: number;
  committedCapacity: number;
}

export interface ModelAlternative {
  modelId: string;
  name: string;
  provider: Provider;
  monthlyCost: number;
  qualityTier: QualityTier;
  tradeoff: string;
}

export interface LineResult {
  lineId: string;
  name: string;
  currentModel: string;
  recommendedModel: string;
  recommendedProvider: Provider;
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  savings: number;
  reason: string;
  levers: LeverSavings;
  alternatives: ModelAlternative[];
  routingShare: number;
  routingModel: string;
}

export interface CostReport {
  currency: "USD";
  createdAt: string;
  currentMonthlySpend: number;
  optimisedMonthlySpend: number;
  monthlySavings: number;
  annualSavings: number;
  totalSavingsPercent: number;
  lines: LineResult[];
  totalLevers: LeverSavings;
  assumptions: string[];
}

export interface PublicReportPayload {
  lines: WorkloadLine[];
  results: CostReport;
  createdAt: string;
  schemaVersion: 1;
}
