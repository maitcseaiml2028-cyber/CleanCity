import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { useState } from "react";
import { createComplaint } from "@/lib/complaints";
import { Camera, Loader2, Upload, CheckCircle2, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/upload")({
  head: () => ({ meta: [{ title: "Report an Issue — CleanCity" }, { name: "description", content: "Submit a waste complaint with a photo and your phone number." }] }),
  component: UploadPage,
});

function UploadPage() {
  const nav = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 8 * 1024 * 1024) { setError("Image must be under 8MB"); return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setError(null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!file) return setError("Please attach a photo of the issue.");
    if (!description.trim() || description.length > 500) return setError("Description is required (max 500 chars).");
    if (!/^[+0-9\s-]{7,20}$/.test(phone)) return setError("Enter a valid phone number.");
    setLoading(true);
    try {
      await createComplaint({ description: description.trim(), phone: phone.trim(), image: file });
      setSuccess(true);
      setTimeout(() => nav({ to: "/check", search: { phone } as never }), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground">Report a Waste Issue</h1>
          <p className="mt-2 text-muted-foreground">Help us keep the city clean. Your report goes straight to the municipal team.</p>
        </div>

        <form onSubmit={onSubmit} className="bg-card border border-border rounded-2xl shadow-[var(--shadow-soft)] p-6 sm:p-8 space-y-6">
          {/* Image uploader */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">Photo of the issue</label>
            {preview ? (
              <div className="relative group rounded-xl overflow-hidden border border-border">
                <img src={preview} alt="preview" className="w-full h-64 object-cover" />
                <button type="button" onClick={() => { setFile(null); setPreview(null); }}
                  className="absolute top-3 right-3 bg-background/90 backdrop-blur px-3 py-1.5 rounded-lg text-xs font-semibold border border-border hover:bg-background">
                  Replace
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-primary hover:bg-accent/40 transition-colors">
                <Camera className="w-10 h-10 text-muted-foreground" />
                <span className="mt-3 font-medium text-foreground">Click to upload a photo</span>
                <span className="text-xs text-muted-foreground mt-1">JPG, PNG up to 8MB</span>
                <input type="file" accept="image/*" onChange={onFileChange} className="hidden" />
              </label>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={500}
              rows={4}
              placeholder="Overflowing bin near the park entrance, plastic bags scattered..."
              className="w-full px-4 py-3 rounded-xl bg-background border border-input focus:outline-none focus:ring-2 focus:ring-ring text-foreground resize-none"
            />
            <div className="text-xs text-muted-foreground mt-1 text-right">{description.length}/500</div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">Phone number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 123 4567"
              className="w-full px-4 py-3 rounded-xl bg-background border border-input focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
            />
            <p className="text-xs text-muted-foreground mt-1.5">We'll use this to identify your complaints. No login needed.</p>
          </div>

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-sm text-[oklch(0.45_0.2_25)]">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {error}
            </div>
          )}
          {success && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-success/10 border border-success/30 text-sm text-[oklch(0.4_0.15_145)]">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" /> Complaint submitted! Redirecting...
            </div>
          )}

          <button
            type="submit"
            disabled={loading || success}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold shadow-[var(--shadow-elegant)] hover:shadow-[var(--shadow-glow)] disabled:opacity-60 disabled:cursor-not-allowed transition-all"
          >
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</> : <><Upload className="w-4 h-4" /> Submit Complaint</>}
          </button>
        </form>
      </div>
    </div>
  );
}
