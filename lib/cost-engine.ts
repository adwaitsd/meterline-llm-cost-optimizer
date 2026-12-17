import { MODEL_CATALOG, getModel } from "@/lib/pricing";
import type {
  CostReport, LineResult, ModelAlternative, ModelOption, QualityRequirement,
  QualityTier, TaskType, WorkloadLine
} from "@/types/workload";

const TOKENS_PER_MILLION = 1_000_000;
const CACHE_HIT_RATE = 0.85;
const COMMITTED_CAPACITY_DISCOUNT = 0.20;

const QUALITY_RANK: Record<QualityTier, number> = {
  efficient: 1,
  balanced: 2,
  frontier: 3
};

const MINIMUM_TIER_BY_TASK: Record<TaskType, QualityTier> = {
  chat: "efficient",
  classification: "efficient",
  summarisation: "efficient",
  code: "balanced",
  rag: "balanced",
  agentic: "frontier"
};

const ROUTING_SPLIT_BY_TASK: Record<TaskType, number> = {
  chat: 0.20,
  classification: 0.45,
  summarisation: 0.35,
  code: 0.10,
  rag: 0.15,
  agentic: 0
};

function minimumTier(requirement: QualityRequirement, task: TaskType): QualityTier {
  if (requirement === "frontier") return "frontier";
  if (requirement === "balanced") return "balanced";
  return MINIMUM_TIER_BY_TASK[task];
}

function modelTier(model: ModelOption, task: TaskType): QualityTier | undefined {
  return model.taskTiers[task];
}

export function estimateModelCost(
  model: ModelOption,
  line: WorkloadLine,
  options: { useCache?: boolean; useBatch?: boolean } = {}
): number {
  const inputTokens = line.requestsPerMonth * line.inputTokens;
  const outputTokens = line.requestsPerMonth * line.outputTokens;
  const repeatedTokens = inputTokens * line.repeatedPrefixShare;
  const regularTokens = inputTokens - repeatedTokens;

  let inputCost = regularTokens * model.inputPerMillion;
  if (options.useCache && repeatedTokens > 0 && model.cacheReadPerMillion !== undefined) {
    const cacheHits = repeatedTokens * CACHE_HIT_RATE;
    const cacheMisses = repeatedTokens - cacheHits;
    const writeRate = model.cacheWritePerMillion ?? model.inputPerMillion;
    inputCost += cacheHits * model.cacheReadPerMillion;
    inputCost += cacheMisses * writeRate;
  } else {
    inputCost += repeatedTokens * model.inputPerMillion;
  }

  const outputCost = outputTokens * model.outputPerMillion;
  let total = (inputCost + outputCost) / TOKENS_PER_MILLION;

  if (options.useBatch && model.batchDiscount > 0 && line.batchEligibleShare > 0) {
    total *= 1 - (line.batchEligibleShare * model.batchDiscount);
  }
  return total;
}

function eligibleModels(line: WorkloadLine, requirement: QualityRequirement): ModelOption[] {
  const requiredRank = QUALITY_RANK[minimumTier(requirement, line.taskType)];
  return MODEL_CATALOG.filter((model) => {
    const tier = modelTier(model, line.taskType);
    return tier !== undefined && QUALITY_RANK[tier] >= requiredRank;
  });
}

function tradeoffFor(model: ModelOption, tier: QualityTier): string {
  if (tier === "frontier") return "Higher cost headroom for complex or high-consequence outputs.";
  if (tier === "balanced") return "Lower spend; validate representative edge cases before switching.";
  return "Lowest-cost tier; keep constrained to narrow tasks with measurable acceptance checks.";
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 10000) / 10000;
}

