import {
  ClipboardList,
  Plus,
  Search,
  BookOpen,
  Calendar,
  Clock,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../layouts/PageHeader.jsx';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingSkeleton,
  Table,
} from '../../components/ui/index.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import { assignmentService } from '../../services/assignmentService.js';

function tone(status) {
  return status === 'PUBLISHED' || status === 'COMPLETED'
    ? 'success'
    : status === 'COMPLETED_LATE' || status === 'OVERDUE'
    ? 'danger'
    : status === 'PENDING'
    ? 'warning'
    : 'neutral';
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export default function AssignmentsPage({ role }) {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [due, setDue] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await assignmentService.list({
        search: search || undefined,
        status: role === 'ADMIN' ? status || undefined : undefined,
        due: due === 'ALL' ? undefined : due,
      });
      setRows(data.assignments);
    } catch (requestError) {
      setError(
        requestError.response?.data?.error?.message ??
          'Unable to load assignments.'
      );
    } finally {
      setLoading(false);
    }
  }, [role, search, status, due]);

  useEffect(() => {
    const timer = setTimeout(load, 200);
    return () => clearTimeout(timer);
  }, [load]);

  const isAdmin = role === 'ADMIN';

  // KPI counts
  const totalCount = rows.length;
  const publishedCount = rows.filter(
    (r) => r.display_status === 'PUBLISHED' || r.status === 'PUBLISHED'
  ).length;
  const pendingCount = rows.filter(
    (r) => r.display_status === 'PENDING' || r.status === 'DRAFT'
  ).length;
  const overdueCount = rows.filter(
    (r) => r.display_status === 'OVERDUE' || r.display_status === 'COMPLETED_LATE'
  ).length;

  const columns = [
    {
      key: 'title',
      label: 'Assignment Title',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#164e3f] dark:bg-emerald-950/50 dark:text-emerald-400">
            <BookOpen size={16} />
          </div>
          <div className="min-w-0">
            <Link
              className="font-bold text-[#0f2922] dark:text-white hover:text-emerald-700 dark:hover:text-emerald-400 transition truncate block max-w-xs"
              to={`/${isAdmin ? 'admin' : 'student'}/assignments/${row.id}`}
            >
              {row.title}
            </Link>
            <p className="text-[11px] text-[#52796f] dark:text-[#83a598] truncate max-w-xs">
              {row.audience_type === 'ALL_STUDENTS'
                ? 'All Enrolled Students'
                : 'Targeted Groups'}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'due_at',
      label: 'Deadline',
      render: (row) => (
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#52796f] dark:text-slate-300">
          <Clock size={13} className="text-[#52796f]" />
          <span>{formatDate(row.due_at)}</span>
        </div>
      ),
    },
    {
      key: 'audience_type',
      label: 'Audience Scope',
      render: (row) => (
        <span className="text-xs font-semibold text-[#0f2922] dark:text-slate-300">
          {row.audience_type === 'ALL_STUDENTS'
            ? 'All Students'
            : 'Selected Groups'}
        </span>
      ),
    },
    {
      key: 'display_status',
      label: 'Status',
      render: (row) => (
        <Badge tone={tone(row.display_status)} size="sm" dot>
          {row.display_status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: (row) => (
        <Link
          to={`/${isAdmin ? 'admin' : 'student'}/assignments/${row.id}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#164e3f] dark:text-emerald-400 hover:text-emerald-800 transition"
        >
          {isAdmin ? 'Manage' : 'Details'}
          <ArrowRight size={13} />
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-7 animate-in fade-in duration-300 pb-12">
      <PageHeader
        title="Assignments"
        description={
          isAdmin
            ? 'Create, schedule, publish, and manage coursework units and submission requests.'
            : 'Review all coursework assigned to you or your collaboration group.'
        }
        action={
          isAdmin && (
            <Link to="/admin/assignments/new">
              <Button variant="primary" size="md" icon={Plus}>
                New Assignment
              </Button>
            </Link>
          )
        }
      />

      {/* Top KPI Cards (Stravix format: Image 2 & Image 7) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Coursework"
          value={totalCount}
          detail="All configured assignments"
          icon={ClipboardList}
          tone="forest"
        />
        <StatCard
          label="Active / Published"
          value={publishedCount}
          detail="Currently live for submissions"
          icon={BookOpen}
          tone="success"
          trend="Live"
        />
        <StatCard
          label={isAdmin ? 'Drafts' : 'Pending Action'}
          value={pendingCount}
          detail={isAdmin ? 'Unpublished coursework' : 'Awaiting submission'}
          icon={Clock}
          tone="warning"
        />
        <StatCard
          label="Overdue / Closed"
          value={overdueCount}
          detail="Past submission window"
          icon={Calendar}
          tone="danger"
          trendDirection="down"
        />
      </div>

      {/* Main Table Card (Stravix format: Image 2 & 7) */}
      <Card rounded="3xl">
        {/* Table Search & Filter Toolbar */}
        <div className="flex flex-col gap-3.5 border-b border-[#e4ebe7] dark:border-[#1a332c] p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full max-w-sm">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#52796f]"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by assignment title..."
              className="h-10 w-full rounded-2xl border border-[#e4ebe7] dark:border-[#223d35] bg-[#f8faf9] dark:bg-[#142621] pl-10 pr-4 text-xs font-medium text-[#0f2922] dark:text-white placeholder:text-[#52796f]/60 focus:bg-white dark:focus:bg-[#162c26] focus:border-[#164e3f] focus:outline-none focus:ring-2 focus:ring-emerald-700/10 transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#52796f] hidden sm:inline">
                Deadline:
              </span>
              <select
                value={due}
                onChange={(e) => setDue(e.target.value)}
                className="h-9 rounded-xl border border-[#e4ebe7] dark:border-[#223d35] bg-white dark:bg-[#142621] px-3 text-xs font-semibold text-[#0f2922] dark:text-white focus:outline-none focus:border-[#164e3f]"
              >
                <option value="ALL">All Deadlines</option>
                <option value="UPCOMING">Upcoming</option>
                <option value="OVERDUE">Overdue</option>
              </select>
            </div>

            {isAdmin && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#52796f] hidden sm:inline">
                  Status:
                </span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="h-9 rounded-xl border border-[#e4ebe7] dark:border-[#223d35] bg-white dark:bg-[#142621] px-3 text-xs font-semibold text-[#0f2922] dark:text-white focus:outline-none focus:border-[#164e3f]"
                >
                  <option value="">All Statuses</option>
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Table Content */}
        {loading ? (
          <div className="space-y-3.5 p-6">
            <LoadingSkeleton className="h-14" />
            <LoadingSkeleton className="h-14" />
            <LoadingSkeleton className="h-14" />
          </div>
        ) : error ? (
          <EmptyState
            title="Unable to load assignments"
            description={error}
            action={
              <Button variant="primary" size="sm" onClick={load}>
                Try again
              </Button>
            }
          />
        ) : (
          <Table
            columns={columns}
            rows={rows}
            emptyMessage="No assignments match your search or filter criteria."
          />
        )}
      </Card>
    </div>
  );
}
