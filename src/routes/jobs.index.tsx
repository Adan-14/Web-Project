import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { JobCard } from "@/components/JobCard";
import { useAts } from "@/lib/ats-store";
import { useState } from "react";
import { Search } from "lucide-react";

export const Route = createFileRoute("/jobs/")({
  head: () => ({
    meta: [
      { title: "Open jobs — HireFlow" },
      { name: "description", content: "Browse open positions across Islamabad, Lahore, Karachi and Remote." },
    ],
  }),
  component: JobsPage,
});

const departments = ["All", "Engineering", "Design", "Product", "QA", "DevOps", "Marketing"] as const;

function JobsPage() {
  const s = useAts();
  const { jobs } = s;
  const [q, setQ] = useState("");
  const [b, setB] = useState<string>("All");
  const [d, setD] = useState<(typeof departments)[number]>("All");

  const filtered = jobs.filter((j) =>
    (b === "All" || j.branch === b) &&
    (d === "All" || j.department === d) &&
    (q === "" || j.title.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto px-6 py-12 w-full">
        <h1 className="text-4xl font-display font-bold">Open positions</h1>
        <p className="text-muted-foreground mt-2">{jobs.length} roles across our branches.</p>

        <div className="mt-8 grid md:grid-cols-[1fr_auto_auto] gap-3 p-4 rounded-xl border bg-card shadow-soft">
          <div className="relative">
            <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by title…"
              className="w-full pl-9 pr-3 py-2.5 rounded-md border bg-background outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <select value={b} onChange={(e) => setB(e.target.value)} className="px-3 py-2.5 rounded-md border bg-background">
            <option value="All">All</option>
            {s.branches.map((x) => <option key={x.id} value={x.name}>{x.name}</option>)}
          </select>
          <select value={d} onChange={(e) => setD(e.target.value as any)} className="px-3 py-2.5 rounded-md border bg-background">
            {departments.map((x) => <option key={x}>{x}</option>)}
          </select>
        </div>

        <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((j) => <JobCard key={j.id} job={j} />)}
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-20 text-muted-foreground">No jobs match your filters.</div>
        )}
      </main>
      <Footer />
    </div>
  );
}
