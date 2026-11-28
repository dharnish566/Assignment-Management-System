import {
  CheckCircle2,
  Clock3,
  RefreshCw,
  TrendingUp,
  BookOpen,
  Calendar,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../layouts/PageHeader.jsx';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  ProgressBar,
} from '../../components/ui/index.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import { submissionService } from '../../services/submissionService.js';

function tone(status) {
  return status === 'COMPLETED'
    ? 'success'
    : status === 'COMPLETED_LATE' || status === 'OVERDUE'
    ? 'danger'
    : 'warning';
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

export default function ProgressPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');

  async function load() {
    setError('');
    try {
      setData(await submissionService.progress());
    } catch (requestError) {
      setError(
        requestError.response?.data?.error?.message ??
          'Unable to load your coursework progress.'
      );
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (error) {
    return (
      <div className="space-y-6 pb-12">
        <PageHeader
          title="Coursework Progress"
          description="Track your completed assignments, pending declarations, and deadlines."
        />
        <Card rounded="3xl">
          <ErrorState
            title="Unable to load progress"
            description={error}
            action={
              <Button variant="primary" size="sm" onClick={load} icon={RefreshCw}>
                Retry
              </Button>
            }
          />
        </Card>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-5 animate-pulse pb-12">
        <div className="h-10 w-48 rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="h-28 rounded-3xl bg-slate-100 dark:bg-slate-800/60" />
          <div className="h-28 rounded-3xl bg-slate-100 dark:bg-slate-800/60" />
          <div className="h-28 rounded-3xl bg-slate-100 dark:bg-slate-800/60" />
          <div className="h-28 rounded-3xl bg-slate-100 dark:bg-slate-800/60" />
        </div>
      </div>
    );
  }

  const { totals, assignments } = data;
  const visible =
    filter === 'ALL'
      ? assignments
      : assignments.filter((assignment) =>
          filter === 'CONFIRMED'
            ? assignment.display_status.startsWith('COMPLETED')
            : assignment.display_status === filter
        );

  return (
    <div className="space-y-6 sm:space-y-7 animate-in fade-in duration-300 pb-16">
      <PageHeader
        title="Coursework Progress"
        description="Comprehensive audit of all assignments, submission confirmations, and completion velocity."
        action={
          <Button variant="secondary" size="sm" onClick={load} icon={RefreshCw}>
            Refresh
          </Button>
        }
      />

      {/* Top 4 KPI Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Eligible"
          value={totals.assigned}
          detail="Assigned coursework"
          icon={BookOpen}
          tone="forest"
        />
        <StatCard
          label="Confirmed Complete"
          value={totals.confirmed}
          detail="Finished declarations"
          icon={CheckCircle2}
          tone="success"
          trend={`${totals.completionPercent}%`}
        />
        <StatCard
          label="Pending Submission"
          value={totals.pending}
          detail="Awaiting action"
          icon={Clock3}
          tone="warning"
        />
        <StatCard
          label="Overdue Targets"
          value={totals.overdue}
          detail="Passed submission window"
          icon={Layers}
          tone="danger"
          trendDirection="down"
        />
      </div>

      {/* Progress & Submission Types Breakdown */}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card
          title="Overall Completion Rate"
          subtitle="Confirmed eligible assignments divided by total assigned coursework"
          icon={TrendingUp}
          rounded="3xl"
        >
          <div className="mt-4">
            <ProgressBar value={totals.completionPercent} label="Course Progress" />
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-[#e4ebe7] dark:border-[#1a332c] pt-5 text-xs text-[#52796f]">
            <span>
              <strong>{totals.confirmed}</strong> completed of <strong>{totals.assigned}</strong> assignments
            </span>
            <span className="font-bold text-[#164e3f] dark:text-emerald-400">
              {totals.completionPercent}% Complete
            </span>
          </div>
        </Card>

        <Card
          title="Submission Categories"
          subtitle="Target split between individual and team declarations"
          icon={CheckCircle2}
          rounded="3xl"
        >
          <div className="space-y-4 text-xs font-semibold">
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f4f7f5] dark:bg-[#152722]">
              <span className="text-[#52796f] dark:text-[#83a598]">
                Individual Confirmations
              </span>
              <span className="text-base font-black text-[#0f2922] dark:text-white">
                {totals.individualConfirmed} / {totals.individualAssigned}
              </span>
            </div>
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f4f7f5] dark:bg-[#152722]">
              <span className="text-[#52796f] dark:text-[#83a598]">
                Group Declarations
              </span>
              <span className="text-base font-black text-[#0f2922] dark:text-white">
                {totals.groupSubmitted} / {totals.groupAssigned}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Assignments Progress Card */}
      <Card rounded="3xl">
        <div className="flex flex-wrap items-center justify-between gap-3.5 border-b border-[#e4ebe7] dark:border-[#1a332c] p-5 sm:p-6">
          <div>
            <h2 className="text-base font-bold text-[#0f2922] dark:text-white">
              Assignment Progress List
            </h2>
            <p className="text-xs text-[#52796f] dark:text-[#83a598] mt-0.5">
              Filtered view of coursework assigned to your account
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group">
            {[
              ['ALL', 'All'],
              ['PENDING', 'Pending'],
              ['CONFIRMED', 'Confirmed'],
              ['OVERDUE', 'Overdue'],
            ].map(([val, lbl]) => (
              <button
                key={val}
                onClick={() => setFilter(val)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all ${
                  filter === val
                    ? 'bg-[#164e3f] text-white shadow-sm dark:bg-emerald-600'
                    : 'bg-[#f4f7f5] dark:bg-[#152722] text-[#52796f] hover:text-[#164e3f]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {visible.length ? (
          <div className="divide-y divide-[#e4ebe7] dark:divide-[#1a332c]">
            {visible.map((assignment) => (
              <Link
                key={assignment.id}
                to={`/student/assignments/${assignment.id}`}
                className="flex flex-col gap-3 p-5 transition hover:bg-[#eef5f1] dark:hover:bg-[#152722] sm:flex-row sm:items-center sm:justify-between group"
              >
                <div className="min-w-0 pr-4">
                  <p className="font-bold text-[#0f2922] dark:text-white text-sm group-hover:text-emerald-700 transition truncate">
                    {assignment.title}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[#52796f] dark:text-[#83a598]">
                    <Clock3 size={13} />
                    Due {formatDate(assignment.due_at)} ·{' '}
                    {assignment.completion_type === 'GROUP'
                      ? 'Team Assignment'
                      : 'Individual Assignment'}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-medium text-[#52796f] hidden md:inline">
                    {assignment.completion_type === 'GROUP'
                      ? assignment.group_submitted
                        ? 'Group Submitted'
                        : 'Group Pending'
                      : assignment.individually_confirmed
                      ? `Confirmed ${
                          assignment.completed_at ? formatDate(assignment.completed_at) : ''
                        }`
                      : 'Individual Pending'}
                  </span>
                  <Badge tone={tone(assignment.display_status)} size="sm" dot>
                    {assignment.display_status}
                  </Badge>
                  <ArrowRight size={14} className="text-[#52796f] group-hover:translate-x-0.5 transition" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No assignments found"
            description="No coursework matches your currently active filter."
          />
        )}
      </Card>
    </div>
  );
}
