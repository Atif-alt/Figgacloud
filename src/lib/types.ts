export const STATUSES = [
  'Wishlist',
  'Applied',
  'Assessment',
  'Interview',
  'Offer',
  'Rejected',
] as const;

export type JobStatus = (typeof STATUSES)[number];

export const JOB_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Remote',
] as const;

export type JobType = (typeof JOB_TYPES)[number];

export interface Job {
  id: string;
  user_id: string;
  company: string;
  title: string;
  description: string;
  location: string;
  job_type: string;
  application_date: string;
  status: JobStatus;
  posting_url: string;
  salary_range: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface JobInput {
  company: string;
  title: string;
  description: string;
  location: string;
  job_type: string;
  application_date: string;
  status: JobStatus;
  posting_url: string;
  salary_range: string;
  notes: string;
}

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export const STATUS_STYLES: Record<JobStatus, string> = {
  Wishlist: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  Applied: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  Assessment: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Interview: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  Offer: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Rejected: 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

export const STATUS_COLORS: Record<JobStatus, string> = {
  Wishlist: '#0ea5e9',
  Applied: '#2563eb',
  Assessment: '#f59e0b',
  Interview: '#8b5cf6',
  Offer: '#10b981',
  Rejected: '#f43f5e',
};
