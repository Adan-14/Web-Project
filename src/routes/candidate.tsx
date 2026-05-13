import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ats, statusColor, useAts, useHydrated } from "@/lib/ats-store";
import { useEffect, useState } from "react";
import { Briefcase, Calendar, FileText, User as UserIcon } from "lucide-react";

export const Route = createFileRoute("/candidate")({
  head: () => ({ meta: [{ title: "My applications — HireFlow" }] }),
  component: CandidateDashboard,
});

function CandidateDashboard() {
  const s = useAts();
  const hydrated = useHydrated();
  const nav = useNavigate();
  const me = s.me;

  useEffect(() => {
    if (hydrated && (!me || me.role !== "candidate")) nav({ to: "/login" });
  }, [hydrated, me, nav]);

  const [tab, setTab] = useState<"apps" | "profile">("apps");
  const [profile, setProfile] = useState<{ name: string; headline: string; about: string; phone: string; profileImageFile: File | null }>({ name: "", headline: "", about: "", phone: "", profileImageFile: null });
  useEffect(() => {
    if (me) setProfile({ name: me.name, headline: me.headline ?? "", about: me.about ?? "", phone: me.phone ?? "", profileImageFile: null });
  }, [me?.id]);

  if (!hydrated || !me) return null;

  const myApps = s.applications.filter((a) => a.userId === me.id);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-6 py-10 w-full">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Welcome, {me.name.split(" ")[0]}</h1>
            <p className="text-muted-foreground mt-1">{me.headline ?? "Add a headline to your profile"}</p>
          </div>
          <Link to="/jobs" className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium">Browse jobs</Link>
        </div>

        <div className="mt-6 inline-flex rounded-lg border bg-card p-1">
          {(["apps", "profile"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm rounded-md ${tab === t ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
              {t === "apps" ? "Applications" : "Profile"}
            </button>
          ))}
        </div>

        {tab === "apps" ? (
          <div className="mt-6 space-y-3">
            {myApps.length === 0 ? (
              <div className="text-center py-20 border rounded-xl bg-card">
                <Briefcase className="size-10 mx-auto text-muted-foreground" />
                <p className="mt-3 text-muted-foreground">You haven't applied to any jobs yet.</p>
                <Link to="/jobs" className="mt-4 inline-block px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm">Find a role</Link>
              </div>
            ) : myApps.map((a) => {
              const j = s.jobs.find((x) => x.id === a.jobId);
              if (!j) return null;
              return (
                <div key={a.id} className="rounded-xl border bg-card p-5 shadow-soft flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <Link to="/jobs/$jobId" params={{ jobId: j.id! }} className="font-semibold hover:text-accent">{j.title}</Link>
                    <div className="text-sm text-muted-foreground">{j.department} · {j.branch}</div>
                    <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                      <FileText className="size-3.5" /> {a.resumeName} · Applied {new Date(a.appliedAt).toLocaleDateString()}
                    </div>
                    {a.interview && (
                      <div className="mt-3 text-sm bg-primary/10 border border-primary/20 rounded-md p-3">
                        <div className="font-medium flex items-center gap-1.5"><Calendar className="size-4" /> Interview scheduled</div>
                        <div className="text-muted-foreground mt-1">{a.interview.date} at {a.interview.time}</div>
                        {a.interview.message && <div className="mt-1">{a.interview.message}</div>}
                      </div>
                    )}
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColor(a.status)}`}>{a.status}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 max-w-xl rounded-xl border bg-card p-6 shadow-soft">
            <div className="flex items-center gap-4 mb-6">
              <div className="size-16 rounded-full bg-hero text-primary-foreground grid place-items-center overflow-hidden shrink-0">
                {me.profileImage ? (
                  <img src={me.profileImage} alt="Profile" className="w-full h-full object-cover" />
                ) : profile.profileImageFile ? (
                  <img src={URL.createObjectURL(profile.profileImageFile)} alt="Profile Preview" className="w-full h-full object-cover" />
                ) : (
                  <UserIcon className="size-6" />
                )}
              </div>
              <div className="flex-1">
                <label className="text-sm font-medium text-accent hover:underline cursor-pointer">
                  Change profile picture
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => setProfile({ ...profile, profileImageFile: e.target.files?.[0] || null })} />
                </label>
                <div className="text-xs text-muted-foreground mt-1">JPG, PNG up to 5MB</div>
              </div>
            </div>
            <div className="mb-6">
              <div className="font-semibold">{me.name}</div>
              <div className="text-sm text-muted-foreground">{me.email}</div>
            </div>
            {(["name", "headline", "phone"] as const).map((k) => (
              <div key={k} className="mb-4">
                <label className="block text-sm font-medium capitalize">{k}</label>
                <input value={(profile as any)[k]} onChange={(e) => setProfile({ ...profile, [k]: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-md border bg-background outline-none focus:ring-2 focus:ring-ring" />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium">About</label>
              <textarea rows={4} value={profile.about} onChange={(e) => setProfile({ ...profile, about: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-md border bg-background outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <button onClick={async () => {
              try {
                await ats.updateProfile(profile);
                alert("Profile saved successfully");
              } catch (e: any) {
                alert("Failed to save profile: " + e.message);
              }
            }} className="mt-5 px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium">
              Save profile
            </button>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
