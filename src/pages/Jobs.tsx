import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  X,
  MapPin,
  CalendarDays,
  Banknote,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import {
  JOB_TYPES,
  STATUSES,
  STATUS_STYLES,
  type Job,
  type JobInput,
  type JobStatus,
} from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { useToastCtx } from '@/context/ToastContext';
import { Button, EmptyState, FormField, SelectInput, Spinner, TextArea, TextInput } from '@/components/ui';

type SortKey = 'date-desc' | 'date-asc' | 'company-asc';

const EMPTY_FORM: JobInput = {
  company: '',
  title: '',
  description: '',
  location: '',
  job_type: 'Full-time',
  application_date: new Date().toISOString().slice(0, 10),
  status: 'Wishlist',
  posting_url: '',
  salary_range: '',
  notes: '',
};

function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

interface JobFormProps {
  initial: JobInput;
  title: string;
  submitLabel: string;
  submitLoadingLabel: string;
  onSubmit: (input: JobInput) => Promise<string | null>;
  onClose: () => void;
}

function JobForm({ initial, title, submitLabel, submitLoadingLabel, onSubmit, onClose }: JobFormProps) {
  const [form, setForm] = useState<JobInput>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof JobInput, string>>>({});
  const [saving, setSaving] = useState(false);

  function set<K extends keyof JobInput>(key: K, value: JobInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function validate(): boolean {
    const next: Partial<Record<keyof JobInput, string>> = {};
    if (!form.company.trim()) next.company = 'Company name is required.';
    if (!form.title.trim()) next.title = 'Job title is required.';
    if (!form.application_date) next.application_date = 'Application date is required.';
    if (form.posting_url.trim() && !/^https?:\/\/.+/i.test(form.posting_url.trim()))
      next.posting_url = 'URL must start with http:// or https://';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    const err = await onSubmit({
      ...form,
      company: form.company.trim(),
      title: form.title.trim(),
      posting_url: form.posting_url.trim(),
    });
    setSaving(false);
    if (err) {
      setErrors({ ...errors, company: err });
    } else {
      onClose();
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} />
      <div className="relative ml-auto flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto px-6 py-6" noValidate>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <FormField label="Company" required error={errors.company}>
              <TextInput
                value={form.company}
                onChange={(e) => set('company', e.target.value)}
                placeholder="Acme Corp"
                error={errors.company}
              />
            </FormField>
            <FormField label="Job title" required error={errors.title}>
              <TextInput
                value={form.title}
                onChange={(e) => set('title', e.target.value)}
                placeholder="Frontend Developer"
                error={errors.title}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <FormField label="Location">
              <TextInput
                value={form.location}
                onChange={(e) => set('location', e.target.value)}
                placeholder="Berlin, Germany"
              />
            </FormField>
            <FormField label="Job type">
              <SelectInput
                value={form.job_type}
                onChange={(e) => set('job_type', e.target.value)}
              >
                {JOB_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </SelectInput>
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <FormField label="Application date" required error={errors.application_date}>
              <TextInput
                type="date"
                value={form.application_date}
                onChange={(e) => set('application_date', e.target.value)}
                error={errors.application_date}
              />
            </FormField>
            <FormField label="Status">
              <SelectInput
                value={form.status}
                onChange={(e) => set('status', e.target.value as JobStatus)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </SelectInput>
            </FormField>
          </div>

          <FormField label="Job posting URL" error={errors.posting_url}>
            <TextInput
              type="url"
              value={form.posting_url}
              onChange={(e) => set('posting_url', e.target.value)}
              placeholder="https://company.com/careers/123"
              error={errors.posting_url}
            />
          </FormField>

          <FormField label="Salary range">
            <TextInput
              value={form.salary_range}
              onChange={(e) => set('salary_range', e.target.value)}
              placeholder="$70,000 – $90,000"
            />
          </FormField>

          <FormField label="Job description">
            <TextArea
              rows={4}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              placeholder="Paste the job description here..."
            />
          </FormField>

          <FormField label="Notes">
            <TextArea
              rows={3}
              value={form.notes}
              onChange={(e) => set('notes', e.target.value)}
              placeholder="Contact person, referral, next steps..."
            />
          </FormField>
        </form>

        <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <Button variant="secondary" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={saving}>
            {saving ? submitLoadingLabel : submitLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

function DeleteDialog({
  job,
  onConfirm,
  onCancel,
}: {
  job: Job;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}) {
  const [deleting, setDeleting] = useState(false);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onCancel} />
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-md rounded-xl bg-white p-6 shadow-2xl"
      >
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100">
          <Trash2 className="h-6 w-6 text-rose-600" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900">Delete application?</h2>
        <p className="mt-2 text-sm text-slate-500">
          You are about to delete the <strong>{job.title}</strong> application at{' '}
          <strong>{job.company}</strong>. This cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={async () => {
            setDeleting(true);
            await onConfirm();
          }}>
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function Jobs() {
  const { user } = useAuth();
  const { success, error: toastError } = useToastCtx();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | JobStatus>('All');
  const [sort, setSort] = useState<SortKey>('date-desc');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Job | null>(null);
  const [deleting, setDeleting] = useState<Job | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setLoadError('');
    const { data, error: err } = await supabase
      .from('jobs')
      .select('*')
      .order('application_date', { ascending: false })
      .order('created_at', { ascending: false });
    if (err) {
      setLoadError('Could not load your applications. Please try again.');
    } else {
      setJobs((data ?? []) as Job[]);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = jobs.filter((j) => {
      const matchesSearch =
        !q ||
        j.company.toLowerCase().includes(q) ||
        j.title.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || j.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
    list = [...list].sort((a, b) => {
      switch (sort) {
        case 'date-asc':
          return a.application_date.localeCompare(b.application_date);
        case 'company-asc':
          return a.company.localeCompare(b.company);
        default:
          return b.application_date.localeCompare(a.application_date);
      }
    });
    return list;
  }, [jobs, search, statusFilter, sort]);

  async function createJob(input: JobInput): Promise<string | null> {
    const { error: err } = await supabase.from('jobs').insert(input);
    if (err) {
      return 'Could not save the application. Please try again.';
    }
    await load();
    success('Application added.');
    return null;
  }

  async function updateJob(input: JobInput): Promise<string | null> {
    if (!editing) return 'Nothing to update.';
    const { error: err } = await supabase
      .from('jobs')
      .update(input)
      .eq('id', editing.id);
    if (err) {
      return 'Could not update the application. Please try again.';
    }
    await load();
    success('Application updated.');
    return null;
  }

  async function confirmDelete() {
    if (!deleting) return;
    const { error: err } = await supabase.from('jobs').delete().eq('id', deleting.id);
    if (err) {
      toastError('Could not delete the application. Please try again.');
    } else {
      success('Application deleted.');
    }
    setDeleting(null);
    await load();
  }

  const hasFilters = search.trim() !== '' || statusFilter !== 'All';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Job Applications</h1>
          <p className="mt-1 text-sm text-slate-500">
            {jobs.length} total {jobs.length === 1 ? 'application' : 'applications'}
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add application
        </Button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <TextInput
            className="pl-9"
            placeholder="Search by company or job title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search applications"
          />
        </div>
        <div className="flex gap-3">
          <SelectInput
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | JobStatus)}
            aria-label="Filter by status"
            className="sm:w-44"
          >
            <option value="All">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </SelectInput>
          <SelectInput
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label="Sort applications"
            className="sm:w-48"
          >
            <option value="date-desc">Newest first</option>
            <option value="date-asc">Oldest first</option>
            <option value="company-asc">Company A–Z</option>
          </SelectInput>
        </div>
      </div>

      {loadError && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {loadError}
        </div>
      )}

      {loading ? (
        <Spinner label="Loading applications..." />
      ) : visible.length === 0 ? (
        hasFilters ? (
          <EmptyState
            icon={Search}
            title="No matching applications"
            description="No applications match your search or filter. Try adjusting them."
          />
        ) : (
          <EmptyState
            icon={Briefcase}
            title="No applications yet"
            description="Track your first job application to get started."
            action={
              <Button
                onClick={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Add application
              </Button>
            }
          />
        )
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((job) => (
            <article
              key={job.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-base font-semibold text-slate-900">{job.title}</h3>
                  <p className="mt-0.5 truncate text-sm text-slate-500">{job.company}</p>
                </div>
                <span
                  className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[job.status as JobStatus]}`}
                >
                  {job.status}
                </span>
              </div>

              <dl className="mt-4 flex-1 space-y-2 text-sm text-slate-600">
                {job.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="truncate">
                      {job.location}
                      {job.job_type ? ` · ${job.job_type}` : ''}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 shrink-0 text-slate-400" />
                  <span>Applied {formatDate(job.application_date)}</span>
                </div>
                {job.salary_range && (
                  <div className="flex items-center gap-2">
                    <Banknote className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="truncate">{job.salary_range}</span>
                  </div>
                )}
              </dl>

              {job.notes && (
                <p className="mt-3 line-clamp-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
                  {job.notes}
                </p>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                {job.posting_url ? (
                  <a
                    href={job.posting_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Posting
                  </a>
                ) : (
                  <span />
                )}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setEditing(job);
                      setFormOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
                    aria-label={`Edit ${job.title} at ${job.company}`}
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleting(job)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-rose-600 hover:bg-rose-50"
                    aria-label={`Delete ${job.title} at ${job.company}`}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {formOpen && (
        <JobForm
          key={editing?.id ?? 'new'}
          title={editing ? 'Edit application' : 'Add application'}
          submitLabel={editing ? 'Save changes' : 'Add application'}
          submitLoadingLabel={editing ? 'Saving...' : 'Adding...'}
          initial={editing ? { ...EMPTY_FORM, ...editing } : EMPTY_FORM}
          onSubmit={editing ? updateJob : createJob}
          onClose={() => setFormOpen(false)}
        />
      )}

      {deleting && (
        <DeleteDialog job={deleting} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
      )}
    </div>
  );
}
