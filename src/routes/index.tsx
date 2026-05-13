import { createFileRoute, Link } from "@tanstack/react-router";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { JobCard } from "@/components/JobCard";
import { useAts } from "@/lib/ats-store";
import heroImg from "@/assets/hero.jpg";
import { ArrowRight, Building2, Users, BarChart3, Mail, Search, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HireFlow — Multi-Branch Recruitment & ATS" },
      { name: "description", content: "Modern applicant tracking system for software houses with multiple branches. Post jobs, track applicants, schedule interviews." },
      { property: "og:title", content: "HireFlow — Recruitment & ATS" },
      { property: "og:description", content: "Hire faster across Islamabad, Lahore, Karachi & remote teams." },
    ],
  }),
  component: Home,
});

function Home() {
  const { jobs } = useAts();
  const featured = jobs.slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-hero opacity-95" />
        <div className="absolute inset-0 [background-image:radial-gradient(circle_at_20%_20%,oklch(1_0_0/0.15),transparent_40%),radial-gradient(circle_at_80%_60%,oklch(1_0_0/0.1),transparent_40%)]" />
        <div className="relative max-w-7xl mx-auto px-6 py-20 md:py-28 grid md:grid-cols-2 gap-12 items-center text-primary-foreground">
          <div>
            <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-white/15 backdrop-blur">
              ✦ Recruitment, simplified
            </span>
            <h1 className="mt-5 text-4xl md:text-6xl font-display font-bold text-balance leading-[1.05]">
              Hire across every branch with one ATS.
            </h1>
            <p className="mt-5 text-lg text-white/85 max-w-xl">
              HireFlow connects candidates with opportunities at Islamabad, Lahore, Karachi & Remote offices —
              and gives HR a single place to track every applicant from apply to offer.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/jobs" className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white text-primary font-semibold hover:scale-[1.02] transition-transform shadow-glow">
                Browse open roles <ArrowRight className="size-4" />
              </Link>
              <Link to="/register" className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/40 hover:bg-white/10 font-semibold">
                Create candidate profile
              </Link>
            </div>
            <div className="mt-10 flex gap-8 text-sm">
              <div><div className="text-2xl font-bold">{jobs.length}+</div><div className="text-white/70">Open positions</div></div>
              <div><div className="text-2xl font-bold">4</div><div className="text-white/70">Branches</div></div>
              <div><div className="text-2xl font-bold">24h</div><div className="text-white/70">Avg. response</div></div>
            </div>
          </div>
          <div className="relative">
            <img src={heroImg} alt="Recruiting illustration" width={1536} height={1024} className="rounded-2xl shadow-2xl ring-1 ring-white/20" />
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-display font-bold">Everything you need to hire well.</h2>
          <p className="mt-3 text-muted-foreground">From the public career portal to the HR back-office — purpose-built for multi-branch teams.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5 mt-12">
          {[
            { icon: Search, t: "Public career portal", d: "Candidates browse, filter & apply with a polished public site." },
            { icon: Users, t: "Candidate dashboard", d: "Applicants track every application status in real time." },
            { icon: Building2, t: "Multi-branch jobs", d: "Post and assign roles to Islamabad, Lahore, Karachi or Remote." },
            { icon: BarChart3, t: "Pipeline visibility", d: "HR sees applicants by status — shortlist, interview, select." },
            { icon: Mail, t: "Email comms", d: "Send shortlist, interview & rejection emails (Gmail SMTP)." },
            { icon: ShieldCheck, t: "Secure auth", d: "JWT-based role auth keeps HR and candidates separate." },
          ].map((f) => (
            <div key={f.t} className="p-6 rounded-xl border bg-card shadow-soft">
              <div className="size-10 rounded-lg bg-accent/15 text-accent grid place-items-center mb-4">
                <f.icon className="size-5" />
              </div>
              <div className="font-semibold">{f.t}</div>
              <p className="text-sm text-muted-foreground mt-1">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED JOBS */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-display font-bold">Featured roles</h2>
            <p className="text-muted-foreground mt-1">Hand-picked openings across our offices.</p>
          </div>
          <Link to="/jobs" className="text-sm font-medium text-accent inline-flex items-center gap-1 hover:gap-2 transition-all">
            View all <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {featured.map((j) => <JobCard key={j.id} job={j} />)}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-6 pb-10">
        <div className="rounded-2xl bg-hero p-10 md:p-14 text-primary-foreground text-center shadow-glow">
          <h3 className="text-3xl md:text-4xl font-display font-bold">Ready to find your next role?</h3>
          <p className="mt-3 text-white/80 max-w-xl mx-auto">Create your profile, upload your resume, and apply in under a minute.</p>
          <Link to="/register" className="inline-flex mt-6 items-center gap-2 px-6 py-3 rounded-lg bg-white text-primary font-semibold">
            Get started <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
