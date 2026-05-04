import { Link } from "@tanstack/react-router";
import { Recycle } from "lucide-react";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/upload", label: "Report Issue" },
  { to: "/check", label: "My Complaints" },
  { to: "/admin", label: "Admin" },
  { to: "/worker", label: "Worker" },
] as const;

export function Header() {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-lg bg-background/80 border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center shadow-[var(--shadow-glow)] group-hover:scale-105 transition-transform">
            <Recycle className="w-5 h-5 text-primary-foreground" />
          </div>
          <div className="leading-tight">
            <div className="font-bold text-foreground">CleanCity</div>
            <div className="text-[10px] text-muted-foreground -mt-0.5 uppercase tracking-wider">Smart Waste</div>
          </div>
        </Link>
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              activeProps={{ className: "px-3 py-2 rounded-lg text-sm font-semibold text-primary bg-accent" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <Link
          to="/upload"
          className="md:hidden inline-flex items-center justify-center px-3 py-2 rounded-lg text-sm font-semibold bg-primary text-primary-foreground"
        >
          Report
        </Link>
      </div>
    </header>
  );
}
