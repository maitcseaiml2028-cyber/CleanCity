import { Link, useNavigate } from "@tanstack/react-router";
import { Recycle, LogOut, User } from "lucide-react";
import { getCurrentUser, logout } from "@/lib/complaints";

export function Header() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  function handleLogout() {
    logout();
    navigate({ to: "/" });
  }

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
          <Link
            to="/"
            className="px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            activeProps={{ className: "px-3 py-2 rounded-lg text-sm font-semibold text-primary bg-accent" }}
          >
            Home
          </Link>

          {!user && (
            <>
              <Link
                to="/upload"
                className="px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                activeProps={{ className: "px-3 py-2 rounded-lg text-sm font-semibold text-primary bg-accent" }}
              >
                Report Issue
              </Link>
              <Link
                to="/check"
                className="px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                activeProps={{ className: "px-3 py-2 rounded-lg text-sm font-semibold text-primary bg-accent" }}
              >
                My Complaints
              </Link>
              <Link
                to="/login"
                className="px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                activeProps={{ className: "px-3 py-2 rounded-lg text-sm font-semibold text-primary bg-accent" }}
              >
                Sign In
              </Link>
            </>
          )}

          {user && user.role === "admin" && (
            <>
              <Link
                to="/admin"
                className="px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                activeProps={{ className: "px-3 py-2 rounded-lg text-sm font-semibold text-primary bg-accent" }}
              >
                Admin Dashboard
              </Link>
              <Link
                to="/dashboard"
                className="px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                activeProps={{ className: "px-3 py-2 rounded-lg text-sm font-semibold text-primary bg-accent" }}
              >
                Analytics
              </Link>
            </>
          )}

          {user && user.role === "worker" && (
            <Link
              to="/worker"
              className="px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              activeProps={{ className: "px-3 py-2 rounded-lg text-sm font-semibold text-primary bg-accent" }}
            >
              Worker Panel
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-accent border border-border text-foreground">
                <User className="w-3.5 h-3.5 text-primary" /> {user.email}
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-accent transition-all"
              >
                <LogOut className="w-3.5 h-3.5" /> Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-xs shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elegant)] hover:-translate-y-0.5 transition-all"
            >
              Portal Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
