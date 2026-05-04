import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { useEffect, useState } from "react";
import { listComplaints, getCurrentUser, type Complaint } from "@/lib/complaints";
import { Loader2, PieChart, Sparkles, TrendingUp, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Analytics — CleanCity" }] }),
  component: AnalyticsDashboard,
});

function AnalyticsDashboard() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate({ to: "/login" });
    }
  }, [user, navigate]);

  const [items, setItems] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  async function reload() {
    setLoading(true);
    const data = await listComplaints();
    setItems(data);
    setLoading(false);
  }

  useEffect(() => {
    reload();
  }, []);

  const total = items.length;
  const resolved = items.filter((i) => i.status === "resolved").length;
  const pending = items.filter((i) => i.status === "pending").length;
  const active = items.filter((i) => ["assigned", "in_progress"].includes(i.status)).length;
  const reopened = items.filter((i) => i.status === "reopened").length;
  const highPriority = items.filter((i) => i.priority === "high").length;

  const resRate = total === 0 ? 0 : Math.round((resolved / total) * 100);

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card border border-border text-xs font-semibold text-muted-foreground shadow-[var(--shadow-soft)]">
            <Sparkles className="w-3.5 h-3.5 text-primary" /> Municipal Insights
          </span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-foreground">Operational Dashboard</h1>
          <p className="mt-1.5 text-muted-foreground">View and monitor overall complaints performance and resolution metrics.</p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <Loader2 className="w-7 h-7 animate-spin text-primary mx-auto" />
            <p className="mt-2 text-sm text-muted-foreground">Loading Analytics...</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* KPI Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { label: "Total Complaints", value: total, desc: "Across all categories", color: "text-foreground bg-card" },
                { label: "Resolved Work", value: resolved, desc: `${resRate}% Resolution rate`, color: "text-emerald-600 bg-emerald-50/50 dark:bg-emerald-500/10 dark:text-emerald-400" },
                { label: "Pending Triage", value: pending, desc: "Action required", color: "text-amber-600 bg-amber-50/50 dark:bg-amber-500/10 dark:text-amber-400" },
                { label: "Active Field Jobs", value: active, desc: "Work in progress", color: "text-blue-600 bg-blue-50/50 dark:bg-blue-500/10 dark:text-blue-400" },
              ].map((m) => (
                <div key={m.label} className={`p-6 rounded-2xl border border-border shadow-[var(--shadow-soft)] flex flex-col justify-between ${m.color}`}>
                  <div>
                    <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{m.label}</span>
                    <h2 className="text-4xl font-black mt-2 tracking-tight">{m.value}</h2>
                  </div>
                  <p className="text-xs text-muted-foreground mt-4 leading-normal">{m.desc}</p>
                </div>
              ))}
            </div>

            {/* Smart Tracking Cards */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl bg-card border border-border shadow-[var(--shadow-soft)]">
                <div className="flex items-center gap-2 text-foreground font-bold mb-4">
                  <PieChart className="w-5 h-5 text-primary" /> Breakdown by Status
                </div>
                <div className="space-y-4">
                  {[
                    { status: "Pending", count: pending, percent: total === 0 ? 0 : Math.round((pending / total) * 100), color: "bg-amber-400" },
                    { status: "Active Jobs", count: active, percent: total === 0 ? 0 : Math.round((active / total) * 100), color: "bg-blue-400" },
                    { status: "Waiting Approval", count: items.filter((i) => i.status === "waiting_approval").length, percent: total === 0 ? 0 : Math.round((items.filter((i) => i.status === "waiting_approval").length / total) * 100), color: "bg-purple-400" },
                    { status: "Resolved", count: resolved, percent: total === 0 ? 0 : Math.round((resolved / total) * 100), color: "bg-emerald-400" },
                    { status: "Reopened", count: reopened, percent: total === 0 ? 0 : Math.round((reopened / total) * 100), color: "bg-rose-400" },
                  ].map((cat) => (
                    <div key={cat.status}>
                      <div className="flex justify-between text-sm font-medium mb-1">
                        <span className="text-muted-foreground">{cat.status}</span>
                        <span className="text-foreground">{cat.count} ({cat.percent}%)</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-accent border border-border overflow-hidden">
                        <div className={`h-full ${cat.color}`} style={{ width: `${cat.percent}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-card border border-border shadow-[var(--shadow-soft)] flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-foreground font-bold mb-4">
                    <TrendingUp className="w-5 h-5 text-primary" /> Reopen Analytics
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-muted border border-border rounded-xl">
                      <div>
                        <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">High Priority Cases</p>
                        <p className="text-lg font-bold text-foreground mt-0.5">{highPriority} complaints</p>
                      </div>
                      <AlertTriangle className="w-8 h-8 text-rose-500 opacity-80" />
                    </div>

                    <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl">
                      <p className="text-sm font-semibold text-foreground">Automatic Resolution Tracking</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Any cases flagged as "waiting_approval" will be automatically verified and marked resolved if left un-responded by the citizen for more than 5 minutes.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
