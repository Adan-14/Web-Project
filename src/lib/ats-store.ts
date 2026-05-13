import { useEffect, useState, useSyncExternalStore } from "react";
import type { Application, Job, Status, User, Branch } from "./ats-types";
import { api } from "./api";

interface State {
  users: User[];
  jobs: Job[];
  applications: Application[];
  branches: Branch[];
  currentUserId: string | null;
  me: User | null;
  loaded: boolean;
}

let state: State = {
  users: [],
  jobs: [],
  applications: [],
  branches: [],
  currentUserId: null,
  me: null,
  loaded: false
};

const listeners = new Set<() => void>();

function parseRegisterError(e: unknown): string {
  const raw = e instanceof Error ? e.message : String(e);
  try {
    const parsed = JSON.parse(raw) as { msg?: string };
    if (parsed.msg) return parsed.msg;
  } catch {
    /* not JSON */
  }
  if (
    raw.includes("Failed to fetch") ||
    raw.includes("NetworkError") ||
    raw.includes("Network request failed")
  ) {
    return "Cannot reach the server. Start the backend and try again.";
  }
  return raw || "Registration failed.";
}

function setState(updater: (s: State) => State) {
  state = updater(state);
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useAts() {
  const snap = useSyncExternalStore(subscribe, () => state, () => state);
  return snap;
}

export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}

