import { Link } from "@tanstack/react-router";
import type { Job } from "@/lib/ats-types";
import { MapPin, Users, Clock } from "lucide-react";

export function JobCard({ job }: { job: Job }) {
  const days = Math.floor((Date.now() - new Date(job.postedAt).getTime()) / 86400000);
  return (
    <Link
      to="/jobs/$jobId"
      params={{ jobId: job.id! }}
      className="group block bg-card-gradient border rounded-xl p-5 shadow-soft hover:shadow-glow hover:-translate-y-0.5 transition-all"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <div className="text-xs font-medium text-accent uppercase tracking-wider">{job.department}</div>
          <h3 className="text-lg font-display font-semibold mt-1 group-hover:text-primary">{job.title}</h3>
        </div>
        <span className="text-xs px-2 py-1 rounded-full bg-secondary text-secondary-foreground whitespace-nowrap">
          {job.type}
        </span>
      </div>
      <p className="text-sm text-muted-foreground line-clamp-2">{job.description}</p>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" />{job.branch}</span>
        <span className="inline-flex items-center gap-1"><Users className="size-3.5" />{job.seats} seat{job.seats > 1 ? "s" : ""}</span>
        <span className="inline-flex items-center gap-1"><Clock className="size-3.5" />{days === 0 ? "Today" : `${days}d ago`}</span>
        <span className="ml-auto font-medium text-foreground">{job.salary}</span>
      </div>
    </Link>
  );
}
