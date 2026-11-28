import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  Plus,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Users,
  UsersRound,
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext.jsx';
import { useDashboardStore } from '../../store/useDashboardStore.js';
import { courseService } from '../../services/courseService.js';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Table from '../../components/ui/Table.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  ProgressBar,
} from '../../components/ui/index.jsx';

import StatCard from '../../components/dashboard/StatCard.jsx';
import VisitorsChart from '../../components/charts/VisitorsChart.jsx';
import DeviceDonutChart from '../../components/charts/DeviceDonutChart.jsx';
import AnalyticsCharts from '../../components/charts/AnalyticsCharts.jsx';

function formatDate(val) {
  if (!val) return 'No date';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(val));
}

// ---------------------------------------------
// STUDENT DASHBOARD VIEW (Stravix format)
// ---------------------------------------------
function StudentDashboardContent({ data, userName, courses = [] }) {
  const { totals = {}, upcoming = [], recent = [], group = null } = data || {};

  return (
    <div className="space-y-7">
      {/* Top Welcome Banner + Top KPI Metrics (Matches Stravix Image 1) */}
      <div className="grid gap-5 lg:grid-cols-[1.25fr_2fr]">
        {/* Welcome Card */}
        <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#164e3f] via-[#123e32] to-[#0a2922] p-6 sm:p-7 text-white shadow-md">
          <div className="relative z-10 flex flex-col justify-between h-full">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
                <Sparkles size={13} />
                Student Workspace
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-3">
                Welcome back, {userName}!
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-emerald-100/80 leading-relaxed max-w-sm">
                Stay organized with your coursework deadlines, team submissions, and real-time completion progress.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link to="/student/assignments">
                <button className="inline-flex items-center gap-2 rounded-xl bg-white text-[#164e3f] hover:bg-emerald-50 px-4 py-2 text-xs font-bold transition shadow-sm active:scale-95">
                  View Coursework
                  <ArrowRight size={14} />
                </button>
              </Link>
              <Link to="/student/courses">
                <button className="inline-flex items-center gap-2 rounded-xl bg-emerald-700/60 hover:bg-emerald-700 text-white px-3.5 py-2 text-xs font-bold transition shadow-sm border border-emerald-500/30">
                  <BookOpen size={13} />
                  My Courses
                </button>
              </Link>
            </div>
          </div>
          {/* Subtle curved background pattern */}
          <div className="absolute -right-10 -bottom-10 h-48 w-48 rounded-full bg-emerald-500/10 pointer-events-none blur-xl" />
        </div>

        {/* 3 Top Quick Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Assigned Coursework"
            value={totals.assigned ?? 0}
            detail="Eligible course tasks"
            icon={BookOpen}
            tone="forest"
            trend="+2 new"
          />
          <StatCard
            label="Completed Targets"
            value={totals.confirmed ?? 0}
            detail="Confirmed submissions"
            icon={CheckCircle2}
            tone="success"
            trend={`${totals.completionPercent ?? 0}%`}
          />
          <StatCard
            label="Pending Action"
            value={totals.pending ?? 0}
            detail="Awaiting your response"
            icon={Clock}
            tone="warning"
          />
        </div>
      </div>

      {/* Enrolled Courses Cards Section */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-[#0f2922] dark:text-white tracking-tight flex items-center gap-2">
              <BookOpen size={18} className="text-[#164e3f] dark:text-emerald-400" />
              My Enrolled Courses
            </h3>
            <p className="text-xs text-[#52796f] dark:text-[#83a598]">
              Select any course to view its curriculum, specific tasks, and class members
            </p>
          </div>
          <Link
            to="/student/courses"
            className="text-xs font-bold text-[#164e3f] hover:underline dark:text-emerald-400 flex items-center gap-1"
          >
            All Courses ({courses.length})
            <ArrowRight size={13} />
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#e4ebe7] dark:border-[#1a332c] p-6 text-center text-xs text-[#52796f] dark:text-[#83a598]">
            No enrolled courses currently found.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.slice(0, 3).map((course) => (
              <Link
                key={course.id}
                to={`/student/courses/${course.id}`}
                className="group block"
              >
                <div className="h-full rounded-2xl border border-[#e4ebe7] dark:border-[#1a332c] bg-white dark:bg-[#12231e] p-5 shadow-sm transition hover:shadow-md hover:border-[#164e3f]/40 dark:hover:border-emerald-500/40 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/40 text-[#164e3f] dark:text-emerald-300">
                        {course.code}
                      </span>
                      <span className="text-[11px] font-medium text-[#52796f] dark:text-[#83a598]">
                        {course.term}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[#0f2922] dark:text-white group-hover:text-[#164e3f] dark:group-hover:text-emerald-400 transition line-clamp-1">
                      {course.name}
                    </h4>
                    <p className="text-[11px] text-[#52796f] dark:text-[#83a598] line-clamp-1">
                      Faculty: {course.professors || 'Assigned Faculty'}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#eef3f0] dark:border-[#162a24] space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#52796f] dark:text-[#83a598]">
                        {course.completed_assignments ?? 0} of {course.total_assignments ?? 0} Completed
                      </span>
                      <span className="font-bold text-[#164e3f] dark:text-emerald-400">
                        {course.completion_rate ?? 0}%
                      </span>
                    </div>
                    <ProgressBar value={course.completion_rate ?? 0} max={100} size="sm" tone="forest" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Coursework Activity Bar Chart & Submission Distribution Donut */}
      <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <VisitorsChart data={useDashboardStore.getState().visitorsData} totals={totals} />
        <DeviceDonutChart data={useDashboardStore.getState().deviceData} />
      </div>

      {/* Progress & Team Group Section */}
      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <Card
          title="Coursework Completion Progress"
          subtitle="Real-time completion percentage based on eligible coursework"
          icon={TrendingUp}
          rounded="3xl"
        >
          <div className="mt-4">
            <ProgressBar
              value={totals.completionPercent ?? 0}
              label="Overall Coursework Completion"
            />
          </div>

          <div className="mt-7 grid grid-cols-2 gap-4 border-t border-[#e4ebe7] dark:border-[#1a332c] pt-6">
            <div className="rounded-2xl bg-[#f4f7f5] dark:bg-[#152722] p-4.5">
              <span className="text-2xl font-black text-[#0f2922] dark:text-white">
                {totals.individualConfirmed ?? 0}
              </span>
              <p className="mt-1 text-xs font-semibold text-[#52796f] dark:text-[#83a598]">
                Individual Confirmations
              </p>
            </div>
            <div className="rounded-2xl bg-[#f4f7f5] dark:bg-[#152722] p-4.5">
              <span className="text-2xl font-black text-[#0f2922] dark:text-white">
                {totals.groupSubmitted ?? 0}
              </span>
              <p className="mt-1 text-xs font-semibold text-[#52796f] dark:text-[#83a598]">
                Group Submissions
              </p>
            </div>
          </div>
        </Card>

        {/* My Group Card */}
        <Card
          title="Collaboration Group"
          subtitle="Team workspace and peer coordination"
          icon={UsersRound}
          rounded="3xl"
        >
          {group ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/50 p-4.5">
                <div className="flex items-center justify-between">
                  <span className="text-base font-bold text-[#0f2922] dark:text-emerald-200">
                    {group.name}
                  </span>
                  <Badge tone="success" size="sm" dot>
                    {group.active_member_count} Members
                  </Badge>
                </div>
                <p className="mt-1.5 text-xs text-[#52796f] dark:text-emerald-400">
                  Led by <strong>{group.leader_name}</strong>
                </p>
              </div>

              <Link to="/student/group" className="block w-full">
                <Button variant="primary" className="w-full" icon={ArrowRight} iconPosition="right">
                  Open Group Hub
                </Button>
              </Link>
            </div>
          ) : (
            <EmptyState
              title="No Group Assigned"
              description="You have not joined a study group yet. Create or join one to collaborate on team assignments."
              action={
                <Link to="/student/group">
                  <Button variant="primary" size="sm">
                    Open Group Hub
                  </Button>
                </Link>
              }
            />
          )}
        </Card>
      </div>

      {/* Recent Coursework & Upcoming Deadlines */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Recent Assignments"
          subtitle="Your latest enrolled coursework"
          icon={BookOpen}
          rounded="3xl"
          action={
            <Link to="/student/assignments">
              <Button variant="ghost" size="xs">
                View all
              </Button>
            </Link>
          }
        >
          {recent.length === 0 ? (
            <EmptyState
              title="No assignments yet"
              description="Your enrolled assignments will appear here."
            />
          ) : (
            <Table
              columns={[
                {
                  key: 'title',
                  label: 'Assignment',
                  render: (row) => (
                    <div>
                      <p className="font-semibold text-[#0f2922] dark:text-white truncate max-w-[200px]">
                        {row.title}
                      </p>
                      <p className="text-[11px] text-[#52796f] dark:text-[#83a598]">
                        {row.audience_type === 'ALL_STUDENTS' ? 'All Students' : 'Selected Groups'}
                      </p>
                    </div>
                  ),
                },
                {
                  key: 'due_at',
                  label: 'Due Date',
                  render: (row) => (
                    <span className="text-xs font-medium text-[#52796f] dark:text-slate-300">
                      {formatDate(row.due_at)}
                    </span>
                  ),
                },
                {
                  key: 'action',
                  label: '',
                  align: 'right',
                  render: (row) => (
                    <Link to={`/student/assignments/${row.id}`}>
                      <Button variant="secondary" size="xs">
                        Open
                      </Button>
                    </Link>
                  ),
                },
              ]}
              rows={recent}
            />
          )}
        </Card>

        {/* Upcoming Deadlines */}
        <Card
          title="Upcoming Deadlines"
          subtitle="Submissions closing soon"
          icon={Calendar}
          rounded="3xl"
        >
          {upcoming.length === 0 ? (
            <EmptyState
              title="No upcoming deadlines"
              description="You're all caught up! No pending coursework deadlines."
            />
          ) : (
            <div className="divide-y divide-[#eef3f0] dark:divide-[#162a24]">
              {upcoming.map((item) => (
                <Link
                  key={item.id}
                  to={`/student/assignments/${item.id}`}
                  className="flex items-center justify-between p-3.5 rounded-xl hover:bg-[#eef5f1] dark:hover:bg-[#152722] transition group"
                >
                  <div className="min-w-0 pr-3">
                    <p className="text-sm font-semibold text-[#0f2922] dark:text-white truncate group-hover:text-emerald-700 transition">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#52796f] dark:text-[#83a598]">
                      Due: {formatDate(item.due_at)}
                    </p>
                  </div>
                  <Badge tone="warning" size="sm">
                    Action required
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------
// ADMIN DASHBOARD VIEW (Stravix format)
// ---------------------------------------------
function AdminDashboardContent({ data, analyticsData, analyticsLoading, userName, courses = [] }) {
  const { metrics = {}, recent = [], upcoming = [], groups = [] } = data || {};

  return (
    <div className="space-y-7">
      {/* Top Welcome Banner + Top KPI Metrics (Matches Stravix Image 1) */}
      <div className="grid gap-5 lg:grid-cols-[1.25fr_2fr]">
        {/* Welcome Card */}
        <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#164e3f] via-[#123e32] to-[#0a2922] p-6 sm:p-7 text-white shadow-md">
          <div className="relative z-10 flex flex-col justify-between h-full">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
                <Sparkles size={13} />
                Professor Studio
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-3">
                Welcome back, {userName}!
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-emerald-100/80 leading-relaxed max-w-sm">
                Track assignments, verify Dropbox uploads, review group declarations, and monitor class completion rates in real-time.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link to="/admin/assignments/new">
                <button className="inline-flex items-center gap-2 rounded-xl bg-white text-[#164e3f] hover:bg-emerald-50 px-4 py-2 text-xs font-bold transition shadow-sm active:scale-95">
                  <Plus size={14} />
                  New Assignment
                </button>
              </Link>
              <Link to="/admin/courses">
                <button className="inline-flex items-center gap-2 rounded-xl bg-emerald-700/60 hover:bg-emerald-700 text-white px-3.5 py-2 text-xs font-bold transition shadow-sm border border-emerald-500/30">
                  <BookOpen size={13} />
                  My Courses
                </button>
              </Link>
            </div>
          </div>
          <div className="absolute -right-10 -bottom-10 h-48 w-48 rounded-full bg-emerald-500/10 pointer-events-none blur-xl" />
        </div>

        {/* 3 Top Quick Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Published Units"
            value={metrics.publishedAssignments ?? 0}
            detail="Active coursework"
            icon={BookOpen}
            tone="forest"
            trend="+12%"
          />
          <StatCard
            label="Target Recipients"
            value={metrics.recipients ?? 0}
            detail="Enrolled students"
            icon={Users}
            tone="success"
            trend="Active"
          />
          <StatCard
            label="Completion Rate"
            value={`${metrics.completionRate ?? 0}%`}
            detail={`${metrics.completedTargets ?? 0} finished targets`}
            icon={CheckCircle2}
            tone="forest"
            trend="+5.4%"
          />
        </div>
      </div>

      {/* Teaching Courses Cards Section */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-[#0f2922] dark:text-white tracking-tight flex items-center gap-2">
              <BookOpen size={18} className="text-[#164e3f] dark:text-emerald-400" />
              Active Teaching Courses
            </h3>
            <p className="text-xs text-[#52796f] dark:text-[#83a598]">
              Monitor enrollment, assignments, and class-level submission rates
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/admin/courses"
              className="text-xs font-bold text-[#164e3f] hover:underline dark:text-emerald-400 flex items-center gap-1"
            >
              All Courses ({courses.length})
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        {courses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#e4ebe7] dark:border-[#1a332c] p-6 text-center text-xs text-[#52796f] dark:text-[#83a598]">
            No courses found. Create your first course to begin managing coursework.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.slice(0, 3).map((course) => (
              <Link
                key={course.id}
                to={`/admin/courses/${course.id}`}
                className="group block"
              >
                <div className="h-full rounded-2xl border border-[#e4ebe7] dark:border-[#1a332c] bg-white dark:bg-[#12231e] p-5 shadow-sm transition hover:shadow-md hover:border-[#164e3f]/40 dark:hover:border-emerald-500/40 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/40 text-[#164e3f] dark:text-emerald-300">
                        {course.code}
                      </span>
                      <span className="text-[11px] font-medium text-[#52796f] dark:text-[#83a598]">
                        {course.term}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[#0f2922] dark:text-white group-hover:text-[#164e3f] dark:group-hover:text-emerald-400 transition line-clamp-1">
                      {course.name}
                    </h4>
                    <div className="flex items-center gap-3 text-[11px] text-[#52796f] dark:text-[#83a598]">
                      <span className="flex items-center gap-1">
                        <Users size={12} /> {course.enrolled_students_count ?? 0} Students
                      </span>
                      <span className="flex items-center gap-1">
                        <BookOpen size={12} /> {course.published_assignments_count ?? course.assignment_count ?? 0} Tasks
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#eef3f0] dark:border-[#162a24] space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#52796f] dark:text-[#83a598]">Submission Rate</span>
                      <span className="font-bold text-[#164e3f] dark:text-emerald-400">
                        {course.submission_rate ?? 0}%
                      </span>
                    </div>
                    <ProgressBar value={course.submission_rate ?? 0} max={100} size="sm" tone="forest" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Coursework Activity Bar Chart & Submission Distribution Donut */}
      <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <VisitorsChart data={useDashboardStore.getState().visitorsData} totals={metrics} />
        <DeviceDonutChart data={useDashboardStore.getState().deviceData} />
      </div>

      {/* Integrated Full Analytics Section */}
      <div className="rounded-[28px] border border-[#e4ebe7] dark:border-[#1a332c] bg-white/70 dark:bg-[#101c18]/80 p-6 sm:p-8">
        <AnalyticsCharts
          analyticsData={analyticsData}
          isLoading={analyticsLoading}
        />
      </div>

      {/* Recent Assignments & Upcoming Deadlines */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Recent Assignments"
          subtitle="Coursework created and published"
          icon={BookOpen}
          rounded="3xl"
          action={
            <Link to="/admin/assignments">
              <Button variant="ghost" size="xs">
                View all
              </Button>
            </Link>
          }
        >
          {recent.length === 0 ? (
            <EmptyState
              title="No assignments created yet"
              description="Create an assignment to begin tracking student coursework."
              action={
                <Link to="/admin/assignments/new">
                  <Button variant="primary" size="sm" icon={Plus}>
                    Create Assignment
                  </Button>
                </Link>
              }
            />
          ) : (
            <Table
              columns={[
                {
                  key: 'title',
                  label: 'Assignment',
                  render: (row) => (
                    <div>
                      <p className="font-semibold text-[#0f2922] dark:text-white truncate max-w-[200px]">
                        {row.title}
                      </p>
                      <p className="text-[11px] text-[#52796f] dark:text-[#83a598]">
                        {row.audience_type === 'ALL_STUDENTS' ? 'All students' : 'Selected groups'}
                      </p>
                    </div>
                  ),
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (row) => (
                    <Badge
                      tone={row.status === 'PUBLISHED' ? 'success' : 'neutral'}
                      size="sm"
                      dot
                    >
                      {row.status}
                    </Badge>
                  ),
                },
                {
                  key: 'due_at',
                  label: 'Deadline',
                  render: (row) => (
                    <span className="text-xs text-[#52796f] dark:text-slate-300">
                      {formatDate(row.due_at)}
                    </span>
                  ),
                },
                {
                  key: 'action',
                  label: '',
                  align: 'right',
                  render: (row) => (
                    <Link to={`/admin/assignments/${row.id}`}>
                      <Button variant="secondary" size="xs">
                        Details
                      </Button>
                    </Link>
                  ),
                },
              ]}
              rows={recent}
            />
          )}
        </Card>

        {/* Upcoming Deadlines */}
        <Card
          title="Upcoming Deadlines"
          subtitle="Assignments due in the coming days"
          icon={Calendar}
          rounded="3xl"
        >
          {upcoming.length === 0 ? (
            <EmptyState
              title="No upcoming deadlines"
              description="All published assignments are past due or none are currently scheduled."
            />
          ) : (
            <div className="divide-y divide-[#eef3f0] dark:divide-[#162a24]">
              {upcoming.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3.5 rounded-xl hover:bg-[#eef5f1] dark:hover:bg-[#152722] transition"
                >
                  <div className="min-w-0 pr-3">
                    <p className="text-sm font-semibold text-[#0f2922] dark:text-white truncate">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#52796f] dark:text-[#83a598]">
                      Due: {formatDate(item.due_at)}
                    </p>
                  </div>
                  <Badge tone="warning" size="sm">
                    {item.audience_type === 'ALL_STUDENTS' ? 'All Students' : 'Group Target'}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Group-wise Submission Overview Table */}
      <Card
        title="Group-wise Submission Overview"
        subtitle="Group declarations and individual acknowledgments track progress separately"
        icon={UsersRound}
        rounded="3xl"
        action={
          <Link to="/admin/tracker">
            <Button variant="ghost" size="xs" icon={ArrowRight} iconPosition="right">
              Open Full Tracker
            </Button>
          </Link>
        }
      >
        {groups.length === 0 ? (
          <EmptyState
            title="No group assignments recorded"
            description="Team declarations will appear here once group-targeted assignments are published."
          />
        ) : (
          <Table
            columns={[
              {
                key: 'group_name',
                label: 'Group & Coursework',
                render: (row) => (
                  <div>
                    <span className="font-bold text-[#0f2922] dark:text-white">
                      {row.group_name}
                    </span>
                    <p className="text-xs text-[#52796f] dark:text-[#83a598] truncate max-w-[240px]">
                      {row.title}
                    </p>
                  </div>
                ),
              },
              {
                key: 'eligible_members',
                label: 'Eligible Members',
                render: (row) => (
                  <span className="text-xs font-semibold text-[#0f2922] dark:text-slate-200">
                    {row.eligible_members} students
                  </span>
                ),
              },
              {
                key: 'individual_confirmations',
                label: 'Individual Confirmations',
                render: (row) => (
                  <span className="text-xs font-medium text-[#52796f] dark:text-slate-300">
                    {row.individual_confirmations} confirmed
                  </span>
                ),
              },
              {
                key: 'group_submitted',
                label: 'Team Submission',
                render: (row) => (
                  <Badge
                    tone={row.group_submitted ? 'success' : 'warning'}
                    dot
                    size="sm"
                  >
                    {row.group_submitted ? 'Submitted' : 'Pending Team Action'}
                  </Badge>
                ),
              },
            ]}
            rows={groups}
          />
        )}
      </Card>
    </div>
  );
}

// ---------------------------------------------
// MAIN DASHBOARD COMPONENT
// ---------------------------------------------
export default function RoleDashboard({ role }) {
  const { user } = useAuth();
  const {
    loading,
    analyticsLoading,
    error,
    dashboardData,
    analyticsData,
    loadAll,
  } = useDashboardStore();

  const isAdmin = role === 'ADMIN';

  useEffect(() => {
    loadAll(role);
  }, [role, loadAll]);

  const firstName = user?.full_name?.split(' ')[0] || (isAdmin ? 'Professor' : 'Student');

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300 pb-10">
      {/* Top Header bar with Refresh button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#e4ebe7] dark:border-[#1a332c] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0f2922] dark:text-white">
            Dashboard
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#52796f] dark:text-[#83a598]">
            {isAdmin
              ? 'Complete overview of course targets, submission tracker, and student activity.'
              : 'Keep track of your coursework assignments, group projects, and deadlines.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            icon={RefreshCw}
            loading={loading}
            onClick={() => loadAll(role)}
            title="Refresh dashboard data"
          >
            Refresh
          </Button>
          {isAdmin ? (
            <Link to="/admin/assignments/new">
              <Button variant="primary" size="sm" icon={Plus}>
                New Assignment
              </Button>
            </Link>
          ) : (
            <Link to="/student/assignments">
              <Button variant="primary" size="sm" icon={BookOpen}>
                My Assignments
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      {error ? (
        <Card rounded="3xl">
          <ErrorState
            title="Failed to Load Dashboard"
            description={error}
            action={
              <Button variant="primary" size="sm" onClick={() => loadAll(role)}>
                Retry Loading
              </Button>
            }
          />
        </Card>
      ) : loading && !dashboardData ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <LoadingSkeleton className="h-32" />
            <LoadingSkeleton className="h-32" />
            <LoadingSkeleton className="h-32" />
            <LoadingSkeleton className="h-32" />
          </div>
          <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
            <LoadingSkeleton className="h-80" />
            <LoadingSkeleton className="h-80" />
          </div>
        </div>
      ) : isAdmin ? (
        <AdminDashboardContent
          data={dashboardData}
          analyticsData={analyticsData}
          analyticsLoading={analyticsLoading}
          userName={firstName}
        />
      ) : (
        <StudentDashboardContent
          data={dashboardData}
          userName={firstName}
        />
      )}
    </div>
  );
}