function calculateLine(line: WorkloadLine): LineResult {
  const currentModel = getModel(line.modelId);
  if (!currentModel) {
    throw new Error(`Unknown current model: ${line.modelId}`);
  }

  const currentCost = estimateModelCost(currentModel, line);
  const candidateModels = eligibleModels(line, line.qualityRequirement)
    .map((model) => ({ model, cost: estimateModelCost(model, line) }))
    .sort((a, b) => a.cost - b.cost);

  const currentTier = modelTier(currentModel, line.taskType);
  const currentMeetsRequirement = currentTier !== undefined &&
    QUALITY_RANK[currentTier] >= QUALITY_RANK[minimumTier(line.qualityRequirement, line.taskType)];

  const affordableCandidates = candidateModels.filter(({ cost }) => cost <= currentCost + 0.0000001);
  // Never recommend an unvalidated quality upgrade as a cost-saving downgrade.
  // If no quality-qualified option fits inside current spend, leave the current model in place.
  const recommended = affordableCandidates[0]?.model ?? currentModel;

  const chosenTier = modelTier(recommended, line.taskType) ?? currentTier ?? "balanced";
  const afterDowngrade = estimateModelCost(recommended, line);
  const cachedCandidate = estimateModelCost(recommended, line, { useCache: true });
  const afterCache = cachedCandidate < afterDowngrade ? cachedCandidate : afterDowngrade;
  const batchedCandidate = estimateModelCost(recommended, line, { useCache: true, useBatch: true });
  const afterBatch = batchedCandidate < afterCache ? batchedCandidate : afterCache;

  const routingShare = ROUTING_SPLIT_BY_TASK[line.taskType];
  const routingCandidates = eligibleModels({ ...line, qualityRequirement: "cheapest" }, "cheapest")
    .map((model) => ({ model, cost: estimateModelCost(model, line, { useCache: true, useBatch: true }) }))
    .sort((a, b) => a.cost - b.cost);
  const routingTarget = routingCandidates[0]?.model ?? recommended;
  const routingTargetCost = estimateModelCost(routingTarget, line, { useCache: true, useBatch: true });
  const canRoute = routingShare > 0 && routingTargetCost < afterBatch;
  const appliedRoutingShare = canRoute ? routingShare : 0;
  const afterRouting = canRoute
    ? (afterBatch * (1 - routingShare)) + (routingTargetCost * routingShare)
    : afterBatch;

  const afterCommitment = afterRouting * (1 - COMMITTED_CAPACITY_DISCOUNT);
  const downgradeSavings = Math.max(0, currentCost - afterDowngrade);
  const cachingSavings = Math.max(0, afterDowngrade - afterCache);
  const batchSavings = Math.max(0, afterCache - afterBatch);
  const routingSavings = Math.max(0, afterBatch - afterRouting);
  const committedSavings = Math.max(0, afterRouting - afterCommitment);
  const finalCost = afterCommitment;
  const totalSavings = Math.max(0, currentCost - finalCost);

  const sameModel = recommended.id === currentModel.id;
  let reason: string;
  if (!currentMeetsRequirement && sameModel) {
    reason = "No model meeting the selected quality floor was found at or below your current estimated spend. Your current model is left unchanged; test a qualified alternative before switching.";
  } else if (sameModel && downgradeSavings < 0.0001) {
    reason = "No lower-cost model in the selected quality tier was found. The estimate focuses on caching, eligible batch traffic, routing and committed capacity.";
  } else {
    reason = `${recommended.name} is the lowest-cost catalog option found at or above the ${line.qualityRequirement === "frontier" ? "frontier" : line.qualityRequirement === "balanced" ? "balanced" : `task minimum (${MINIMUM_TIER_BY_TASK[line.taskType]})`} quality floor for ${line.taskType.replace("_", " ")}. Validate it against a representative evaluation set before rollout.`;
  }

  const alternatives: ModelAlternative[] = candidateModels.slice(0, 3).map(({ model, cost }) => {
    const tier = modelTier(model, line.taskType) ?? "balanced";
    return {
      modelId: model.id,
      name: model.name,
      provider: model.provider,
      monthlyCost: roundMoney(cost),
      qualityTier: tier,
      tradeoff: tradeoffFor(model, tier)
    };
  });

  const leverValues = {
    downgrade: roundMoney(downgradeSavings),
    caching: roundMoney(cachingSavings),
    batch: roundMoney(batchSavings),
    routing: roundMoney(routingSavings),
    committedCapacity: roundMoney(committedSavings)
  };

  return {
    lineId: line.id,
    name: line.name,
    currentModel: currentModel.name,
    recommendedModel: recommended.name,
    recommendedProvider: recommended.provider,
    currentMonthlyCost: roundMoney(currentCost),
    optimisedMonthlyCost: roundMoney(finalCost),
    savings: roundMoney(totalSavings),
    reason,
    levers: leverValues,
    alternatives,
    routingShare: appliedRoutingShare,
    routingModel: routingTarget.name
  };
}

export function calculateReport(lines: WorkloadLine[]): CostReport {
  if (lines.length === 0) throw new Error("At least one workload line is required.");
  const lineResults = lines.map(calculateLine);
  const currentMonthlySpend = lineResults.reduce((sum, line) => sum + line.currentMonthlyCost, 0);
  const optimisedMonthlySpend = lineResults.reduce((sum, line) => sum + line.optimisedMonthlyCost, 0);
  const monthlySavings = Math.max(0, currentMonthlySpend - optimisedMonthlySpend);

  const totalLevers = lineResults.reduce((acc, line) => ({
    downgrade: acc.downgrade + line.levers.downgrade,
    caching: acc.caching + line.levers.caching,
    batch: acc.batch + line.levers.batch,
    routing: acc.routing + line.levers.routing,
    committedCapacity: acc.committedCapacity + line.levers.committedCapacity
  }), { downgrade: 0, caching: 0, batch: 0, routing: 0, committedCapacity: 0 });

  return {
    currency: "USD",
    createdAt: new Date().toISOString(),
    currentMonthlySpend: roundMoney(currentMonthlySpend),
    optimisedMonthlySpend: roundMoney(optimisedMonthlySpend),
    monthlySavings: roundMoney(monthlySavings),
    annualSavings: roundMoney(monthlySavings * 12),
    totalSavingsPercent: currentMonthlySpend > 0 ? roundMoney((monthlySavings / currentMonthlySpend) * 100) : 0,
    lines: lineResults,
    totalLevers: {
      downgrade: roundMoney(totalLevers.downgrade),
      caching: roundMoney(totalLevers.caching),
      batch: roundMoney(totalLevers.batch),
      routing: roundMoney(totalLevers.routing),
      committedCapacity: roundMoney(totalLevers.committedCapacity)
    },
    assumptions: [
      "All estimates use published list prices in USD per one million tokens, checked 2026-12-17. Provider promotions, peak periods and regional rates can change the result.",
      "Prompt caching assumes an 85% hit rate on the stated repeated-prefix share. Cache writes are charged at the listed write rate where available; storage fees and minimum cacheable-prefix thresholds are not modelled.",
      "Batch savings apply only where a published 50% discount is represented in the catalog, multiplied by the share of requests that can wait up to 24 hours.",
      "Routing split assumptions: chat 20%, classification/extraction 45%, summarisation 35%, code generation 10%, RAG/Q&A 15%, agentic/multi-step 0%. Routed traffic must pass the task's minimum quality floor.",
      "Committed capacity is an illustrative flat 20% discount on the remaining list-price estimate, as required by the assignment. It is not a Meterline quote.",
      "Levers are applied in order: model selection, caching, batch, routing, then committed capacity. Each later lever is applied only to the remaining spend, so savings are not added against the original baseline twice."
    ]
  };
}

export function calculateReportForLine(line: WorkloadLine): LineResult {
  return calculateLine(line);
}
