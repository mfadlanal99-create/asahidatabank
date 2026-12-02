export type Tab =
  | "dashboard"
  | "work_orders"
  | "assets"
  | "parts"
  | "purchase_orders"
  | "vendors"
  | "permits"
  | "handovers"
  | "schedules"
  | "breakdowns"
  | "documents"
  | "admin";

export function formatLabel(value: string): string {
  if (!value) return "";
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function formatActivityTitle(code: string, title: string): string {
  if (!code) return title;
  if (title.toUpperCase().includes(code.toUpperCase())) {
    return title;
  }
  return `${code} · ${title}`;
}

export function chipClass(value: string): string {
  const v = value.toLowerCase();
  if (
    [
      "operational",
      "resolved",
      "scheduled",
      "low",
      "completed",
      "active",
      "in_stock",
      "received",
      "cleared",
      "normal",
      "acknowledged",
    ].includes(v)
  ) {
    return "status-chip chip-ok";
  }
  if (
    [
      "maintenance",
      "investigating",
      "medium",
      "major",
      "pm",
      "pdm",
      "in_progress",
      "expiring",
      "high",
      "ordered",
      "warning",
      "pending_ack",
    ].includes(v)
  ) {
    return "status-chip chip-warn";
  }
  if (
    [
      "down",
      "critical",
      "overdue",
      "open",
      "low_stock",
      "expired",
      "inactive",
    ].includes(v)
  ) {
    return "status-chip chip-err";
  }
  return "status-chip chip-info";
}
