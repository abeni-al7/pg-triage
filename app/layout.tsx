import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "pg-triage: support triage for Postgres issues",
  description: "Paste a Postgres or Supabase problem and get a category, likely cause, fix SQL, docs and a draft reply.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/" className="brand">pg-triage</Link>
          <nav>
            <Link href="/">New ticket</Link>
            <Link href="/queue">Queue</Link>
            <Link href="/evals">Evals</Link>
            <a href="https://github.com/abeni-al7/pg-triage">GitHub</a>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
