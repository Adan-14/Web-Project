import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/Navbar";
import { ats } from "@/lib/ats-store";
import { useState } from "react";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Create account — HireFlow" }] }),
  component: RegisterPage,
});

function RegisterPage() {
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [otp, setOtp] = useState("");
  const [err, setErr] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const sendCode = async () => {
    setErr("");
    setBusy(true);
    const r = await ats.requestRegistrationOtp(form);
    setBusy(false);
    if (!r.ok) return setErr(r.message);
    setOtpSent(true);
    setOtp("");
  };

  const verifyAndCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const r = await ats.completeRegistration(form.email.trim(), otp.trim());
    setBusy(false);
    if (!r.ok) return setErr(r.message);
    nav({ to: r.user.role === "admin" ? "/admin" : "/candidate" });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 grid place-items-center px-6 py-12">
        <form
          onSubmit={otpSent ? verifyAndCreate : (e) => { e.preventDefault(); void sendCode(); }}
          className="w-full max-w-md bg-card rounded-2xl border shadow-soft p-8"
        >
          <h1 className="text-2xl font-display font-bold">Create your account</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {otpSent
              ? `Enter the 6-digit code sent to ${form.email.trim() || "your email"}.`
              : "Apply to roles across our branches — we’ll verify your email first."}
          </p>

          {err && (
            <div className="mt-4 text-sm text-destructive bg-destructive/10 p-3 rounded-md">{err}</div>
          )}

          {!otpSent ? (
            <>
              {(
                [
                  { k: "name", l: "Full name", t: "text" },
                  { k: "email", l: "Email", t: "email" },
                  { k: "phone", l: "Phone (optional)", t: "tel" },
                  { k: "password", l: "Password", t: "password" },
                ] as const
              ).map((f) => (
                <div key={f.k} className="mt-4">
                  <label className="block text-sm font-medium">{f.l}</label>
                  <input
                    required={f.k !== "phone"}
                    type={f.t}
                    value={(form as Record<string, string>)[f.k]}
                    onChange={(e) => setForm({ ...form, [f.k]: e.target.value })}
                    disabled={busy}
                    className="mt-2 w-full px-3 py-2.5 rounded-md border bg-background outline-none focus:ring-2 focus:ring-ring disabled:opacity-60"
                  />
                </div>
              ))}
              <button
                type="submit"
                disabled={busy}
                className="mt-6 w-full py-2.5 rounded-md bg-primary text-primary-foreground font-medium hover:opacity-90 disabled:opacity-60"
              >
                {busy ? "Sending…" : "Send verification code"}
              </button>
            </>
          ) : (
            <>
              <label className="block mt-6 text-sm font-medium">Verification code</label>
              <input
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000000"
                required
                disabled={busy}
                className="mt-2 w-full px-3 py-2.5 rounded-md border bg-background outline-none focus:ring-2 focus:ring-ring tracking-[0.35em] font-mono text-center text-lg disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={busy || otp.length !== 6}
                className="mt-6 w-full py-2.5 rounded-md bg-primary text-primary-foreground font-medium hover:opacity-90 disabled:opacity-60"
              >
                {busy ? "Creating account…" : "Verify & create account"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setOtpSent(false);
                  setErr("");
                  setOtp("");
                }}
                className="mt-3 w-full py-2 text-sm text-muted-foreground hover:text-foreground"
              >
                ← Edit details
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void sendCode()}
                className="mt-1 w-full py-2 text-sm text-accent font-medium"
              >
                Resend code
              </button>
            </>
          )}

          <p className="mt-4 text-sm text-center text-muted-foreground">
            Already have one? <Link to="/login" className="text-accent font-medium">Sign in</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
