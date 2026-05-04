import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { useState } from "react";
import { Shield, Sparkles, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Log In — CleanCity" }] }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (email === "admin@gmail.com" && password === "1234") {
      const session = { email, role: "admin" as const };
      localStorage.setItem("clean_city_auth", JSON.stringify(session));
      navigate({ to: "/admin" });
    } else if (email === "worker@gmail.com" && password === "1234") {
      const session = { email, role: "worker" as const };
      localStorage.setItem("clean_city_auth", JSON.stringify(session));
      navigate({ to: "/worker" });
    } else {
      setError("Invalid email or password. Please use correct predefined credentials.");
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-md mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-card border border-border text-xs font-semibold text-muted-foreground shadow-[var(--shadow-soft)]">
            <Sparkles className="w-3.5 h-3.5 text-primary" /> Secure Gateway
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground">Sign In</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Access administrative or field worker portals using your credentials.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl shadow-[var(--shadow-elegant)] p-6 sm:p-8 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">Email address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@gmail.com or worker@gmail.com"
              className="w-full px-4 py-3 rounded-xl bg-background border border-input focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl bg-background border border-input focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-sm text-destructive leading-normal">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold shadow-[var(--shadow-elegant)] hover:shadow-[var(--shadow-glow)] hover:-translate-y-0.5 transition-all duration-200"
          >
            <Shield className="w-4 h-4" /> Sign In securely
          </button>

          <div className="pt-4 border-t border-border mt-4 text-xs text-muted-foreground space-y-1">
            <p><span className="font-bold text-foreground">Admin:</span> admin@gmail.com / 1234</p>
            <p><span className="font-bold text-foreground">Worker:</span> worker@gmail.com / 1234</p>
          </div>
        </form>
      </div>
    </div>
  );
}
