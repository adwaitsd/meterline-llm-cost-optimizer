import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { getSupabase } from "@/lib/supabase";

export class RateLimitError extends Error {
  constructor(message = "Too many requests. Please try again later.") {
    super(message);
    this.name = "RateLimitError";
  }
}

function clientAddress(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const firstForwarded = forwarded?.split(",")[0]?.trim();
  return firstForwarded || request.headers.get("x-real-ip") || "unknown";
}

export function hashedClientKey(request: NextRequest, scope: string): string {
  const salt = process.env.RATE_LIMIT_SALT;
  if (!salt) throw new Error("RATE_LIMIT_SALT is required for abuse protection.");
  return createHash("sha256").update(`${salt}:${scope}:${clientAddress(request)}`).digest("hex");
}

export async function enforceRateLimit(
  request: NextRequest,
  scope: string,
  limit: number,
  windowSeconds: number
): Promise<void> {
  const supabase = getSupabase();
  const keyHash = hashedClientKey(request, scope);
  const { data, error } = await supabase.rpc("check_rate_limit", {
    p_key_hash: keyHash,
    p_limit: limit,
    p_window_seconds: windowSeconds
  });
  if (error) throw new Error(`Rate limit storage failed: ${error.message}`);
  if (data !== true) throw new RateLimitError();
}

export async function reserveDailyLlmBudget(amountUsd: number): Promise<void> {
  const supabase = getSupabase();
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase.rpc("reserve_llm_budget", {
    p_day: today,
    p_amount_usd: amountUsd,
    p_daily_limit_usd: 5
  });
  if (error) throw new Error(`LLM budget storage failed: ${error.message}`);
  if (data !== true) throw new RateLimitError("The daily AI processing budget has been reached. Manual entry is still available.");
}
