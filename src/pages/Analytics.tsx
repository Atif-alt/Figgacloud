import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { PieChart as PieChartIcon, Percent } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { STATUSES, STATUS_COLORS, type Job } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { Spinner } from '@/components/ui';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function Analytics() {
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
      .order('application_date', { ascending: true });
    if (err) {
      setError('Could not load analytics. Please refresh the page.');
    } else {
      setJobs((data ?? []) as Job[]);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const statusData = useMemo(
    () =>
      STATUSES.map((status) => ({
        name: status,
        value: jobs.filter((j) => j.status === status).length,
      })),
    [jobs]
  );

  const monthlyData = useMemo(() => {
    const applied = new Map<string, number>();
    const interviews = new Map<string, number>();
    for (const job of jobs) {
      const key = job.application_date.slice(0, 7);
      applied.set(key, (applied.get(key) ?? 0) + 1);
      if (['Assessment', 'Interview', 'Offer'].includes(job.status)) {
        interviews.set(key, (interviews.get(key) ?? 0) + 1);
      }
    }
    const now = new Date();
    const months: { month: string; applications: number; interviews: number }[] = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      months.push({
        month: `${MONTH_LABELS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`,
        applications: applied.get(key) ?? 0,
        interviews: interviews.get(key) ?? 0,
      });
    }
    return months;
  }, [jobs]);

  const conversion = useMemo(() => {
    const applied = jobs.filter((j) => j.status !== 'Wishlist').length;
    const interviews = jobs.filter((j) =>
      ['Assessment', 'Interview', 'Offer'].includes(j.status)
    ).length;
    const offers = jobs.filter((j) => j.status === 'Offer').length;
    return {
      applied,
      interviews,
      offers,
      interviewRate: applied === 0 ? 0 : Math.round((interviews / applied) * 100),
      offerRate: interviews === 0 ? 0 : Math.round((offers / interviews) * 100),
    };
  }, [jobs]);

  const conversionData = [
    { stage: 'Applied', count: conversion.applied },
    { stage: 'Interviews', count: conversion.interviews },
    { stage: 'Offers', count: conversion.offers },
  ];

  if (loading) return <Spinner label="Loading analytics..." />;

  if (error) {
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
            <PieChartIcon className="h-7 w-7 text-slate-400" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">No data to analyze yet</h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Add a few job applications and your charts will appear here automatically.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
        <p className="mt-1 text-sm text-slate-500">
          Understand your job search at a glance.
        </p>
      </div>

      {/* Conversion summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
            <Percent className="h-5 w-5 text-white" />
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">{conversion.interviewRate}%</p>
          <p className="mt-1 text-sm text-slate-500">Applications to interviews</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-600">
            <Percent className="h-5 w-5 text-white" />
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">{conversion.offerRate}%</p>
          <p className="mt-1 text-sm text-slate-500">Interviews to offers</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600">
            <Percent className="h-5 w-5 text-white" />
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">
            {conversion.applied === 0 ? 0 : Math.round((conversion.offers / conversion.applied) * 100)}%
          </p>
          <p className="mt-1 text-sm text-slate-500">Applications to offers</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Status pie */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="mb-6 text-base font-semibold text-slate-900">Applications by status</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                >
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => <span className="text-sm text-slate-600">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Conversion funnel */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="mb-6 text-base font-semibold text-slate-900">Interview conversion funnel</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={conversionData} layout="vertical" margin={{ top: 4, right: 24, left: 12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="stage" width={80} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(37, 99, 235, 0.06)' }}
                  contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }}
                />
                <Bar dataKey="count" fill="#2563eb" radius={[0, 6, 6, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly trend */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <h2 className="mb-6 text-base font-semibold text-slate-900">
            Monthly application trends
          </h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData} margin={{ top: 4, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => <span className="text-sm text-slate-600">{value}</span>}
                />
                <Line
                  type="monotone"
                  dataKey="applications"
                  name="Applications"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="interviews"
                  name="Interview stage"
                  stroke="#8b5cf6"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
