import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return new ImageResponse(
      (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#f2f0e8", color: "#20302a", fontSize: 48, fontFamily: "Arial" }}>Meterline · LLM Cost Optimizer</div>
      ),
      { ...size }
    );
  }
  let monthlySavings = 0;
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (supabaseUrl && serviceKey) {
      const response = await fetch(`${supabaseUrl}/rest/v1/public_reports?id=eq.${id}&select=payload`, {
        headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` }
      });
      if (response.ok) {
        const [row] = await response.json();
        monthlySavings = Number(row?.payload?.results?.monthlySavings || 0);
      }
    }
  } catch {
    monthlySavings = 0;
  }
  const formatted = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(monthlySavings);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f2f0e8", color: "#20302a", padding: "72px", fontFamily: "Arial" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 30, fontWeight: 700 }}>meterline<span style={{ color: "#618779" }}>.</span></div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ fontSize: 24, letterSpacing: 3, color: "#5f7f73" }}>LLM COST OPTIMIZER</div>
          <div style={{ fontSize: 40, maxWidth: 900, lineHeight: 1.15 }}>Potential monthly savings</div>
          <div style={{ fontSize: 112, lineHeight: 1, fontWeight: 700, color: "#315e51" }}>{formatted}</div>
        </div>
        <div style={{ fontSize: 22, color: "#68736e" }}>A transparent estimate from your LLM workload</div>
      </div>
    ),
    { ...size }
  );
}
