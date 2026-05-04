import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { useState } from "react";
import { getByPhone, respond, type Complaint } from "@/lib/complaints";
import { StatusBadge } from "@/components/StatusBadge";
import { Inbox, Loader2, Search, Check, X, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/check")({
  head: () => ({ meta: [{ title: "My Complaints — CleanCity" }] }),
  validateSearch: (s: Record<string, unknown>) => ({ phone: (s.phone as string) ?? "" }),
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
    try { setResults(await getByPhone(p)); } finally { setLoading(false); }
  }

  async function handleResponse(id: string, action: "approve" | "reject") {
    if (action === "reject" && !reason.trim()) return;
    await respond(id, action, reason);
    setRejectingId(null); setReason("");
    await load();
  }

  // auto-load if phone passed
  if (initial && results === null && !loading) load(initial);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="text-3xl sm:text-4xl font-bold text-foreground">My Complaints</h1>
        <p className="mt-2 text-muted-foreground">Enter your phone number to view all complaints you've submitted.</p>

        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="mt-6 flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your phone number"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-card border border-input focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
            />
          </div>
          <button className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elegant)] transition-all">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Search"}
          </button>
        </form>

        <div className="mt-8 space-y-4">
          {loading && <div className="text-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary mx-auto" /></div>}

          {!loading && results !== null && results.length === 0 && (
            <div className="text-center py-16 bg-card border border-border rounded-2xl">
              <Inbox className="w-12 h-12 text-muted-foreground mx-auto" />
              <h3 className="mt-4 font-semibold text-foreground">No complaints found</h3>
              <p className="mt-1 text-sm text-muted-foreground">No reports match this phone number.</p>
              <Link to="/upload" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                Submit your first complaint <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

          {results?.map((c) => (
            <div key={c.id} className="bg-card border border-border rounded-2xl shadow-[var(--shadow-soft)] overflow-hidden">
              <div className="grid sm:grid-cols-[200px,1fr] gap-0">
                <div className="grid grid-cols-2 sm:grid-cols-1 sm:grid-rows-2">
                  <img src={c.image_url} alt="before" className="w-full h-32 sm:h-full object-cover" />
                  {c.after_image_url ? (
                    <img src={c.after_image_url} alt="after" className="w-full h-32 sm:h-full object-cover border-l sm:border-l-0 sm:border-t border-border" />
                  ) : (
                    <div className="w-full h-32 sm:h-full bg-muted flex items-center justify-center text-xs text-muted-foreground border-l sm:border-l-0 sm:border-t border-border">
                      Awaiting cleanup
                    </div>
                  )}
                </div>
                <div className="p-5 flex flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-foreground font-medium">{c.description}</p>
                    <StatusBadge status={c.status} />
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground">
                    Submitted {new Date(c.created_at).toLocaleString()}
                  </div>
                  {c.reject_reason && (
                    <div className="mt-3 text-sm p-3 rounded-lg bg-destructive/10 border border-destructive/30">
                      <span className="font-semibold">Reopened:</span> {c.reject_reason}
                    </div>
                  )}

                  {c.status === "waiting_approval" && (
                    <div className="mt-auto pt-4 border-t border-border mt-4">
                      {rejectingId === c.id ? (
                        <div className="space-y-2">
                          <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Tell us what's still wrong..."
                            rows={2}
                            className="w-full px-3 py-2 text-sm rounded-lg bg-background border border-input focus:outline-none focus:ring-2 focus:ring-ring"
                          />
                          <div className="flex gap-2">
                            <button onClick={() => handleResponse(c.id, "reject")} className="flex-1 px-4 py-2 rounded-lg bg-destructive text-destructive-foreground font-semibold text-sm hover:opacity-90">Reopen</button>
                            <button onClick={() => { setRejectingId(null); setReason(""); }} className="px-4 py-2 rounded-lg bg-muted text-foreground text-sm hover:bg-accent">Cancel</button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button onClick={() => handleResponse(c.id, "approve")} className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-success text-success-foreground font-semibold text-sm hover:opacity-90">
                            <Check className="w-4 h-4" /> Approve
                          </button>
                          <button onClick={() => setRejectingId(c.id)} className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-destructive text-destructive-foreground font-semibold text-sm hover:opacity-90">
                            <X className="w-4 h-4" /> Reject
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
