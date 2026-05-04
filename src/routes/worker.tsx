import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { useEffect, useState } from "react";
import { listComplaints, updateStatus, uploadAfterImage, type Complaint, type ComplaintStatus, getCurrentUser, canTransition } from "@/lib/complaints";
import { StatusBadge } from "@/components/StatusBadge";
import { Camera, Loader2, Phone, Inbox, CheckCircle2, Sparkles, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/worker")({
  head: () => ({ meta: [{ title: "Worker Portal — CleanCity" }] }),
  component: WorkerPage,
});

function WorkerPage() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  useEffect(() => {
    if (!user || user.role !== "worker") {
      navigate({ to: "/login" });
    }
  }, [user, navigate]);

  const [items, setItems] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function reload() {
    setLoading(true);
    const all = await listComplaints();
    // Only show active field tasks that are assigned, in_progress, or reopened
    setItems(all.filter((c) => ["assigned", "in_progress", "reopened"].includes(c.status)));
    setLoading(false);
  }

  useEffect(() => {
    reload();
  }, []);

  async function setStatus(id: string, s: ComplaintStatus) {
    await updateStatus(id, s);
    await reload();
  }

  async function onUpload(id: string, file: File) {
    setUploadingId(id);
    try {
      await uploadAfterImage(id, file);
      setDone(id);
      setTimeout(() => setDone(null), 2000);
      await reload();
    } finally {
      setUploadingId(null);
    }
  }

  if (!user || user.role !== "worker") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card border border-border text-xs font-semibold text-muted-foreground shadow-[var(--shadow-soft)]">
            <Sparkles className="w-3.5 h-3.5 text-primary" /> On-Demand Remediation
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground mt-3">Worker Portal</h1>
          <p className="mt-1 text-muted-foreground">Upload cleanup proof photos to clear assigned tasks from the operational list.</p>
        </div>

        <div className="mt-8">
          {loading ? (
            <div className="text-center py-20">
              <Loader2 className="w-7 h-7 animate-spin text-primary mx-auto" />
              <p className="mt-2 text-sm text-muted-foreground">Fetching assigned jobs...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-20 bg-card border border-border rounded-2xl shadow-[var(--shadow-soft)]">
              <Inbox className="w-12 h-12 text-muted-foreground mx-auto" />
              <p className="mt-3 text-base font-bold text-foreground">No active cleanup tasks</p>
              <p className="text-xs text-muted-foreground">All assignments are up-to-date. Great work! 🎉</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((c) => {
                const canComplete = canTransition(c.status, "waiting_approval");
                const canAcceptJob = canTransition(c.status, "in_progress");

                return (
                  <div key={c.id} className="group bg-card border border-border rounded-2xl shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elegant)] hover:-translate-y-0.5 transition-all overflow-hidden flex flex-col justify-between">
                    <div>
                      <div className="relative h-48 bg-muted">
                        <img src={c.image_url} alt="complaint" className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300" />
                        <div className="absolute top-3 left-3"><StatusBadge status={c.status} /></div>
                        {c.priority === "high" && (
                          <div className="absolute top-3 right-3 px-2 py-1 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full uppercase tracking-wider">
                            High Priority
                          </div>
                        )}
                      </div>
                      <div className="p-5">
                        <p className="text-sm font-medium text-foreground line-clamp-2 leading-relaxed">{c.description}</p>
                        
                        <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground border-t border-border pt-3">
                          <Phone className="w-3.5 h-3.5 text-primary" /> Contact citizen: <span className="text-foreground font-semibold">{c.phone}</span>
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
                          <div className="mt-3 p-3 bg-destructive/5 border border-destructive/20 rounded-xl flex items-start gap-2 text-xs text-destructive">
                            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-bold">Citizen rejected previous cleanup:</span>
                              <p className="mt-0.5 opacity-90">{c.reject_reason}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="p-5 pt-0">
                      {canAcceptJob && (
                        <button
                          onClick={() => setStatus(c.id, "in_progress")}
                          className="w-full px-4 py-3.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm shadow-[var(--shadow-soft)] hover:opacity-95 hover:-translate-y-0.5 transition-all duration-200 mb-2 text-center"
                        >
                          Mark Job in Progress
                        </button>
                      )}

                      {canComplete ? (
                        <div>
                          {done === c.id ? (
                            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-bold shadow-[var(--shadow-soft)]">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Cleanup proof submitted!
                            </div>
                          ) : (
                            <label className="cursor-pointer w-full inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-glow)] hover:-translate-y-0.5 transition-all duration-200">
                              {uploadingId === c.id ? (
                                <><Loader2 className="w-4 h-4 animate-spin" /> Submitting Proof...</>
                              ) : (
                                <><Camera className="w-4 h-4" /> Upload Cleanup Proof</>
                              )}
                              <input
                                type="file" accept="image/*" className="hidden"
                                disabled={uploadingId === c.id}
                                onChange={(e) => { const f = e.target.files?.[0]; if (f) onUpload(c.id, f); }}
                              />
                            </label>
                          )}
                        </div>
                      ) : (
                        !canAcceptJob && (
                          <span className="text-xs text-muted-foreground font-medium flex items-center justify-center py-2">
                            Awaiting status update
                          </span>
                        )
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
