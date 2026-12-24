import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Send,
  CalendarClock,
  Trophy,
  TrendingUp,
  Plus,
  SearchX,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { supabase } from '@/lib/supabase';
import { STATUSES, STATUS_COLORS, STATUS_STYLES, type Job, type JobStatus } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { Spinner, EmptyState, Button } from '@/components/ui';

interface Stats {
  total: number;
  wishlist: number;
  applied: number;
  interviews: number;
  offers: number;
  rejected: number;
  successRate: number;
}

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function monthKey(dateStr: string): string {
  return dateStr.slice(0, 7); // YYYY-MM
}

export default function Dashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    const { data, error: err } = await supabase
      .from('jobs')
      .select('*')
      .order('application_date', { ascending: false })
      .order('created_at', { ascending: false });
    if (err) {
      setError('Could not load your applications. Please refresh the page.');
    } else {
      setJobs((data ?? []) as Job[]);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const stats: Stats = useMemo(() => {
    const applied = jobs.filter((j) => j.status !== 'Wishlist').length;
    const interviews = jobs.filter((j) =>
      ['Assessment', 'Interview', 'Offer'].includes(j.status)
    ).length;
    const offers = jobs.filter((j) => j.status === 'Offer').length;
    const rejected = jobs.filter((j) => j.status === 'Rejected').length;
    const completed = offers + rejected;
    return {
      total: jobs.length,
      wishlist: jobs.length - applied,
      applied,
      interviews,
      offers,
      rejected,
      successRate: completed === 0 ? 0 : Math.round((offers / completed) * 100),
    };
  }, [jobs]);

  const monthlyData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const job of jobs) {
      const key = monthKey(job.application_date);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const now = new Date();
    const months: { month: string; applications: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      months.push({ month: MONTH_LABELS[d.getMonth()], applications: counts.get(key) ?? 0 });
    }
    return months;
  }, [jobs]);

  const recentJobs = useMemo(() => jobs.slice(0, 5), [jobs]);

  if (loading) return <Spinner label="Loading your dashboard..." />;

  if (error) {
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  const cards = [
    { label: 'Total Applications', value: stats.total, icon: Briefcase, color: 'bg-blue-600' },
    { label: 'Applied', value: stats.applied, icon: Send, color: 'bg-indigo-600' },
    { label: 'Interviews', value: stats.interviews, icon: CalendarClock, color: 'bg-violet-600' },
    { label: 'Offers', value: stats.offers, icon: Trophy, color: 'bg-emerald-600' },
    { label: 'Rejected', value: stats.rejected, icon: TrendingUp, color: 'bg-rose-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            An overview of your job search progress.
          </p>
        </div>
        <Link to="/jobs">
          <Button>
            <Plus className="h-4 w-4" />
            Add application
          </Button>
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${color}`}>
                <Icon className="h-5 w-5 text-white" />
              </div>
            </div>
            <p className="mt-4 text-3xl font-bold text-slate-900">{value}</p>
            <p className="mt-1 text-sm text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Monthly chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Monthly applications</h2>
              <p className="mt-0.5 text-sm text-slate-500">Last 6 months</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(37, 99, 235, 0.06)' }}
                  contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }}
                />
                <Bar dataKey="applications" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Success rate */}
        <div className="flex flex-col gap-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-semibold text-slate-900">Success rate</h2>
            <p className="mt-0.5 text-sm text-slate-500">Offers out of decided outcomes</p>
            <div className="mt-6 flex items-center gap-5">
              <div className="relative h-24 w-24 shrink-0">
                <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#e2e8f0" strokeWidth="3.8" />
                  <circle
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="3.8"
                    strokeDasharray={`${stats.successRate} ${100 - stats.successRate}`}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-xl font-bold text-slate-900">
                  {stats.successRate}%
                </span>
              </div>
              <div className="text-sm">
                <p className="font-semibold text-emerald-600">{stats.offers} offers</p>
                <p className="mt-1 text-slate-500">{stats.rejected} rejected</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-semibold text-slate-900">Pipeline by status</h2>
            <div className="mt-4 space-y-2.5">
              {STATUSES.map((status) => {
                const count = jobs.filter((j) => j.status === status).length;
                const pct = jobs.length === 0 ? 0 : Math.round((count / jobs.length) * 100);
                return (
                  <div key={status} className="flex items-center gap-3">
                    <span className="w-24 shrink-0 text-xs font-medium text-slate-600">{status}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: STATUS_COLORS[status] }}
                      />
                    </div>
                    <span className="w-6 text-right text-xs font-semibold text-slate-700">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Recent applications */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">Recent applications</h2>
          <Link to="/jobs" className="text-sm font-medium text-blue-600 hover:text-blue-700">
            View all
          </Link>
        </div>
        {recentJobs.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={SearchX}
              title="No applications yet"
              description="Add your first job application to start tracking your search."
              action={
                <Link to="/jobs">
                  <Button>
                    <Plus className="h-4 w-4" />
                    Add application
                  </Button>
                </Link>
              }
            />
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recentJobs.map((job) => (
              <li key={job.id} className="flex items-center justify-between gap-4 px-6 py-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{job.title}</p>
                  <p className="mt-0.5 truncate text-sm text-slate-500">{job.company}</p>
                </div>
                <div className="flex shrink-0 items-center gap-4">
                  <span className="hidden text-xs text-slate-400 sm:block">
                    {new Date(job.application_date + 'T00:00:00').toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[job.status as JobStatus]}`}
                  >
                    {job.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
