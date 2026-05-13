export interface Branch {
  id?: string;
  _id?: string;
  name: string;
}
export type Department = "Engineering" | "Design" | "Product" | "QA" | "DevOps" | "Marketing";
export type Role = "candidate" | "admin";

export type Status =
  | "Submitted"
  | "Under Review"
  | "Shortlisted"
  | "Interview Scheduled"
  | "Rejected"
  | "Selected";

export interface Job {
  id?: string;
  _id?: string;
  title: string;
  branch: string;
  department: Department;
  type: "Full-time" | "Part-time" | "Contract" | "Internship";
  seats: number;
  postedAt: string;
  description: string;
  requirements: string[];
  salary: string;
}

export interface User {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  phone?: string;
  headline?: string;
  about?: string;
  resumeUrl?: string;
  resumeName?: string;
  profileImage?: string;
}

export interface Application {
  id?: string;
  _id?: string;
  jobId: any;
  userId: any;
  coverLetter?: string;
  coverLetterUrl?: string;
  coverLetterName?: string;
  resumeName: string;
  status: Status;
  appliedAt: string;
  interview?: { date: string; time: string; message: string };
}
