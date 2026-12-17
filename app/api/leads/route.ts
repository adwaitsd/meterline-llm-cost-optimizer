import { NextRequest, NextResponse } from "next/server";
import { LeadRequestSchema } from "@/lib/validation";
import { getSupabase } from "@/lib/supabase";
import { enforceRateLimit, RateLimitError } from "@/lib/server-guards";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    await enforceRateLimit(request, "leads", 5, 1800);
    const parsed = LeadRequestSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Enter a valid email address and report." }, { status: 400 });

    const supabase = getSupabase();
    const { data: report, error: reportError } = await supabase
      .from("public_reports").select("id").eq("id", parsed.data.reportId).maybeSingle();
    if (reportError || !report) return NextResponse.json({ error: "The report could not be found." }, { status: 404 });

    const { error: insertError } = await supabase.from("leads").insert({
      email: parsed.data.email.toLowerCase(),
      company_name: parsed.data.companyName || null,
      role: parsed.data.role || null,
      spend_band: parsed.data.spendBand || null,
      report_id: parsed.data.reportId,
      intent: parsed.data.intent
    });
    if (insertError) throw new Error(`Lead storage failed: ${insertError.message}`);

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
    const reportUrl = `${baseUrl}/r/${parsed.data.reportId}`;
    let emailSent = false;
    if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
      const emailResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM,
          to: [parsed.data.email],
          subject: parsed.data.intent === "price-alert" ? "Meterline price-watch request received" : "Your Meterline cost report",
          html: `<div style="font-family:Arial,sans-serif;color:#24312c;line-height:1.6"><h2>Your Meterline report is ready</h2><p>Use this private link to revisit the public cost breakdown:</p><p><a href="${reportUrl}">${reportUrl}</a></p><p>Your email and company details are stored separately and are not displayed on the public report.</p></div>`
        })
      });
      emailSent = emailResponse.ok;
    }

    return NextResponse.json({ saved: true, emailSent, message: emailSent ? "Your report link has been emailed." : "Your details were saved. Email delivery is not configured on this deployment." });
  } catch (error) {
    if (error instanceof RateLimitError) return NextResponse.json({ error: error.message }, { status: 429 });
    const message = error instanceof Error ? error.message : "Unexpected server error.";
    const status = message.includes("not configured") ? 503 : 500;
    return NextResponse.json({ error: status === 503 ? message : "Could not save your details. Please try again." }, { status });
  }
}
