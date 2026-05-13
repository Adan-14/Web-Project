import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ats, useAts, useHydrated } from "@/lib/ats-store";
import { useState } from "react";
import { ArrowLeft, Briefcase, Building2, Calendar, CheckCircle2, MapPin, Upload, Users } from "lucide-react";

export const Route = createFileRoute("/jobs_/$jobId")({
  component: JobDetail,
});

function JobDetail() {
  const { jobId } = Route.useParams();
  const s = useAts();
  const hydrated = useHydrated();
  const nav = useNavigate();
  const job = s.jobs.find((j) => j.id === jobId);
  const me = s.me;
  const alreadyApplied = !!s.applications.find((a) => a.jobId === jobId && a.userId === s.currentUserId);

  const [open, setOpen] = useState(false);
  const [cover, setCover] = useState<File | null>(null);
  const [resume, setResume] = useState<File | null>(null);
  const [success, setSuccess] = useState(false);

  if (!job) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-3xl mx-auto px-6 py-20 text-center">
          <h1 className="text-2xl font-bold">Job not found</h1>
          <Link to="/jobs" className="text-accent mt-4 inline-block">← Back to jobs</Link>
        </main>
        <Footer />
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resume) return;
    try {
      await ats.apply(job.id || (job as any)._id, cover, resume);
      setSuccess(true);
      setOpen(false);
    } catch (e: any) {
      alert("Failed to apply: " + e.message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-5xl mx-auto px-6 py-10 w-full">
        <Link to="/jobs" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-accent">
          <ArrowLeft className="size-4" /> All jobs
        </Link>

        <div className="mt-6 rounded-2xl bg-hero text-primary-foreground p-8 shadow-glow">
          <div className="text-xs uppercase tracking-wider text-white/80">{job.department}</div>
          <h1 className="text-3xl md:text-4xl font-display font-bold mt-1">{job.title}</h1>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/90">
            <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" />{job.branch}</span>
            <span className="inline-flex items-center gap-1.5"><Briefcase className="size-4" />{job.type}</span>
            <span className="inline-flex items-center gap-1.5"><Users className="size-4" />{job.seats} seats</span>
            <span className="inline-flex items-center gap-1.5"><Building2 className="size-4" />{job.salary}</span>
          </div>
        </div>

        <div className="mt-8 grid md:grid-cols-[1fr_320px] gap-8">
          <article className="prose prose-sm max-w-none">
            <h2 className="text-xl font-display font-semibold">About the role</h2>
            <p className="text-muted-foreground">{job.description}</p>
            <h3 className="text-lg font-display font-semibold mt-6">Requirements</h3>
            <ul className="mt-2 space-y-2">
              {job.requirements.map((r) => (
                <li key={r} className="flex gap-2 text-sm"><CheckCircle2 className="size-4 text-success shrink-0 mt-0.5" />{r}</li>
              ))}
            </ul>
          </article>

          <aside className="rounded-xl border p-5 bg-card shadow-soft h-fit sticky top-20">
            {success || alreadyApplied ? (
              <div className="text-center py-4">
                <CheckCircle2 className="size-10 text-success mx-auto" />
                <h3 className="font-semibold mt-3">Application submitted</h3>
                <p className="text-sm text-muted-foreground mt-1">Track its progress in your dashboard.</p>
                <Link to="/candidate" className="mt-4 inline-block px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm">View applications</Link>
              </div>
            ) : (
              <>
                <h3 className="font-semibold">Apply for this role</h3>
                <p className="text-sm text-muted-foreground mt-1">Submit your application in under a minute.</p>
                {!hydrated ? null : !me ? (
                  <button onClick={() => nav({ to: "/login" })} className="mt-4 w-full px-4 py-2.5 rounded-md bg-primary text-primary-foreground font-medium">
                    Sign in to apply
                  </button>
                ) : me.role !== "candidate" ? (
                  <p className="mt-4 text-sm text-warning-foreground bg-warning/20 p-3 rounded-md">Only candidate accounts can apply.</p>
                ) : (
                  <button onClick={() => setOpen(true)} className="mt-4 w-full px-4 py-2.5 rounded-md bg-primary text-primary-foreground font-medium hover:opacity-90">
                    Apply now
                  </button>
                )}
                <div className="mt-5 pt-5 border-t text-xs text-muted-foreground space-y-2">
                  <div className="flex items-center gap-2"><Calendar className="size-3.5" /> Posted {new Date(job.postedAt).toLocaleDateString()}</div>
                </div>
              </>
            )}
          </aside>
        </div>
      </main>

      {open && (
        <div className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm grid place-items-center p-4" onClick={() => setOpen(false)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={submit} className="bg-card rounded-2xl shadow-2xl w-full max-w-lg p-6">
            <h3 className="text-xl font-display font-bold">Apply: {job.title}</h3>
            <p className="text-sm text-muted-foreground">Files would upload to Cloudinary in production.</p>

            <label className="block mt-5 text-sm font-medium">Resume (PDF)</label>
            <label className="mt-2 flex items-center gap-3 px-4 py-3 rounded-md border-2 border-dashed cursor-pointer hover:bg-muted">
              <Upload className="size-4 text-muted-foreground" />
              <span className="text-sm">{resume ? resume.name : "Choose PDF file…"}</span>
              <input required type="file" accept=".pdf" className="hidden" onChange={(e) => setResume(e.target.files?.[0] ?? null)} />
            </label>

            <label className="block mt-4 text-sm font-medium">Cover letter (PDF/DOCX)</label>
            <label className="mt-2 flex items-center gap-3 px-4 py-3 rounded-md border-2 border-dashed cursor-pointer hover:bg-muted">
              <Upload className="size-4 text-muted-foreground" />
              <span className="text-sm">{cover ? cover.name : "Choose PDF/DOCX file…"}</span>
              <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => setCover(e.target.files?.[0] ?? null)} />
            </label>

            <div className="mt-6 flex gap-3 justify-end">
              <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-md hover:bg-muted">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-md bg-primary text-primary-foreground font-medium">Submit application</button>
            </div>
          </form>
        </div>
      )}

      <Footer />
    </div>
  );
}
