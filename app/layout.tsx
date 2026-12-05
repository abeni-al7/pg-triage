import type { Metadata } from "next";
import TopRail from "@/components/TopRail";
import "./globals.css";

export const metadata: Metadata = {
  title: "pg-triage: support triage for Postgres issues",
  description:
    "Paste a Postgres or Supabase problem and get a category, likely cause, safe SQL, docs and a draft reply. Rules first, then Gemini with your own key.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <TopRail />
        <main>{children}</main>
      </body>
    </html>
  );
}
