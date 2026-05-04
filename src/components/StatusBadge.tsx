import type { Database } from "@/integrations/supabase/types";

type Status = Database["public"]["Enums"]["complaint_status"];

const map: Record<Status, { label: string; cls: string }> = {
  pending: { label: "Pending", cls: "bg-warning/15 text-warning-foreground border-warning/40 [&]:text-[oklch(0.45_0.13_90)]" },
  assigned: { label: "Assigned", cls: "bg-info/15 border-info/40 text-[oklch(0.45_0.18_250)]" },
  in_progress: { label: "In Progress", cls: "bg-info/15 border-info/40 text-[oklch(0.45_0.18_250)]" },
  waiting_approval: { label: "Waiting Approval", cls: "bg-[oklch(0.95_0.08_300)] border-[oklch(0.7_0.15_300)]/40 text-[oklch(0.4_0.18_300)]" },
  resolved: { label: "Resolved", cls: "bg-success/15 border-success/40 text-[oklch(0.4_0.15_145)]" },
  rejected: { label: "Rejected", cls: "bg-destructive/15 border-destructive/40 text-[oklch(0.45_0.2_25)]" },
  reopened: { label: "Reopened", cls: "bg-warning/15 border-warning/40 text-[oklch(0.45_0.13_90)]" },
};

export function StatusBadge({ status }: { status: Status }) {
  const s = map[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${s.cls}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {s.label}
    </span>
  );
}
