import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { calculateReport } from "@/lib/cost-engine";
import { ReportRequestSchema } from "@/lib/validation";
import { getSupabase } from "@/lib/supabase";
import { enforceRateLimit, RateLimitError } from "@/lib/server-guards";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    await enforceRateLimit(request, "reports", 20, 3600);
    const body = await request.json();
    const parsed = ReportRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "The report payload is invalid." }, { status: 400 });
    }

    // Recalculate server-side. Client-supplied totals are never trusted.
    const results = calculateReport(parsed.data.lines);
    const id = randomUUID();
    const payload = {
      schemaVersion: 1,
      createdAt: new Date().toISOString(),
      lines: parsed.data.lines,
      results
    };

    const supabase = getSupabase();
    const { error } = await supabase.from("public_reports").insert({ id, payload });
    if (error) throw new Error(`Report storage failed: ${error.message}`);

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
    return NextResponse.json({ id, url: `${baseUrl}/r/${id}`, results });
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json({ error: error.message }, { status: 429 });
    }
    const message = error instanceof Error ? error.message : "Unexpected server error.";
    const status = message.includes("not configured") ? 503 : 500;
    return NextResponse.json({ error: status === 503 ? message : "Could not save this report. Check the backend configuration and try again." }, { status });
  }
}
