import {
  AlertTriangle,
  CheckCircle2,
  FileCheck2,
  FolderSync,
  RefreshCw,
  ShieldAlert,
  Users,
  XCircle,
  FileText,
  Clock,
  ExternalLink,
  Search,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import PageHeader from '../../layouts/PageHeader.jsx';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  LoadingSkeleton,
  Modal,
  ProgressBar,
  Select,
  Table,
} from '../../components/ui/index.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import { analyticsService } from '../../services/analyticsService.js';
import { assignmentService } from '../../services/assignmentService.js';
import { submissionService } from '../../services/submissionService.js';

function tone(status) {
  if (status === 'COMPLETED' || status === 'VERIFIED' || status === 'CONFIRMED') return 'success';
  if (
    status === 'COMPLETED_LATE' ||
    status === 'OVERDUE' ||
    status === 'NEEDS_REVIEW' ||
    status === 'REJECTED'
  ) {
    return 'danger';
  }
  return 'warning';
}

function formatDate(value) {
  return value
    ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(
        new Date(value)
      )
    : '—';
}

function formatBytes(bytes) {
  if (!bytes || Number(bytes) === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export default function AdminSubmissionsPage() {
  const [data, setData] = useState(null);
  const [assignmentSummary, setAssignmentSummary] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [groups, setGroups] = useState([]);
  const [filters, setFilters] = useState({ assignmentId: '', groupId: '', status: '', due: '' });
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const [reviewItem, setReviewItem] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    Promise.all([assignmentService.list(), assignmentService.groups()])
      .then(([aRes, gRes]) => {
        setAssignments(aRes.assignments || []);
        setGroups(gRes.groups || []);
      })
      .catch((err) => console.error('Failed to load filter options:', err));
  }, []);

  const load = useCallback(async () => {
    setRefreshing(true);
    setError('');
    try {
      const result = await analyticsService.submissions({
        assignmentId: filters.assignmentId || undefined,
        groupId: filters.groupId || undefined,
        status: filters.status || undefined,
        due: filters.due || undefined,
        page,
        pageSize: 20,
      });
      setData(result);

      if (filters.assignmentId) {
        try {
          const summary = await submissionService.assignmentSummary(filters.assignmentId);
          setAssignmentSummary(summary);
        } catch {
          setAssignmentSummary(null);
        }
      } else {
        setAssignmentSummary(null);
      }
    } catch (err) {
      setError(err.response?.data?.error?.message ?? 'Unable to load submission tracker.');
    } finally {
      setRefreshing(false);
    }
  }, [filters, page]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleReviewDecision(decision) {
    if (!reviewItem?.verification_id) return;
    if (decision === 'REJECTED' && !rejectReason.trim()) {
      return toast.error('Please provide a reason for rejecting this match.');
    }
    setReviewing(true);
    try {
      await submissionService.review(reviewItem.verification_id, {
        decision,
        notes: rejectReason.trim() || undefined,
      });
      toast.success(decision === 'VERIFIED' ? 'Upload approved!' : 'Upload match rejected.');
      setReviewItem(null);
      setRejectReason('');
      load();
    } catch (err) {
      toast.error(err.response?.data?.error?.message ?? 'Unable to complete review decision.');
    } finally {
      setReviewing(false);
    }
  }

  const columns = [
    {
      key: 'assignment_name',
      label: 'Assignment',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#164e3f] dark:bg-emerald-950/40 dark:text-emerald-400">
            <FileText size={15} />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-[#0f2922] dark:text-white truncate max-w-[180px]">
              {row.assignment_name}
            </p>
            <p className="text-[11px] text-[#52796f] dark:text-[#83a598]">
              Due {formatDate(row.due_at)}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'target_type',
      label: 'Recipient & Target',
      render: (row) =>
        row.target_type === 'GROUP' ? (
          <div>
            <span className="inline-flex items-center gap-1.5 font-bold text-[#0f2922] dark:text-white">
              <Users size={13} className="text-[#52796f]" />
              {row.group_name}
            </span>
            <p className="text-[11px] text-[#52796f] dark:text-[#83a598]">
              {row.student_name} (Member)
            </p>
          </div>
        ) : (
          <div>
            <span className="font-bold text-[#0f2922] dark:text-white">
              {row.student_name}
            </span>
            <p className="text-[11px] text-[#52796f] dark:text-[#83a598] truncate max-w-[150px]">
              {row.student_email}
            </p>
          </div>
        ),
    },
    {
      key: 'verification_status',
      label: 'Dropbox Evidence',
      render: (row) => (
        <Badge tone={tone(row.verification_status)} size="sm" dot>
          {row.verification_status ?? 'NOT_SUBMITTED'}
        </Badge>
      ),
    },
    {
      key: 'verified_filename',
      label: 'Verified File',
      render: (row) =>
        row.verified_filename ? (
          <div className="text-xs">
            <p className="font-semibold text-[#0f2922] dark:text-white truncate max-w-[180px]">
              {row.verified_filename}
            </p>
            {row.verified_file_size && (
              <p className="text-[11px] text-[#52796f]">
                {formatBytes(row.verified_file_size)}
              </p>
            )}
          </div>
        ) : (
          <span className="text-xs text-muted">—</span>
        ),
    },
    {
      key: 'late',
      label: 'Timing',
      render: (row) =>
        row.is_late ? (
          <Badge tone="danger" size="sm">
            Late
          </Badge>
        ) : (
          <span className="text-xs font-medium text-[#52796f] dark:text-[#83a598]">
            On time
          </span>
        ),
    },
    {
      key: 'completion_status',
      label: 'Confirmation',
      render: (row) => (
        <Badge tone={tone(row.completion_status)} size="sm">
          {row.completion_status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: (row) =>
        row.verification_status === 'NEEDS_REVIEW' && row.verification_id ? (
          <Button
            variant="secondary"
            size="xs"
            className="text-amber-700 border-amber-300 dark:border-amber-800 hover:bg-amber-50"
            onClick={() => setReviewItem(row)}
            icon={ShieldAlert}
          >
            Review
          </Button>
        ) : null,
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-7 animate-in fade-in duration-300 pb-16">
      <PageHeader
        title="Submission Tracker"
        description="Monitor automated Dropbox file verifications, approve ambiguous matches, and inspect student confirmations."
        action={
          <Button
            variant="secondary"
            size="sm"
            onClick={load}
            disabled={refreshing}
            icon={RefreshCw}
            className="gap-2"
          >
            Refresh Tracker
          </Button>
        }
      />

      {/* Assignment Specific Metrics Banner if an assignment is selected */}
      {assignmentSummary && (
        <Card rounded="3xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-[#0f2922] dark:text-white text-base">
                Assignment Delivery Health
              </h3>
              <p className="text-xs text-[#52796f] dark:text-[#83a598]">
                {assignmentSummary.confirmed} of {assignmentSummary.totalRecipients} recipients finalized.
              </p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-[#164e3f] dark:text-emerald-400">
                {assignmentSummary.completionPercentage}%
              </span>
              <p className="text-[11px] text-[#52796f] font-semibold">Overall Delivery</p>
            </div>
          </div>
          <div className="mt-3">
            <ProgressBar value={assignmentSummary.completionPercentage} />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#e4ebe7] dark:border-[#1a332c] pt-5 sm:grid-cols-4 lg:grid-cols-6 text-center text-xs">
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 p-3">
              <p className="text-[#52796f]">Total</p>
              <p className="mt-0.5 text-lg font-black text-[#0f2922] dark:text-white">
                {assignmentSummary.totalRecipients}
              </p>
            </div>
            <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 p-3">
              <p className="text-emerald-700 dark:text-emerald-400">Confirmed</p>
              <p className="mt-0.5 text-lg font-black text-emerald-800 dark:text-emerald-300">
                {assignmentSummary.confirmed}
              </p>
            </div>
            <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/40 p-3">
              <p className="text-blue-700 dark:text-blue-400">Verified</p>
              <p className="mt-0.5 text-lg font-black text-blue-800 dark:text-blue-300">
                {assignmentSummary.verified}
              </p>
            </div>
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 p-3">
              <p className="text-amber-700 dark:text-amber-400">Needs Review</p>
              <p className="mt-0.5 text-lg font-black text-amber-800 dark:text-amber-300">
                {assignmentSummary.needsReview}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 p-3">
              <p className="text-[#52796f]">Pending</p>
              <p className="mt-0.5 text-lg font-black text-[#0f2922] dark:text-white">
                {assignmentSummary.notSubmitted}
              </p>
            </div>
            <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 p-3">
              <p className="text-rose-700 dark:text-rose-400">Late / Overdue</p>
              <p className="mt-0.5 text-lg font-black text-rose-800 dark:text-rose-300">
                {assignmentSummary.late}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Main Tracker Table with Filters (Stravix format: Image 7 & 8) */}
      <Card rounded="3xl">
        {/* Filters Toolbar */}
        <div className="grid gap-3.5 border-b border-[#e4ebe7] dark:border-[#1a332c] p-5 sm:p-6 sm:grid-cols-2 lg:grid-cols-4">
          <Select
            label="Filter by Assignment"
            value={filters.assignmentId}
            onChange={(event) => {
              setPage(1);
              setFilters({ ...filters, assignmentId: event.target.value });
            }}
          >
            <option value="">All assignments</option>
            {assignments.map((assignment) => (
              <option value={assignment.id} key={assignment.id}>
                {assignment.title}
              </option>
            ))}
          </Select>

          <Select
            label="Filter by Group"
            value={filters.groupId}
            onChange={(event) => {
              setPage(1);
              setFilters({ ...filters, groupId: event.target.value });
            }}
          >
            <option value="">All study groups</option>
            {groups.map((group) => (
              <option value={group.id} key={group.id}>
                {group.name}
              </option>
            ))}
          </Select>

          <Select
            label="Status"
            value={filters.status}
            onChange={(event) => {
              setPage(1);
              setFilters({ ...filters, status: event.target.value });
            }}
          >
            <option value="">All statuses</option>
            <option value="VERIFIED">Verified</option>
            <option value="NEEDS_REVIEW">Needs review</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="REJECTED">Rejected</option>
            <option value="COMPLETED">Completed</option>
            <option value="PENDING">Pending</option>
            <option value="OVERDUE">Overdue</option>
          </Select>

          <Select
            label="Due Date Window"
            value={filters.due}
            onChange={(event) => {
              setPage(1);
              setFilters({ ...filters, due: event.target.value });
            }}
          >
            <option value="">All due dates</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="OVERDUE">Overdue</option>
          </Select>
        </div>

        {/* Tracker Data Content */}
        {error ? (
          <EmptyState
            title="Unable to load tracker"
            description={error}
            action={
              <Button variant="primary" size="sm" onClick={load}>
                Try again
              </Button>
            }
          />
        ) : !data ? (
          <div className="space-y-3 p-6">
            <LoadingSkeleton className="h-14" />
            <LoadingSkeleton className="h-14" />
          </div>
        ) : data.rows.length ? (
          <>
            <Table
              columns={columns}
              rows={data.rows}
              emptyMessage="No submissions match these tracker filters."
            />
            <div className="flex items-center justify-between border-t border-[#e4ebe7] dark:border-[#1a332c] px-6 py-4 text-xs font-semibold text-[#52796f] dark:text-[#83a598]">
              <span>{data.total} total recipient records tracked</span>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="xs"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="xs"
                  disabled={data.total <= page * data.pageSize}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        ) : (
          <EmptyState
            title="No submission records"
            description="Published assignments and recipient upload confirmations will display here automatically."
          />
        )}
      </Card>

      {/* Professor Manual Review Modal Dialog */}
      {reviewItem && (
        <Modal
          open={Boolean(reviewItem)}
          onClose={() => !reviewing && setReviewItem(null)}
          title="Manual Submission Review"
        >
          <div className="space-y-4 text-sm">
            <div className="rounded-2xl border border-amber-200/90 bg-amber-50/80 dark:bg-amber-950/30 p-4.5 text-amber-950 dark:text-amber-200">
              <div className="flex items-center gap-2 font-bold">
                <AlertTriangle size={18} className="text-amber-600" />
                Ambiguous Submission Detected
              </div>
              <p className="mt-1 text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                This upload triggered automated review rules (e.g. multiple competing files or conflicting file claims).
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-3.5 rounded-2xl border border-[#e4ebe7] dark:border-[#1a332c] p-4 text-xs">
              <div>
                <dt className="text-[#52796f]">Assignment</dt>
                <dd className="mt-0.5 font-bold text-[#0f2922] dark:text-white">
                  {reviewItem.assignment_name}
                </dd>
              </div>
              <div>
                <dt className="text-[#52796f]">Recipient</dt>
                <dd className="mt-0.5 font-bold text-[#0f2922] dark:text-white">
                  {reviewItem.target_type === 'GROUP'
                    ? `Group: ${reviewItem.group_name}`
                    : `Student: ${reviewItem.student_name}`}
                </dd>
              </div>
              <div>
                <dt className="text-[#52796f]">File Name</dt>
                <dd className="mt-0.5 font-bold text-[#0f2922] dark:text-white">
                  {reviewItem.verified_filename || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[#52796f]">File Size</dt>
                <dd className="mt-0.5 font-bold text-[#0f2922] dark:text-white">
                  {reviewItem.verified_file_size ? formatBytes(reviewItem.verified_file_size) : '—'}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[#52796f]">Dropbox File ID</dt>
                <dd className="mt-0.5 font-mono text-[11px] text-[#0f2922] dark:text-white">
                  {reviewItem.dropbox_file_id || '—'}
                </dd>
              </div>
            </dl>

            <div>
              <Input
                label="Rejection Reason (Required if Rejecting)"
                placeholder="Explain why this match is rejected..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
            </div>

            <p className="text-xs text-[#52796f] leading-relaxed">
              Note: Approving this match grants <b>VERIFIED</b> status so the student or team leader can finalize their submission.
            </p>

            <div className="flex justify-end gap-3 border-t border-[#e4ebe7] dark:border-[#1a332c] pt-4">
              <Button
                variant="secondary"
                size="sm"
                disabled={reviewing}
                onClick={() => setReviewItem(null)}
              >
                Cancel
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={reviewing}
                className="gap-1.5 text-rose-600 border-rose-200 hover:bg-rose-50"
                onClick={() => handleReviewDecision('REJECTED')}
                icon={XCircle}
              >
                Reject Match
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={reviewing}
                onClick={() => handleReviewDecision('VERIFIED')}
                icon={FileCheck2}
              >
                Approve Match
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
