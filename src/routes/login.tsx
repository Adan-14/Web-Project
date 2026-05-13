import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/Navbar";
import { ats } from "@/lib/ats-store";
import { useState } from "react";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — HireFlow" }] }),
  component: LoginPage,
});

function LoginPage() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    const result = await ats.login(email, pw);
    if (!result.ok) return setErr(result.message);
    nav({ to: result.user.role === "admin" ? "/admin" : "/candidate" });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 grid place-items-center px-6 py-12">
        <form onSubmit={submit} className="w-full max-w-md bg-card rounded-2xl border shadow-soft p-8">
          <h1 className="text-2xl font-display font-bold">Welcome back</h1>
          <p className="text-sm text-muted-foreground mt-1">Sign in to your HireFlow account.</p>

          {err && <div className="mt-4 text-sm text-destructive bg-destructive/10 p-3 rounded-md">{err}</div>}

          <label className="block mt-6 text-sm font-medium">Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required
            className="mt-2 w-full px-3 py-2.5 rounded-md border bg-background outline-none focus:ring-2 focus:ring-ring" />

          <label className="block mt-4 text-sm font-medium">Password</label>
          <input value={pw} onChange={(e) => setPw(e.target.value)} type="password" required
            className="mt-2 w-full px-3 py-2.5 rounded-md border bg-background outline-none focus:ring-2 focus:ring-ring" />

          <button className="mt-6 w-full py-2.5 rounded-md bg-primary text-primary-foreground font-medium hover:opacity-90">Sign in</button>

          <p className="mt-4 text-sm text-center text-muted-foreground">
            New here? <Link to="/register" className="text-accent font-medium">Create an account</Link>
          </p>

          <div className="mt-6 pt-6 border-t text-xs text-muted-foreground space-y-1">
            <div><b>Admin:</b> admin@hireflow.io / admin123</div>
            <div><b>Candidate:</b> aisha@example.com / candidate123</div>
          </div>
        </form>
      </main>
    </div>
  );
}
