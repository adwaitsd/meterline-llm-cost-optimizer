import { z } from "zod";

const providerSchema = z.enum(["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Groq"]);
const taskSchema = z.enum(["chat", "classification", "summarisation", "code", "rag", "agentic"]);
const qualitySchema = z.enum(["frontier", "balanced", "cheapest"]);

export const WorkloadLineSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().min(1).max(100),
  provider: providerSchema,
  modelId: z.string().min(1).max(100),
  requestsPerMonth: z.number().int().min(1).max(1_000_000_000),
  inputTokens: z.number().int().min(1).max(2_000_000),
  outputTokens: z.number().int().min(1).max(2_000_000),
  taskType: taskSchema,
  qualityRequirement: qualitySchema,
  repeatedPrefixShare: z.number().min(0).max(1),
  batchEligibleShare: z.number().min(0).max(1)
});

export const IntakeOutputSchema = z.object({
  lines: z.array(WorkloadLineSchema.omit({ id: true }).extend({
    inferredFields: z.array(z.string()).optional()
  })).min(1).max(8),
  notes: z.array(z.string()).max(8).default([])
});

export const IntakeRequestSchema = z.object({
  description: z.string().trim().min(10).max(10_000)
});

export const ReportRequestSchema = z.object({
  lines: z.array(WorkloadLineSchema).min(1).max(8)
});

export const LeadRequestSchema = z.object({
  email: z.email(),
  companyName: z.string().max(120).optional().default(""),
  role: z.string().max(120).optional().default(""),
  spendBand: z.enum(["under-1k", "1k-5k", "5k-20k", "20k-100k", "100k-plus", "prefer-not-to-say"]).optional(),
  reportId: z.string().uuid(),
  intent: z.enum(["save-report", "price-alert"]).default("save-report")
});

export type IntakeOutput = z.infer<typeof IntakeOutputSchema>;
export type IntakeRequest = z.infer<typeof IntakeRequestSchema>;
