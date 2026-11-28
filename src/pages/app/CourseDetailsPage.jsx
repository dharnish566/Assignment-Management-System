import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Plus,
  RefreshCw,
  Search,
  UserCheck,
  UserPlus,
  Users,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { courseService } from '../../services/courseService.js';
import { assignmentService } from '../../services/assignmentService.js';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import { LoadingSkeleton, EmptyState, ErrorState, ProgressBar } from '../../components/ui/index.jsx';

function formatDate(val) {
  if (!val) return 'No date';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(val));
}

export default function CourseDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isProfessor = user?.role === 'ADMIN';

  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [roster, setRoster] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('assignments');

  // Enrollment modal state (for professors)
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [enrollIdentifier, setEnrollIdentifier] = useState('');
  const [enrollLoading, setEnrollLoading] = useState(false);
  const [enrollError, setEnrollError] = useState(null);
  const [enrollSuccess, setEnrollSuccess] = useState(null);

  // Search filter for assignments or roster
  const [searchQuery, setSearchQuery] = useState('');

  const loadCourseData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [courseData, assignmentsData] = await Promise.all([
        courseService.getById(id),
        assignmentService.list({ courseId: id }),
      ]);
      setCourse(courseData.course);
      setAssignments(assignmentsData.assignments || []);

      if (isProfessor) {
        try {
          const rosterData = await courseService.getRoster(id);
          setRoster(rosterData.roster || []);
        } catch {
          // If roster fetch fails or not accessible
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load course details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadCourseData();
  }, [id, isProfessor]);

  const handleEnrollStudent = async (e) => {
    e.preventDefault();
    if (!enrollIdentifier.trim()) return;
    setEnrollLoading(true);
    setEnrollError(null);
    setEnrollSuccess(null);
    try {
      await courseService.enroll(id, { identifier: enrollIdentifier.trim() });
      setEnrollSuccess(`Successfully enrolled student into ${course?.code}!`);
      setEnrollIdentifier('');
      // Reload roster
      const rosterData = await courseService.getRoster(id);
      setRoster(rosterData.roster || []);
      setTimeout(() => {
        setShowEnrollModal(false);
        setEnrollSuccess(null);
      }, 1500);
    } catch (err) {
      setEnrollError(err.response?.data?.message || err.message || 'Failed to enroll student.');
    } finally {
      setEnrollLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-48 w-full rounded-2xl" />
        <div className="grid gap-4 sm:grid-cols-3">
          <LoadingSkeleton className="h-28 rounded-2xl" />
          <LoadingSkeleton className="h-28 rounded-2xl" />
          <LoadingSkeleton className="h-28 rounded-2xl" />
        </div>
        <LoadingSkeleton className="h-80 w-full rounded-2xl" />
      </div>
    );
  }

  if (error || !course) {
    return (
      <ErrorState
        title="Could not load course"
        message={error || 'Course not found or access denied.'}
        onRetry={loadCourseData}
      />
    );
  }

  const filteredAssignments = assignments.filter((a) =>
    a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (a.description && a.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredRoster = roster.filter((s) =>
    s.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.student_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const basePath = isProfessor ? '/admin' : '/student';

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={() => navigate(basePath)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#52796f] hover:text-[#164e3f] dark:text-[#83a598] dark:hover:text-emerald-400 transition"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>
        <div className="flex items-center gap-2.5">
          <button
            onClick={loadCourseData}
            title="Refresh"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e4ebe7] dark:border-[#1a332c] bg-white dark:bg-[#12231e] text-[#52796f] hover:text-[#164e3f] dark:text-[#83a598] transition"
          >
            <RefreshCw size={15} />
          </button>
          {isProfessor && (
            <>
              <Button
                variant="outline"
                size="sm"
                icon={UserPlus}
                onClick={() => setShowEnrollModal(true)}
              >
                Enroll Student
              </Button>
              <Link to={`/admin/assignments/new?courseId=${course.id}`}>
                <Button size="sm" icon={Plus}>
                  New Assignment
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Course Hero Banner */}
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#164e3f] via-[#123e32] to-[#0a2922] p-6 sm:p-8 text-white shadow-md">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                {course.code}
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-emerald-100">
                {course.term}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {course.name}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
              {course.description || 'Welcome to this course curriculum. Check published assignments and track your submission status.'}
            </p>
          </div>

          <div className="flex md:flex-col items-center md:items-end justify-between border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-8 gap-4">
            <div className="text-left md:text-right">
              <span className="block text-[11px] uppercase tracking-wider text-emerald-300/70 font-semibold">
                Faculty
              </span>
              <span className="text-sm font-bold text-white">
                {Array.isArray(course.professors) && course.professors.length > 0
                  ? course.professors.map((p) => p.full_name).join(', ')
                  : 'Assigned Faculty'}
              </span>
            </div>
            <div className="text-left md:text-right">
              <span className="block text-[11px] uppercase tracking-wider text-emerald-300/70 font-semibold">
                Cohort Size
              </span>
              <span className="text-base font-extrabold text-emerald-200">
                {course.enrolled_students_count ?? 0} Students
              </span>
            </div>
          </div>
        </div>
        <div className="absolute -right-12 -bottom-12 h-56 w-56 rounded-full bg-emerald-400/10 pointer-events-none blur-2xl" />
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center justify-between border-b border-[#e4ebe7] dark:border-[#1a332c] pb-1">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('assignments')}
            className={`pb-2.5 px-3 text-sm font-bold transition relative ${
              activeTab === 'assignments'
                ? 'text-[#164e3f] dark:text-emerald-400'
                : 'text-[#52796f] dark:text-[#83a598] hover:text-[#164e3f]'
            }`}
          >
            Assignments ({assignments.length})
            {activeTab === 'assignments' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#164e3f] dark:bg-emerald-400 rounded-full" />
            )}
          </button>
          {isProfessor && (
            <button
              onClick={() => setActiveTab('roster')}
              className={`pb-2.5 px-3 text-sm font-bold transition relative ${
                activeTab === 'roster'
                  ? 'text-[#164e3f] dark:text-emerald-400'
                  : 'text-[#52796f] dark:text-[#83a598] hover:text-[#164e3f]'
              }`}
            >
              Class Roster ({roster.length})
              {activeTab === 'roster' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#164e3f] dark:bg-emerald-400 rounded-full" />
              )}
            </button>
          )}
        </div>

        {/* Search Input */}
        <div className="relative w-48 sm:w-64">
          <Search size={14} className="absolute left-3 top-2.5 text-[#52796f] dark:text-[#83a598]" />
          <input
            type="text"
            placeholder={activeTab === 'assignments' ? 'Search assignments...' : 'Search students...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-[#e4ebe7] dark:border-[#1a332c] bg-white dark:bg-[#12231e] py-1.5 pl-8 pr-3 text-xs text-[#0f2922] dark:text-white placeholder-[#52796f]/60 dark:placeholder-[#83a598]/60 focus:outline-none focus:ring-2 focus:ring-[#164e3f]/20 dark:focus:ring-emerald-500/20"
          />
        </div>
      </div>

      {/* Tab 1: Assignments */}
      {activeTab === 'assignments' && (
        <div className="space-y-4">
          {filteredAssignments.length === 0 ? (
            <EmptyState
              title="No assignments found"
              message={
                searchQuery
                  ? 'No assignments matched your search filter.'
                  : 'There are no assignments published for this course yet.'
              }
              action={
                isProfessor ? (
                  <Link to={`/admin/assignments/new?courseId=${course.id}`}>
                    <Button size="sm" icon={Plus}>
                      Create Assignment
                    </Button>
                  </Link>
                ) : null
              }
            />
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredAssignments.map((a) => {
                const isOverdue = new Date(a.due_at).getTime() < Date.now();
                const isCompleted = a.display_status === 'COMPLETED';

                return (
                  <Link
                    key={a.id}
                    to={`${basePath}/assignments/${a.id}`}
                    className="group block"
                  >
                    <div className="h-full rounded-2xl border border-[#e4ebe7] dark:border-[#1a332c] bg-white dark:bg-[#12231e] p-5 shadow-sm transition hover:shadow-md hover:border-[#164e3f]/30 dark:hover:border-emerald-500/30 flex flex-col justify-between">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-[#52796f] dark:text-[#83a598] uppercase tracking-wider">
                            {a.audience_type === 'SELECTED_GROUPS' ? 'Group Task' : 'Individual'}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                              isCompleted
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                                : isOverdue
                                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {a.display_status || a.status}
                          </span>
                        </div>
                        <h3 className="font-bold text-sm text-[#0f2922] dark:text-white group-hover:text-[#164e3f] dark:group-hover:text-emerald-400 transition line-clamp-2">
                          {a.title}
                        </h3>
                        <p className="text-xs text-[#52796f] dark:text-[#83a598] line-clamp-2 leading-relaxed">
                          {a.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#eef3f0] dark:border-[#162a24] flex items-center justify-between text-xs text-[#52796f] dark:text-[#83a598]">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <Calendar size={13} />
                          {formatDate(a.due_at)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#164e3f] dark:text-emerald-400 font-bold group-hover:translate-x-0.5 transition-transform">
                          Details
                          <ChevronRight size={14} />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Roster (For Professors) */}
      {activeTab === 'roster' && isProfessor && (
        <Card className="overflow-hidden border border-[#e4ebe7] dark:border-[#1a332c]">
          {filteredRoster.length === 0 ? (
            <div className="p-8 text-center">
              <EmptyState
                title="No students found"
                message={
                  searchQuery
                    ? 'No enrolled students match your search.'
                    : 'No students are enrolled in this course yet.'
                }
                action={
                  <Button size="sm" icon={UserPlus} onClick={() => setShowEnrollModal(true)}>
                    Enroll First Student
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f8faf9] dark:bg-[#0c1613] text-[#52796f] dark:text-[#83a598] font-bold border-b border-[#e4ebe7] dark:border-[#1a332c]">
                  <tr>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">Student ID</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Enrolled Date</th>
                    <th className="py-3 px-4 text-center">Completed Submissions</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef3f0] dark:divide-[#162a24]">
                  {filteredRoster.map((s) => (
                    <tr
                      key={s.student_id}
                      className="hover:bg-[#f8faf9]/60 dark:hover:bg-[#142621]/40 transition"
                    >
                      <td className="py-3.5 px-4 font-semibold text-[#0f2922] dark:text-white">
                        {s.full_name}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-[#52796f] dark:text-[#83a598]">
                        {s.student_number || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-[#52796f] dark:text-[#83a598]">
                        {s.email}
                      </td>
                      <td className="py-3.5 px-4 text-[#52796f] dark:text-[#83a598]">
                        {formatDate(s.enrolled_at)}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 size={13} />
                          {s.completed_assignments_count ?? 0}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* Enroll Student Modal */}
      {showEnrollModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#12231e] p-6 shadow-2xl border border-[#e4ebe7] dark:border-[#1a332c] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0f2922] dark:text-white flex items-center gap-2">
                <UserPlus size={18} className="text-[#164e3f] dark:text-emerald-400" />
                Enroll Student in {course.code}
              </h3>
              <button
                onClick={() => setShowEnrollModal(false)}
                className="text-xs text-[#52796f] hover:text-[#0f2922] dark:text-[#83a598] dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#52796f] dark:text-[#83a598] leading-relaxed">
              Enter the student's institutional email address or student ID to enroll them into this course.
            </p>

            {enrollError && (
              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 p-3 text-xs text-rose-700 dark:text-rose-300">
                {enrollError}
              </div>
            )}

            {enrollSuccess && (
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-3 text-xs text-emerald-700 dark:text-emerald-300">
                {enrollSuccess}
              </div>
            )}

            <form onSubmit={handleEnrollStudent} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0f2922] dark:text-white mb-1.5">
                  Student Email or Student ID
                </label>
                <input
                  type="text"
                  placeholder="e.g. STU-1001 or student@joineazy.demo"
                  value={enrollIdentifier}
                  onChange={(e) => setEnrollIdentifier(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[#e4ebe7] dark:border-[#1a332c] bg-white dark:bg-[#0c1613] px-3.5 py-2.5 text-xs text-[#0f2922] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#164e3f]/20 dark:focus:ring-emerald-500/20"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowEnrollModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  loading={enrollLoading}
                >
                  Confirm Enrollment
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
