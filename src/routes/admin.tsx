import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ats, statusColor, useAts, useHydrated } from "@/lib/ats-store";
import { useEffect, useState } from "react";
import type { Application, Job, Status } from "@/lib/ats-types";
import { Briefcase, Building2, Calendar, FileText, Mail, Pencil, Plus, Trash2, Users } from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — HireFlow ATS" }] }),
  component: AdminDashboard,
});


const departments = ["Engineering", "Design", "Product", "QA", "DevOps", "Marketing"] as const;

const emptyJob = (firstBranch: string): Job => ({
  id: "j-" + Math.random().toString(36).slice(2, 9),
  title: "",
  branch: firstBranch,
  department: "Engineering",
  type: "Full-time",
  seats: 1,
  postedAt: new Date().toISOString(),
  description: "",
  requirements: [],
  salary: "",
});

function AdminDashboard() {
  const s = useAts();
  const hydrated = useHydrated();
  const nav = useNavigate();
  const me = s.me;

  useEffect(() => {
    if (hydrated && (!me || me.role !== "admin")) nav({ to: "/login" });
  }, [hydrated, me, nav]);

  const [tab, setTab] = useState<"overview" | "jobs" | "applicants" | "interviews" | "branches">("overview");
  const [editJob, setEditJob] = useState<Job | null>(null);
  const [interviewApp, setInterviewApp] = useState<Application | null>(null);
  const [emailModal, setEmailModal] = useState<{ app: Application; type: string } | null>(null);

  if (!hydrated || !me) return null;

  const stats = {
    jobs: s.jobs.length,
    applicants: s.applications.length,
    shortlisted: s.applications.filter((a) => a.status === "Shortlisted").length,
    selected: s.applications.filter((a) => a.status === "Selected").length,
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto px-6 py-10 w-full">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">HR Dashboard</h1>
            <p className="text-muted-foreground mt-1">Manage jobs, applicants, and interviews.</p>
          </div>
        </div>

        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { l: "Open jobs", v: stats.jobs, icon: Briefcase, c: "text-primary" },
            { l: "Total applicants", v: stats.applicants, icon: Users, c: "text-accent" },
            { l: "Shortlisted", v: stats.shortlisted, icon: FileText, c: "text-warning-foreground" },
            { l: "Selected", v: stats.selected, icon: Building2, c: "text-success" },
          ].map((s) => (
            <div key={s.l} className="rounded-xl border bg-card-gradient p-5 shadow-soft">
              <div className={`size-9 rounded-lg bg-secondary grid place-items-center ${s.c}`}><s.icon className="size-4" /></div>
              <div className="mt-3 text-2xl font-bold">{s.v}</div>
              <div className="text-xs text-muted-foreground">{s.l}</div>
            </div>
          ))}
        </div>

        <div className="mt-8 inline-flex rounded-lg border bg-card p-1 flex-wrap">
          {(["overview", "jobs", "applicants", "interviews", "branches"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm rounded-md capitalize ${tab === t ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
              {t}
            </button>
          ))}
        </div>

        {tab === "overview" && <Overview />}
        {tab === "jobs" && (
          <JobsTab onEdit={(j) => setEditJob(j)} onNew={() => setEditJob(emptyJob(s.branches[0]?.name || ""))} />
        )}
        {tab === "applicants" && (
          <ApplicantsTab
            onInterview={setInterviewApp}
            onEmail={(app, type) => setEmailModal({ app, type })}
          />
        )}
        {tab === "interviews" && <InterviewsTab />}
        {tab === "branches" && <BranchesTab />}

        {editJob && <JobEditor job={editJob} onClose={() => setEditJob(null)} />}
        {interviewApp && <InterviewModal app={interviewApp} onClose={() => setInterviewApp(null)} />}
        {emailModal && <EmailModal {...emailModal} onClose={() => setEmailModal(null)} />}
      </main>
      <Footer />
    </div>
  );
}

