import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { ArrowRight, Camera, MapPin, ShieldCheck, Sparkles, Truck, Users } from "lucide-react";
import heroImg from "@/assets/hero-city.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CleanCity — Smart Waste Management" },
      { name: "description", content: "Report overflowing bins and waste issues in seconds. Track resolution from pickup to verification." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[var(--gradient-soft)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-24 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-card border border-border text-xs font-semibold text-muted-foreground shadow-[var(--shadow-soft)]">
              <Sparkles className="w-3.5 h-3.5 text-primary" /> Smart Municipal Platform
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.05]">
              A cleaner city,
              <span className="block bg-clip-text text-transparent bg-[var(--gradient-hero)]">
                one report at a time.
              </span>
            </h1>
            <p className="mt-5 text-lg text-muted-foreground max-w-xl">
              Snap a photo, drop a description, and let our team handle the rest. Track every complaint
              from pickup to verified resolution — all in one place.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold shadow-[var(--shadow-elegant)] hover:shadow-[var(--shadow-glow)] hover:-translate-y-0.5 transition-all"
              >
                Report an Issue <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/check"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-card border border-border text-foreground font-semibold hover:bg-accent transition-colors"
              >
                Track My Complaints
              </Link>
            </div>

            <dl className="mt-10 grid grid-cols-3 gap-6 max-w-md">
              {[
                { v: "24h", k: "Avg response" },
                { v: "98%", k: "Resolution" },
                { v: "12k+", k: "Reports" },
              ].map((s) => (
                <div key={s.k}>
                  <dt className="text-2xl font-bold text-foreground">{s.v}</dt>
                  <dd className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{s.k}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 bg-[var(--gradient-hero)] opacity-20 blur-3xl rounded-full" />
            <img
              src={heroImg}
              alt="Smart city with green waste management"
              width={1536}
              height={896}
              className="relative rounded-3xl shadow-[var(--shadow-elegant)] border border-border"
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">How CleanCity works</h2>
          <p className="mt-3 text-muted-foreground">From citizen report to verified cleanup in four simple steps.</p>
        </div>
        <div className="mt-12 grid md:grid-cols-4 gap-5">
          {[
            { icon: Camera, title: "Snap & Submit", desc: "Upload a photo and brief description of the issue." },
            { icon: MapPin, title: "Get Assigned", desc: "Admins triage and assign a worker to your complaint." },
            { icon: Truck, title: "Cleanup", desc: "A worker resolves it and uploads an after photo." },
            { icon: ShieldCheck, title: "You Approve", desc: "Confirm it's fixed — or reopen with a reason." },
          ].map((f, i) => (
            <div key={f.title} className="p-6 rounded-2xl bg-[var(--gradient-card)] border border-border shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elegant)] hover:-translate-y-1 transition-all">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <span className="text-xs font-bold text-muted-foreground">0{i + 1}</span>
              </div>
              <h3 className="mt-4 font-semibold text-foreground">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Roles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-24">
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { to: "/upload", title: "Citizens", desc: "Report waste issues anonymously with just a phone number.", icon: Users, cta: "Report now" },
            { to: "/admin", title: "Admins", desc: "Triage, assign and monitor every complaint in real time.", icon: ShieldCheck, cta: "Open dashboard" },
            { to: "/worker", title: "Workers", desc: "View assigned jobs and submit cleanup proof.", icon: Truck, cta: "Worker portal" },
          ].map((r) => (
            <Link
              key={r.title}
              to={r.to}
              className="group p-7 rounded-2xl bg-card border border-border hover:border-primary/50 hover:shadow-[var(--shadow-elegant)] transition-all"
            >
              <r.icon className="w-7 h-7 text-primary" />
              <h3 className="mt-4 text-xl font-bold text-foreground">{r.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{r.desc}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-primary group-hover:gap-2 transition-all">
                {r.cta} <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} CleanCity Municipal Services. Built for cleaner communities.
        </div>
      </footer>
    </div>
  );
}
