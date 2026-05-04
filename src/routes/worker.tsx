import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { useEffect, useState } from "react";
import { listComplaints, uploadAfterImage, type Complaint } from "@/lib/complaints";
import { StatusBadge } from "@/components/StatusBadge";
import { Camera, Loader2, Phone, Inbox, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/worker")({
  head: () => ({ meta: [{ title: "Worker Portal — CleanCity" }] }),
  component: WorkerPage,
});

function WorkerPage() {
  const [items, setItems] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function reload() {
    const all = await listComplaints();
    setItems(all.filter((c) => ["assigned", "in_progress", "reopened"].includes(c.status)));
    setLoading(false);
  }
  useEffect(() => { reload(); }, []);

  async function onUpload(id: string, file: File) {
    setUploadingId(id);
    try {
      await uploadAfterImage(id, file);
      setDone(id);
      setTimeout(() => setDone(null), 2000);
      await reload();
    } finally { setUploadingId(null); }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-foreground">Worker Portal</h1>
        <p className="mt-2 text-muted-foreground">Upload an after photo to mark a job as awaiting approval.</p>

        <div className="mt-8">
          {loading ? (
            <div className="text-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary mx-auto" /></div>
          ) : items.length === 0 ? (
            <div className="text-center py-20 bg-card border border-border rounded-2xl">
              <Inbox className="w-12 h-12 text-muted-foreground mx-auto" />
              <p className="mt-3 text-muted-foreground">No active jobs right now. Great work! 🎉</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {items.map((c) => (
                <div key={c.id} className="bg-card border border-border rounded-2xl shadow-[var(--shadow-soft)] overflow-hidden flex flex-col">
                  <div className="relative h-44">
                    <img src={c.image_url} alt="" className="w-full h-full object-cover" />
                    <div className="absolute top-3 left-3"><StatusBadge status={c.status} /></div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-sm text-foreground line-clamp-2">{c.description}</p>
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Phone className="w-3 h-3" /> {c.phone}
                    </div>

                    <div className="mt-auto pt-4">
                      {done === c.id ? (
                        <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-success/15 text-[oklch(0.4_0.15_145)] text-sm font-semibold">
                          <CheckCircle2 className="w-4 h-4" /> Submitted for approval
                        </div>
                      ) : (
                        <label className="cursor-pointer w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-glow)] transition-all">
                          {uploadingId === c.id ? (
                            <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
                          ) : (
                            <><Camera className="w-4 h-4" /> Upload After Photo</>
                          )}
                          <input
                            type="file" accept="image/*" className="hidden"
                            disabled={uploadingId === c.id}
                            onChange={(e) => { const f = e.target.files?.[0]; if (f) onUpload(c.id, f); }}
                          />
                        </label>
                      )}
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
