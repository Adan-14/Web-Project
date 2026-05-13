import { Link, useNavigate } from "@tanstack/react-router";
import { useAts, ats, useHydrated } from "@/lib/ats-store";
import { Briefcase, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";

export function Navbar() {
  const s = useAts();
  const hydrated = useHydrated();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const me = s.me;

  const logout = () => {
    ats.logout();
    nav({ to: "/" });
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur-lg bg-background/75 border-b">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-display font-bold text-lg">
          <span className="size-8 rounded-lg bg-hero grid place-items-center text-primary-foreground">
            <Briefcase className="size-4" />
          </span>
          HireFlow<span className="text-accent">.</span>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          <Link to="/" activeOptions={{ exact: true }} className="hover:text-accent [&.active]:text-accent">Home</Link>
          <Link to="/jobs" className="hover:text-accent [&.active]:text-accent">Jobs</Link>
          {hydrated && me?.role === "candidate" && (
            <Link to="/candidate" className="hover:text-accent [&.active]:text-accent">My Applications</Link>
          )}
          {hydrated && me?.role === "admin" && (
            <Link to="/admin" className="hover:text-accent [&.active]:text-accent">Admin</Link>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {hydrated && me ? (
            <>
              <div className="text-sm">
                <span className="text-muted-foreground">Hi,</span>{" "}
                <span className="font-medium">{me.name.split(" ")[0]}</span>
              </div>
              <button onClick={logout} className="inline-flex items-center gap-1.5 text-sm px-3 py-2 rounded-md hover:bg-muted">
                <LogOut className="size-4" /> Logout
              </button>
            </>
          ) : hydrated ? (
            <>
              <Link to="/login" className="text-sm px-3 py-2 rounded-md hover:bg-muted">Sign in</Link>
              <Link to="/register" className="text-sm px-4 py-2 rounded-md bg-primary text-primary-foreground hover:opacity-90 shadow-soft">
                Get started
              </Link>
            </>
          ) : null}
        </div>

        <button className="md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t px-6 py-4 space-y-3 bg-background">
          <Link to="/" onClick={() => setOpen(false)} className="block">Home</Link>
          <Link to="/jobs" onClick={() => setOpen(false)} className="block">Jobs</Link>
          {hydrated && me?.role === "candidate" && (
            <Link to="/candidate" onClick={() => setOpen(false)} className="block">My Applications</Link>
          )}
          {hydrated && me?.role === "admin" && (
            <Link to="/admin" onClick={() => setOpen(false)} className="block">Admin</Link>
          )}
          {hydrated && me ? (
            <button onClick={logout} className="text-left w-full">Logout</button>
          ) : hydrated ? (
            <div className="flex gap-3">
              <Link to="/login" className="flex-1 text-center px-3 py-2 rounded-md border">Sign in</Link>
              <Link to="/register" className="flex-1 text-center px-3 py-2 rounded-md bg-primary text-primary-foreground">Get started</Link>
            </div>
          ) : null}
        </div>
      )}
    </header>
  );
}
