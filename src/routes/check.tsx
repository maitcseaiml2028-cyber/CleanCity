import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { useState, useEffect } from "react";
import { getByPhone, respond, type Complaint, canTransition } from "@/lib/complaints";
import { StatusBadge } from "@/components/StatusBadge";
import { Inbox, Loader2, Search, Check, X, ArrowRight, ShieldAlert, Sparkles } from "lucide-react";

export const Route = createFileRoute("/check")({
  head: () => ({ meta: [{ title: "My Complaints — CleanCity" }] }),
  validateSearch: (s: Record<string, unknown>) => ({ phone: (s.phone as string) || undefined }) as { phone?: string },
  component: CheckPage,
});

function CheckPage() {
  const { phone: initial } = Route.useSearch();
  const [phone, setPhone] = useState(initial || "");
  const [results, setResults] = useState<Complaint[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  async function load(p: string = phone) {
    if (!p.trim()) return;
    setLoading(true);
    try {
      const all = await getByPhone(p);
      setResults(all);
    } finally {
      setLoading(false);
    }
  }

  const [rejectFile, setRejectFile] = useState<File | null>(null);

  async function handleResponse(id: string, action: "approve" | "reject") {
    if (action === "reject" && !reason.trim()) return;
    if (action === "reject" && !rejectFile) {
      alert("Uploading a proof photo is mandatory to reopen the report.");
      return;
    }
    let b64 = "";
    if (action === "reject" && rejectFile) {
      b64 = await new Promise<string>((resolve) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result as string);
        r.readAsDataURL(rejectFile);
      });
    }
    await respond(id, action, reason, b64);
    setRejectingId(null);
    setReason("");
    setRejectFile(null);
    await load();
  }

  useEffect(() => {
    if (initial && results === null && !loading) {
      load(initial);
    }
  }, [initial]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card border border-border text-xs font-semibold text-muted-foreground shadow-[var(--shadow-soft)]">
            <Sparkles className="w-3.5 h-3.5 text-primary" /> Tracking Station
          </span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-foreground">My Complaints</h1>
          <p className="mt-1.5 text-muted-foreground">Search and review progress on the waste remediation requests you submitted.</p>
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); load(); }}
          className="mt-6 flex gap-3 bg-card border border-border p-2 rounded-2xl shadow-[var(--shadow-soft)]"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground" />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your phone number (e.g. 1234567890)"
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-background border border-input focus:outline-none focus:ring-2 focus:ring-ring text-foreground text-sm font-medium"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elegant)] hover:-translate-y-0.5 transition-all text-sm flex items-center justify-center min-w-[110px]"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Track"}
          </button>
        </form>

        <div className="mt-8 space-y-6">
          {loading && (
            <div className="text-center py-12">
              <Loader2 className="w-7 h-7 animate-spin text-primary mx-auto" />
              <p className="mt-2 text-sm text-muted-foreground">Pulling data...</p>
            </div>
          )}

          {!loading && results !== null && results.length === 0 && (
            <div className="text-center py-16 bg-card border border-border rounded-2xl shadow-[var(--shadow-soft)]">
              <Inbox className="w-12 h-12 text-muted-foreground mx-auto" />
              <h3 className="mt-4 font-bold text-foreground">No complaints found</h3>
              <p className="mt-1 text-sm text-muted-foreground">We couldn't find any requests associated with this phone number.</p>
              <Link to="/upload" className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline">
                Submit your first complaint <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

          {results?.map((c) => {
            const canApprove = canTransition(c.status, "resolved");
            const canReject = canTransition(c.status, "reopened");

            return (
              <div key={c.id} className="bg-card border border-border rounded-2xl shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elegant)] transition-all duration-300 overflow-hidden">
                <div className="grid md:grid-cols-[220px,1fr] gap-0">
                  <div className="grid grid-cols-2 md:grid-cols-1 md:grid-rows-2">
                    <div className="relative h-32 md:h-full bg-muted border-b border-border">
                      <img src={c.image_url} alt="before" className="w-full h-full object-cover" />
                      <span className="absolute top-2 left-2 bg-background/80 backdrop-blur px-2 py-0.5 rounded-lg text-[10px] font-bold text-foreground border border-border shadow">BEFORE</span>
                    </div>
                    {c.after_image_url ? (
                      <div className="relative h-32 md:h-full bg-muted border-l md:border-l-0 md:border-t border-border">
                        <img src={c.after_image_url} alt="after" className="w-full h-full object-cover" />
                        <span className="absolute top-2 left-2 bg-background/80 backdrop-blur px-2 py-0.5 rounded-lg text-[10px] font-bold text-foreground border border-border shadow">AFTER</span>
                      </div>
                    ) : (
                      <div className="w-full h-32 md:h-full bg-muted/60 flex items-center justify-center text-xs text-muted-foreground border-l md:border-l-0 md:border-t border-border font-medium px-4 text-center">
                        Cleanup is underway
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-foreground font-semibold leading-relaxed">{c.description}</p>
                        <div className="flex flex-col gap-1.5 items-end">
                          <StatusBadge status={c.status} />
                          {c.priority === "high" && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-50 border border-rose-200 text-rose-600 text-[10px] font-bold rounded-full uppercase tracking-wider">
                              <ShieldAlert className="w-3 h-3" /> High Priority
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="mt-2 text-xs text-muted-foreground">
                        Submitted {new Date(c.created_at).toLocaleString()}
                      </div>

                      {c.reject_reason && (
                        <div className="mt-4 p-3 bg-rose-50/50 dark:bg-rose-500/10 border border-rose-200/50 rounded-xl text-xs text-rose-600 leading-normal">
                          <span className="font-black">Reopened Reason:</span> {c.reject_reason}
                        </div>
                      )}
                    </div>

                    {(canApprove || canReject) && (
                      <div className="mt-5 pt-4 border-t border-border">
                        {rejectingId === c.id ? (
                          <div className="space-y-3">
                            <textarea
                              required
                              value={reason}
                              onChange={(e) => setReason(e.target.value)}
                              placeholder="Briefly state what's still missing or remains to be cleaned..."
                               className="w-full px-4 py-3 text-sm rounded-xl bg-background border border-input focus:outline-none focus:ring-2 focus:ring-ring text-foreground resize-none leading-relaxed"
                            />
                            <div className="flex flex-col gap-1.5">
                              <label className="text-xs text-muted-foreground font-semibold">Upload Photo Proof (Required):</label>
                              <input
                                type="file"
                                accept="image/*"
                                required
                                onChange={(e) => setRejectFile(e.target.files ? e.target.files[0] : null)}
                                className="text-xs text-foreground bg-muted p-2 rounded-xl border border-input focus:outline-none"
                              />
                            </div>
                            <div className="flex gap-2">
                              {canReject && (
                                <button
                                  onClick={() => handleResponse(c.id, "reject")}
                                  className="flex-1 px-4 py-2.5 rounded-xl bg-rose-600 text-rose-50 font-bold text-xs hover:bg-rose-500 transition-all duration-200 shadow"
                                >
                                  Confirm Reopen
                                </button>
                              )}
                              <button
                                onClick={() => { setRejectingId(null); setReason(""); }}
                                className="px-4 py-2.5 rounded-xl bg-accent text-foreground font-bold text-xs hover:bg-muted border border-border transition-all duration-200"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {canApprove && (
                              <button
                                onClick={() => handleResponse(c.id, "approve")}
                                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-emerald-50 font-bold text-xs shadow-[var(--shadow-soft)] transition-all duration-200"
                              >
                                <Check className="w-4 h-4" /> Resolve & Approve
                              </button>
                            )}
                            {canReject && (
                              <button
                                onClick={() => setRejectingId(c.id)}
                                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-rose-50 font-bold text-xs shadow-[var(--shadow-soft)] transition-all duration-200"
                              >
                                <X className="w-4 h-4" /> Reopen Report
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
