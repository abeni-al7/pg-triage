// Visitor tickets live only in this browser (localStorage). Nothing here is sent to the server.
import type { Triage } from "./triage";
import type { Status } from "./statuses";

export type LocalTicket = Triage & {
  id: string;
  createdAt: string;
  title: string;
  body: string;
  status: Status;
};

const KEY = "pg-triage:tickets";

function read(): LocalTicket[] {
  if (typeof window === "undefined") return [];
  try {
    const rows = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

function write(rows: LocalTicket[]) {
  localStorage.setItem(KEY, JSON.stringify(rows.slice(0, 50)));
}

export function listLocal(): LocalTicket[] {
  return read();
}

export function getLocal(id: string): LocalTicket | null {
  return read().find((t) => t.id === id) ?? null;
}

export function saveLocal(title: string, body: string, t: Triage): LocalTicket {
  const ticket: LocalTicket = {
    ...t,
    id: crypto.randomUUID().slice(0, 8),
    createdAt: new Date().toISOString(),
    title,
    body,
    status: t.escalateTo ? "escalated" : "open",
  };
  write([ticket, ...read()]);
  return ticket;
}

export function setLocalStatus(id: string, status: Status): LocalTicket | null {
  const rows = read();
  const t = rows.find((r) => r.id === id);
  if (!t) return null;
  t.status = status;
  write(rows);
  return t;
}

export function deleteLocal(id: string) {
  write(read().filter((t) => t.id !== id));
}
