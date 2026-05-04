import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { useEffect, useMemo, useState } from "react";
import { listComplaints, updateStatus, type Complaint, type ComplaintStatus } from "@/lib/complaints";
import { StatusBadge } from "@/components/StatusBadge";
import { Loader2, Phone, Inbox } from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin Dashboard — CleanCity" }] }),
  component: AdminPage,
});

const FILTERS: { key: "all" | ComplaintStatus; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "assigned", label: "Assigned" },
  { key: "in_progress", label: "In Progress" },
  { key: "waiting_approval", label: "Waiting Approval" },
  { key: "resolved", label: "Resolved" },
  { key: "reopened", label: "Reopened" },
];

function AdminPage() {
  const [items, setItems] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<typeof FILTERS[number]["key"]>("all");

  async function reload() { setItems(await listComplaints()); setLoading(false); }
  useEffect(() => { reload(); }, []);

  const filtered = useMemo(
    () => (filter === "all" ? items : items.filter((i) => i.status === filter)),
    [items, filter]
  );

  const stats = useMemo(() => ({
    total: items.length,
    pending: items.filter((i) => i.status === "pending").length,
    active: items.filter((i) => ["assigned", "in_progress"].includes(i.status)).length,
    resolved: items.filter((i) => i.status === "resolved").length,
  }), [items]);

  async function setStatus(id: string, s: ComplaintStatus) { await updateStatus(id, s); await reload(); }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-end justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="mt-2 text-muted-foreground">Triage and assign citizen reports across the city.</p>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total", value: stats.total, color: "from-primary to-primary-glow" },
            { label: "Pending", value: stats.pending, color: "from-[oklch(0.85_0.16_90)] to-[oklch(0.78_0.16_60)]" },
            { label: "Active", value: stats.active, color: "from-info to-[oklch(0.7_0.15_220)]" },
            { label: "Resolved", value: stats.resolved, color: "from-success to-primary-glow" },
          ].map((s) => (
            <div key={s.label} className="p-5 rounded-2xl bg-card border border-border shadow-[var(--shadow-soft)]">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} mb-3`} />
              <div className="text-3xl font-bold text-foreground">{s.value}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="mt-8 flex gap-2 overflow-x-auto pb-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap border transition-colors ${
                filter === f.key ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-muted-foreground hover:bg-accent"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Cards */}
        <div className="mt-6">
          {loading ? (
            <div className="text-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary mx-auto" /></div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 bg-card border border-border rounded-2xl">
              <Inbox className="w-12 h-12 text-muted-foreground mx-auto" />
              <p className="mt-3 text-muted-foreground">No complaints in this view.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((c) => (
                <div key={c.id} className="group bg-card border border-border rounded-2xl shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elegant)] hover:-translate-y-0.5 transition-all overflow-hidden flex flex-col">
                  <div className="relative h-44 bg-muted">
                    <img src={c.image_url} alt="" className="w-full h-full object-cover" />
                    <div className="absolute top-3 left-3"><StatusBadge status={c.status} /></div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-sm text-foreground line-clamp-2">{c.description}</p>
                    <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                      <Phone className="w-3 h-3" /> {c.phone}
                      <span>·</span>
                      <span>{new Date(c.created_at).toLocaleDateString()}</span>
                    </div>

                    <div className="mt-4 pt-4 border-t border-border grid grid-cols-3 gap-2">
                      <button onClick={() => setStatus(c.id, "assigned")}
                        className="px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-info/10 text-[oklch(0.45_0.18_250)] border border-info/30 hover:bg-info/20">
                        Assign
                      </button>
                      <button onClick={() => setStatus(c.id, "in_progress")}
                        className="px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-warning/15 text-[oklch(0.45_0.13_90)] border border-warning/30 hover:bg-warning/25">
                        In Progress
                      </button>
                      <button onClick={() => setStatus(c.id, "waiting_approval")}
                        className="px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-accent text-foreground border border-border hover:bg-secondary">
                        Awaiting
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