function Overview() {
  const s = useAts();
  const recent = s.applications.slice(0, 5);
  const byBranch = s.branches.map((b) => ({ b: b.name, n: s.jobs.filter((j) => j.branch === b.name).length }));
  const max = Math.max(1, ...byBranch.map((x) => x.n));
  return (
    <div className="mt-6 grid lg:grid-cols-2 gap-5">
      <div className="rounded-xl border bg-card p-5 shadow-soft">
        <h3 className="font-semibold mb-4">Jobs by branch</h3>
        <div className="space-y-3">
          {byBranch.map((x) => (
            <div key={x.b}>
              <div className="flex justify-between text-sm mb-1"><span>{x.b}</span><span className="text-muted-foreground">{x.n}</span></div>
              <div className="h-2 rounded-full bg-secondary overflow-hidden">
                <div className="h-full bg-hero" style={{ width: `${(x.n / max) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-xl border bg-card p-5 shadow-soft">
        <h3 className="font-semibold mb-4">Recent applications</h3>
        {recent.length === 0 ? (
          <p className="text-sm text-muted-foreground">No applications yet.</p>
        ) : (
          <ul className="space-y-3">
            {recent.map((a) => {
              const j = s.jobs.find((x) => x.id === a.jobId);
              const u = s.users.find((x) => x.id === a.userId);
              return (
                <li key={a.id} className="flex justify-between items-center">
                  <div>
                    <div className="font-medium text-sm">{u?.name}</div>
                    <div className="text-xs text-muted-foreground">{j?.title}</div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${statusColor(a.status)}`}>{a.status}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function JobsTab({ onEdit, onNew }: { onEdit: (j: Job) => void; onNew: () => void }) {
  const { jobs } = useAts();
  return (
    <div className="mt-6">
      <div className="flex justify-end mb-3">
        <button onClick={onNew} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium">
          <Plus className="size-4" /> New job
        </button>
      </div>
      <div className="rounded-xl border bg-card overflow-hidden shadow-soft">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-secondary-foreground text-left">
            <tr>
              <th className="p-3">Title</th><th className="p-3">Branch</th><th className="p-3">Dept</th>
              <th className="p-3">Seats</th><th className="p-3">Salary</th><th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((j) => (
              <tr key={j.id} className="border-t hover:bg-muted/50">
                <td className="p-3 font-medium">{j.title}</td>
                <td className="p-3">{j.branch}</td>
                <td className="p-3">{j.department}</td>
                <td className="p-3">{j.seats}</td>
                <td className="p-3">{j.salary}</td>
                <td className="p-3 text-right">
                  <button onClick={() => onEdit(j)} className="p-1.5 rounded hover:bg-muted"><Pencil className="size-4" /></button>
                  <button onClick={() => confirm("Delete job?") && ats.deleteJob(j.id!)} className="p-1.5 rounded hover:bg-destructive/10 text-destructive"><Trash2 className="size-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ApplicantsTab({ onInterview, onEmail }: { onInterview: (a: Application) => void; onEmail: (a: Application, t: string) => void }) {
  const s = useAts();
  const statuses: Status[] = ["Submitted", "Under Review", "Shortlisted", "Interview Scheduled", "Rejected", "Selected"];
  return (
    <div className="mt-6 rounded-xl border bg-card overflow-hidden shadow-soft">
      <table className="w-full text-sm">
        <thead className="bg-secondary text-secondary-foreground text-left">
          <tr>
            <th className="p-3">Candidate</th><th className="p-3">Job</th><th className="p-3">Resume</th>
            <th className="p-3">Status</th><th className="p-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {s.applications.length === 0 && (
            <tr><td colSpan={5} className="p-10 text-center text-muted-foreground">No applications yet.</td></tr>
          )}
          {s.applications.map((a) => {
            const u = s.users.find((x) => x.id === a.userId);
            const j = s.jobs.find((x) => x.id === a.jobId);
            return (
              <tr key={a.id} className="border-t align-top">
                <td className="p-3">
                  <div className="font-medium">{u?.name}</div>
                  <div className="text-xs text-muted-foreground">{u?.email}</div>
                </td>
                <td className="p-3">{j?.title}<div className="text-xs text-muted-foreground">{j?.branch}</div></td>
                <td className="p-3 text-xs"><FileText className="size-3.5 inline mr-1" />{a.resumeName}</td>
                <td className="p-3">
                  <select value={a.status} onChange={(e) => ats.setStatus(a.id!, e.target.value as Status)}
                    className={`px-2 py-1 rounded-md text-xs border bg-background`}>
                    {statuses.map((st) => <option key={st}>{st}</option>)}
                  </select>
                </td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-1">
                    <button onClick={() => onInterview(a)} className="text-xs px-2 py-1 rounded border hover:bg-muted inline-flex items-center gap-1"><Calendar className="size-3" /> Interview</button>
                    <button onClick={() => onEmail(a, "shortlist")} className="text-xs px-2 py-1 rounded border hover:bg-muted inline-flex items-center gap-1"><Mail className="size-3" /> Email</button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function InterviewsTab() {
  const s = useAts();
  const ints = s.applications.filter((a) => a.interview);
  return (
    <div className="mt-6 grid md:grid-cols-2 gap-4">
      {ints.length === 0 && <div className="text-muted-foreground p-10 text-center border rounded-xl col-span-full">No interviews scheduled.</div>}
      {ints.map((a) => {
        const u = s.users.find((x) => x.id === a.userId);
        const j = s.jobs.find((x) => x.id === a.jobId);
        return (
          <div key={a.id} className="rounded-xl border bg-card p-5 shadow-soft">
            <div className="flex justify-between">
              <div>
                <div className="font-semibold">{u?.name}</div>
                <div className="text-sm text-muted-foreground">{j?.title} · {j?.branch}</div>
              </div>
              <Calendar className="size-5 text-accent" />
            </div>
            <div className="mt-3 text-sm">
              <div className="font-medium">{a.interview!.date} at {a.interview!.time}</div>
              {a.interview!.message && <div className="text-muted-foreground mt-1">{a.interview!.message}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm grid place-items-center p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="bg-card rounded-2xl shadow-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-auto">{children}</div>
    </div>
  );
}

function JobEditor({ job, onClose }: { job: Job; onClose: () => void }) {
  const s = useAts();
  const [j, setJ] = useState<Job>(job);
  const [reqText, setReqText] = useState(job.requirements.join("\n"));
  const save = () => {
    ats.saveJob({ ...j, requirements: reqText.split("\n").map((s) => s.trim()).filter(Boolean) });
    onClose();
  };
  return (
    <Modal onClose={onClose}>
      <h3 className="text-xl font-display font-bold">{job.title ? "Edit job" : "New job"}</h3>
      <div className="grid grid-cols-2 gap-3 mt-4">
        <Field label="Title" full><input value={j.title} onChange={(e) => setJ({ ...j, title: e.target.value })} className="input" /></Field>
        <Field label="Branch"><select value={j.branch} onChange={(e) => setJ({ ...j, branch: e.target.value as any })} className="input">{s.branches.map((b) => <option key={b.id}>{b.name}</option>)}</select></Field>
        <Field label="Department"><select value={j.department} onChange={(e) => setJ({ ...j, department: e.target.value as any })} className="input">{departments.map((b) => <option key={b}>{b}</option>)}</select></Field>
        <Field label="Type"><select value={j.type} onChange={(e) => setJ({ ...j, type: e.target.value as any })} className="input">{["Full-time","Part-time","Contract","Internship"].map((b) => <option key={b}>{b}</option>)}</select></Field>
        <Field label="Seats"><input type="number" min={1} value={j.seats} onChange={(e) => setJ({ ...j, seats: +e.target.value })} className="input" /></Field>
        <Field label="Salary" full><input value={j.salary} onChange={(e) => setJ({ ...j, salary: e.target.value })} className="input" /></Field>
        <Field label="Description" full><textarea rows={3} value={j.description} onChange={(e) => setJ({ ...j, description: e.target.value })} className="input" /></Field>
        <Field label="Requirements (one per line)" full><textarea rows={4} value={reqText} onChange={(e) => setReqText(e.target.value)} className="input" /></Field>
      </div>
      <div className="mt-5 flex gap-2 justify-end">
        <button onClick={onClose} className="px-4 py-2 rounded-md hover:bg-muted">Cancel</button>
        <button onClick={save} className="px-5 py-2 rounded-md bg-primary text-primary-foreground font-medium">Save</button>
      </div>
      <style>{`.input{width:100%;padding:.5rem .75rem;border:1px solid var(--color-border);border-radius:.5rem;background:var(--color-background);outline:none}.input:focus{box-shadow:0 0 0 2px var(--color-ring)}`}</style>
    </Modal>
  );
}

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return <label className={`text-sm ${full ? "col-span-2" : ""}`}><div className="font-medium mb-1">{label}</div>{children}</label>;
}

function InterviewModal({ app, onClose }: { app: Application; onClose: () => void }) {
  const [date, setDate] = useState(app.interview?.date ?? "");
  const [time, setTime] = useState(app.interview?.time ?? "10:00");
  const [msg, setMsg] = useState(app.interview?.message ?? "");
  return (
    <Modal onClose={onClose}>
      <h3 className="text-xl font-display font-bold">Schedule interview</h3>
      <div className="grid grid-cols-2 gap-3 mt-4">
        <label className="text-sm"><div className="font-medium mb-1">Date</div><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input" /></label>
        <label className="text-sm"><div className="font-medium mb-1">Time</div><input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="input" /></label>
        <label className="text-sm col-span-2"><div className="font-medium mb-1">Message</div><textarea rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} className="input" placeholder="Add interview details, location/link…" /></label>
      </div>
      <div className="mt-5 flex gap-2 justify-end">
        <button onClick={onClose} className="px-4 py-2 rounded-md hover:bg-muted">Cancel</button>
        <button onClick={() => { ats.scheduleInterview(app.id!, date, time, msg); onClose(); }} className="px-5 py-2 rounded-md bg-primary text-primary-foreground font-medium">Send invite</button>
      </div>
      <style>{`.input{width:100%;padding:.5rem .75rem;border:1px solid var(--color-border);border-radius:.5rem;background:var(--color-background);outline:none}`}</style>
    </Modal>
  );
}

function EmailModal({ app, onClose }: { app: Application; type: string; onClose: () => void }) {
  const s = useAts();
  const u = s.users.find((x) => x.id === app.userId);
  const j = s.jobs.find((x) => x.id === app.jobId);
  const [subject, setSubject] = useState(`Update on your application — ${j?.title}`);
  const [body, setBody] = useState(`Hi ${u?.name?.split(" ")[0]},\n\nThanks for applying to ${j?.title}. We'd like to share an update with you.\n\nBest,\nHireFlow HR`);
  return (
    <Modal onClose={onClose}>
      <h3 className="text-xl font-display font-bold">Email candidate</h3>
      <p className="text-sm text-muted-foreground">To: {u?.email}</p>
      <label className="text-sm block mt-4"><div className="font-medium mb-1">Subject</div><input value={subject} onChange={(e) => setSubject(e.target.value)} className="input" /></label>
      <label className="text-sm block mt-3"><div className="font-medium mb-1">Message</div><textarea rows={8} value={body} onChange={(e) => setBody(e.target.value)} className="input" /></label>
      <div className="mt-5 flex gap-2 justify-end">
        <button onClick={onClose} className="px-4 py-2 rounded-md hover:bg-muted">Cancel</button>
        <button onClick={() => { alert("Email sent (demo). In production this hits Gmail SMTP."); onClose(); }} className="px-5 py-2 rounded-md bg-primary text-primary-foreground font-medium">Send</button>
      </div>
      <style>{`.input{width:100%;padding:.5rem .75rem;border:1px solid var(--color-border);border-radius:.5rem;background:var(--color-background);outline:none}`}</style>
    </Modal>
  );
}

function BranchesTab() {
  const s = useAts();
  const [name, setName] = useState("");
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await ats.saveBranch(name);
      setName("");
    } catch (e: any) {
      alert("Failed to add branch: " + e.message);
    }
  };
  return (
    <div className="mt-6 grid md:grid-cols-2 gap-6 align-top">
      <div className="rounded-xl border bg-card p-5 shadow-soft h-fit">
        <h3 className="font-semibold mb-4">Add new branch</h3>
        <form onSubmit={add} className="flex gap-2">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Islamabad" className="flex-1 px-3 py-2 border rounded-md outline-none focus:ring-2 focus:ring-ring" required />
          <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md font-medium whitespace-nowrap">Add Branch</button>
        </form>
      </div>
      <div className="rounded-xl border bg-card overflow-hidden shadow-soft">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-secondary-foreground text-left">
            <tr><th className="p-3">Branch Name</th><th className="p-3">Actions</th></tr>
          </thead>
          <tbody>
            {s.branches.length === 0 && <tr><td colSpan={2} className="p-5 text-center text-muted-foreground">No branches found.</td></tr>}
            {s.branches.map(b => (
              <tr key={b.id} className="border-t hover:bg-muted/50">
                <td className="p-3 font-medium">{b.name}</td>
                <td className="p-3 text-right">
                  <button onClick={() => confirm("Delete branch?") && ats.deleteBranch(b.id!)} className="p-1.5 rounded hover:bg-destructive/10 text-destructive"><Trash2 className="size-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

