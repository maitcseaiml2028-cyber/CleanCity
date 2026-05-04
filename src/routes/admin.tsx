import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { useEffect, useMemo, useState } from "react";
import { listComplaints, updateStatus, getAvailableActions, getTargetStatusFromAction, type Complaint, type ComplaintStatus, getCurrentUser } from "@/lib/complaints";
import { StatusBadge } from "@/components/StatusBadge";
import { Loader2, Phone, Inbox, Calendar, RefreshCcw, Sparkles } from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin Dashboard — CleanCity" }] }),
  component: AdminPage,
});

const FILTERS: { key: "all" | ComplaintStatus; label: string }[] = [
  { key: "all", label: "All Reports" },
  { key: "pending", label: "Pending" },
  { key: "assigned", label: "Assigned" },
  { key: "in_progress", label: "In Progress" },
  { key: "waiting_approval", label: "Waiting Approval" },
  { key: "resolved", label: "Resolved" },
  { key: "reopened", label: "Reopened" },
];

function AdminPage() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate({ to: "/login" });
    }
  }, [user, navigate]);

  const [items, setItems] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<typeof FILTERS[number]["key"]>("all");
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  async function reload() {
    setLoading(true);
    const data = await listComplaints();
    setItems(data);
    setLoading(false);
  }

  useEffect(() => {
    reload();
  }, []);

  const filtered = useMemo(() => {
    let list = filter === "all" ? items : items.filter((i) => i.status === filter);
    // Sort by latest
    return [...list].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [items, filter]);

  async function setStatus(id: string, s: ComplaintStatus) {
    await updateStatus(id, s);
    await reload();
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-start justify-between flex-wrap gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card border border-border text-xs font-semibold text-muted-foreground shadow-[var(--shadow-soft)]">
              <Sparkles className="w-3.5 h-3.5 text-primary" /> Operational Triage
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-foreground">Admin Dashboard</h1>
            <p className="mt-1.5 text-muted-foreground">Manage and resolve municipal waste complaints across the city.</p>
          </div>
          <button
            onClick={reload}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-card border border-border rounded-xl text-sm font-semibold hover:bg-accent text-foreground transition-all"
          >
            <RefreshCcw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-6">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition-all duration-200 ${
                filter === f.key
                  ? "bg-primary text-primary-foreground border-primary shadow-[var(--shadow-soft)]"
                  : "bg-card border-border text-muted-foreground hover:bg-accent"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Cards */}
        <div className="mt-2">
          {loading ? (
            <div className="text-center py-20">
              <Loader2 className="w-7 h-7 animate-spin text-primary mx-auto" />
              <p className="mt-2 text-sm text-muted-foreground">Loading complaints...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 bg-card border border-border rounded-2xl shadow-[var(--shadow-soft)]">
              <Inbox className="w-12 h-12 text-muted-foreground mx-auto" />
              <p className="mt-3 text-base font-medium text-foreground">No complaints found</p>
              <p className="text-xs text-muted-foreground">Try selecting a different filter or refresh the page.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((c) => {
                const actions = getAvailableActions(c.status);

                return (
                  <div
                    key={c.id}
                    className="group bg-card border border-border rounded-2xl shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elegant)] hover:-translate-y-0.5 transition-all overflow-hidden flex flex-col"
                  >
                    <div className="relative h-48 bg-muted">
                      <img
                        src={c.image_url}
                        alt="complaint"
                        onClick={() => setPreviewImage(c.image_url)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer hover:opacity-90"
                      />
                      {c.priority === "high" && (
                        <div className="absolute top-3 right-3 px-2 py-1 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full uppercase tracking-wider">
                          High Priority
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-sm font-medium text-foreground leading-snug line-clamp-2">{c.description}</p>
                        
                        <div className="mt-4 grid grid-cols-2 gap-x-2 gap-y-1 text-xs text-muted-foreground border-t border-border pt-3">
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-primary" /> {c.phone}
                          </div>
                          <div className="flex items-center gap-1.5 justify-end">
                            <Calendar className="w-3.5 h-3.5" /> {new Date(c.created_at).toLocaleDateString()}
                          </div>
                        </div>

                        {c.latitude && c.longitude && (
                          <div className="mt-3 bg-muted/60 border border-border/80 p-3 rounded-xl space-y-2">
                            <div className="flex items-start gap-1 text-sm font-semibold text-foreground">
                              <span className="text-primary text-base">📍</span>
                              <span className="leading-tight break-words">{c.address || `${c.latitude.toFixed(4)}, ${c.longitude.toFixed(4)}`}</span>
                            </div>
                            <div className="flex justify-end pt-1">
                              <a
                                href={`https://www.google.com/maps?q=${c.latitude},${c.longitude}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-background border border-border hover:bg-accent text-xs font-bold rounded-xl text-primary shadow-sm hover:shadow transition-all select-none shrink-0"
                              >
                                👉 Open in Maps
                              </a>
                            </div>
                          </div>
                        )}

                        {c.reject_reason && (
                          <div className="mt-3 p-2.5 bg-destructive/10 border border-destructive/20 rounded-xl text-xs text-destructive">
                            <span className="font-bold">Reopened:</span> {c.reject_reason}
                          </div>
                        )}

                        {c.after_image_url && (
                          <div className="mt-3 p-2.5 bg-muted border border-border rounded-xl">
                            <span className="text-xs font-bold text-muted-foreground block mb-1.5">Worker Proof / Reopen Photo:</span>
                            <div className="relative h-28 w-full bg-background rounded-lg overflow-hidden border border-border">
                              <img
                                src={c.after_image_url}
                                alt="Reopen Proof"
                                onClick={() => setPreviewImage(c.after_image_url)}
                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300 cursor-pointer hover:opacity-90"
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="mt-5 pt-4 border-t border-border flex items-center justify-between gap-2.5">
                        <button
                          onClick={() => setStatus(c.id, "assigned")}
                          disabled={!(c.status === "pending" || c.status === "reopened")}
                          className="flex-1 px-3 py-2.5 rounded-full text-xs font-bold text-blue-600 bg-blue-50 border border-blue-100 hover:bg-blue-100/60 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-center select-none shadow-sm hover:shadow"
                        >
                          Assign
                        </button>
                        
                        <div className="flex-1 flex items-center justify-center min-w-[70px]">
                          <StatusBadge status={c.status} />
                        </div>
                        
                        <button
                          onClick={() => setStatus(c.id, "reopened")}
                          disabled={c.status !== "waiting_approval"}
                          className="flex-1 px-3 py-2.5 rounded-full text-xs font-bold text-rose-600 bg-rose-50 border border-rose-100 hover:bg-rose-100/60 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-center select-none shadow-sm hover:shadow"
                        >
                          Reopen
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {previewImage && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-all duration-300 animate-in fade-in"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-4xl w-full max-h-[90vh] flex items-center justify-center select-none">
            <img
              src={previewImage}
              alt="Preview"
              className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl border border-white/10"
            />
            <button
              onClick={(e) => { e.stopPropagation(); setPreviewImage(null); }}
              className="absolute top-4 right-4 bg-black/60 hover:bg-black/80 text-white rounded-full p-2.5 backdrop-blur-md border border-white/20 transition-all shadow-lg hover:scale-105"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
