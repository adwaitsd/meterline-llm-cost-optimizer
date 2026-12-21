import type { Metadata } from "next";
import { Inknut_Antiqua } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const inknut = Inknut_Antiqua({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-display"
});

export const metadata: Metadata = {
  title: "Meterline | LLM Cost Optimizer",
  description: "Understand your LLM API spend and find lower-cost models, caching and batch opportunities.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  openGraph: {
    title: "Meterline | LLM Cost Optimizer",
    description: "A practical cost breakdown for real LLM workloads.",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={inknut.variable}>
      <body>{children}</body>
    </html>
  );
}
