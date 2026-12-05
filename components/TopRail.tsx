"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApiKey } from "@/lib/apiKey";

const BAYS = [
  { href: "/", label: "New" },
  { href: "/queue", label: "Queue" },
  { href: "/evals", label: "Evals" },
];

export default function TopRail() {
  const path = usePathname();
  const key = useApiKey();
  const active = (href: string) =>
    href === "/" ? path === "/" : path.startsWith(href) || (href === "/queue" && /^\/(tickets|mine)\//.test(path));
  return (
    <header className="toprail">
      <div className="toprail-inner">
        <Link href="/" className="brand">
          pg-triage <small>Postgres support strips</small>
        </Link>
        <nav className="bays" aria-label="Main">
          {BAYS.map((b) => (
            <Link key={b.href} href={b.href} aria-current={active(b.href) ? "page" : undefined}>
              {b.label}
            </Link>
          ))}
        </nav>
        <span className={`keychip ${key ? "on" : "off"}`} aria-live="polite">
          <span>Key</span>
          <span>{key ? "ready" : "none"}</span>
        </span>
        <a className="gh" href="https://github.com/abeni-al7/pg-triage">
          GitHub
        </a>
      </div>
    </header>
  );
}
