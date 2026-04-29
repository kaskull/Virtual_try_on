import type { TryOnMode } from "./types";

interface TryOnAuditRecord {
  requestId: string;
  mode: TryOnMode;
  provider: string;
  fallbackUsed: boolean;
  startedAt: string;
  durationMs: number;
  status: "success" | "error";
  error?: string;
}

const records = new Map<string, TryOnAuditRecord>();

export function saveAuditRecord(record: TryOnAuditRecord): void {
  records.set(record.requestId, record);
}

export function getAuditRecord(requestId: string): TryOnAuditRecord | undefined {
  return records.get(requestId);
}

export function listAuditRecords(): TryOnAuditRecord[] {
  return Array.from(records.values()).sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}