export const ats = {
  async init() {
    try {
      const jobsRaw = await api.get('/jobs');
      const jobs = jobsRaw.map((j: any) => ({ ...j, id: j._id }));
      const branchesRaw = await api.get('/branches');
      const branches = branchesRaw.map((b: any) => ({ ...b, id: b._id }));
      setState(s => ({ ...s, jobs, branches }));
      
      const token = localStorage.getItem('token');
      if (token) {
        const meRaw = await api.get('/auth/me');
        const me = { ...meRaw, id: meRaw._id };
        setState(s => ({ ...s, currentUserId: me.id, me }));
        
        if (me.role === 'admin') {
          const appsRaw = await api.get('/applications');
          const apps = appsRaw.map((a: any) => ({ ...a, id: a._id }));
          const usersRaw = await api.get('/auth/users');
          const users = usersRaw.map((u: any) => ({ ...u, id: u._id }));
          setState(s => ({ ...s, applications: apps, users }));
        } else {
          const appsRaw = await api.get('/applications/my-applications');
          const apps = appsRaw.map((a: any) => ({ ...a, id: a._id }));
          setState(s => ({ ...s, applications: apps }));
        }
      }
    } catch (err) {
      console.error(err);
      localStorage.removeItem('token');
    } finally {
      setState(s => ({ ...s, loaded: true }));
    }
  },
  
  async login(
    email: string,
    password: string
  ): Promise<{ ok: true; user: User } | { ok: false; message: string }> {
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.token);
      await this.init();
      const user = { ...res.user, id: (res.user as { _id?: string })._id || res.user.id } as User;
      return { ok: true, user };
    } catch (e: unknown) {
      console.error(e);
      const raw = e instanceof Error ? e.message : String(e);
      let message = raw || "Could not sign in. Check that the API is running.";
      try {
        const parsed = JSON.parse(raw) as { msg?: string };
        if (parsed.msg) message = parsed.msg;
      } catch {
        if (
          raw.includes("Failed to fetch") ||
          raw.includes("NetworkError") ||
          raw.includes("Network request failed")
        ) {
          message = "Cannot reach the server. Start the backend (e.g. npm run dev in /backend) and try again.";
        }
      }
      return { ok: false, message };
    }
  },
  
  logout() {
    localStorage.removeItem('token');
    setState(s => ({ ...s, currentUserId: null, me: null, applications: [], users: [] }));
  },
  
  /** Step 1: sends a 6-digit code to the email (requires Gmail configured on the API). */
  async requestRegistrationOtp(input: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }): Promise<{ ok: true } | { ok: false; message: string }> {
    try {
      await api.post("/auth/register/request-otp", input);
      return { ok: true };
    } catch (e: unknown) {
      console.error(e);
      return { ok: false, message: parseRegisterError(e) };
    }
  },

  /** Step 2: verify code and create the account (returns JWT like login). */
  async completeRegistration(
    email: string,
    otp: string
  ): Promise<{ ok: true; user: User } | { ok: false; message: string }> {
    try {
      const res = await api.post("/auth/register/complete", { email, otp });
      localStorage.setItem("token", res.token);
      await this.init();
      const user = { ...res.user, id: (res.user as { _id?: string })._id || res.user.id } as User;
      return { ok: true, user };
    } catch (e: unknown) {
      console.error(e);
      return { ok: false, message: parseRegisterError(e) };
    }
  },
  
  async updateProfile(patch: Partial<User> & { profileImageFile?: File | null }) {
    try {
      const formData = new FormData();
      if (patch.name) formData.append('name', patch.name);
      if (patch.phone !== undefined) formData.append('phone', patch.phone);
      if (patch.profileImageFile) formData.append('profileImage', patch.profileImageFile);
      
      const updatedUser = await api.postFormData('/auth/profile', formData, 'PUT');
      setState(s => ({ ...s, me: { ...updatedUser, id: updatedUser._id } }));
    } catch (e) {
      console.error(e);
      throw e;
    }
  },
  
  async apply(jobId: string, coverLetterFile: File | null, resumeFile: File) {
    try {
      const formData = new FormData();
      formData.append('jobId', jobId);
      if (coverLetterFile) formData.append('coverLetter', coverLetterFile);
      formData.append('resume', resumeFile);
      
      const newApp = await api.postFormData('/applications/apply', formData);
      setState(s => ({ ...s, applications: [{...newApp, id: newApp._id}, ...s.applications] }));
    } catch (e) {
      console.error(e);
      throw e;
    }
  },
  
  async setStatus(appId: string, status: Status) {
    try {
      const updated = await api.put(`/applications/${appId}/status`, { status });
      setState(s => ({
        ...s,
        applications: s.applications.map((a: any) => (a.id === appId ? {...updated, id: updated._id} : a)),
      }));
    } catch (e) {
      console.error(e);
    }
  },
  
  async scheduleInterview(appId: string, date: string, time: string, message: string) {
    try {
      const updated = await api.put(`/applications/${appId}/interview`, { date, time, message });
      setState(s => ({
        ...s,
        applications: s.applications.map((a: any) => (a.id === appId ? {...updated, id: updated._id} : a)),
      }));
    } catch (e) {
      console.error(e);
    }
  },
  
  async saveJob(job: Job) {
    try {
      if (job.id && job.id.startsWith('j-')) {
        const created = await api.post('/jobs', job);
        setState(s => ({ ...s, jobs: [{...created, id: created._id}, ...s.jobs.filter(x => x.id !== job.id)] }));
      } else if (job.id) {
        const updated = await api.put(`/jobs/${job.id}`, job);
        setState(s => ({
          ...s,
          jobs: s.jobs.map((j: any) => (j.id === job.id ? {...updated, id: updated._id} : j)),
        }));
      } else {
        const created = await api.post('/jobs', job);
        setState(s => ({ ...s, jobs: [{...created, id: created._id}, ...s.jobs] }));
      }
    } catch (e) {
      console.error(e);
    }
  },
  
  async deleteJob(id: string) {
    try {
      await api.delete(`/jobs/${id}`);
      setState(s => ({ ...s, jobs: s.jobs.filter((j: any) => (j.id || j._id) !== id) }));
    } catch (e) {
      console.error(e);
    }
  },

  async saveBranch(name: string) {
    try {
      const created = await api.post('/branches', { name });
      setState(s => ({ ...s, branches: [...s.branches, { ...created, id: created._id }] }));
    } catch (e) {
      console.error(e);
      throw e;
    }
  },

  async deleteBranch(id: string) {
    try {
      await api.delete(`/branches/${id}`);
      setState(s => ({ ...s, branches: s.branches.filter((b: any) => (b.id || b._id) !== id) }));
    } catch (e) {
      console.error(e);
      throw e;
    }
  },
};

export function statusColor(s: Status): string {
  switch (s) {
    case "Submitted": return "bg-secondary text-secondary-foreground";
    case "Under Review": return "bg-warning/20 text-warning-foreground border border-warning/40";
    case "Shortlisted": return "bg-accent/20 text-accent-foreground border border-accent/40";
    case "Interview Scheduled": return "bg-primary/15 text-primary border border-primary/30";
    case "Rejected": return "bg-destructive/15 text-destructive border border-destructive/30";
    case "Selected": return "bg-success/20 text-success-foreground border border-success/40";
    default: return "bg-secondary text-secondary-foreground";
  }
}
