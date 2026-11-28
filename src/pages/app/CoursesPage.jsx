import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Plus,
  RefreshCw,
  Search,
  Users,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { courseService } from '../../services/courseService.js';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import { LoadingSkeleton, EmptyState, ErrorState, ProgressBar } from '../../components/ui/index.jsx';

export default function CoursesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isProfessor = user?.role === 'ADMIN';

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Create course modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({ code: '', name: '', term: 'Spring 2027', description: '' });
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState(null);

  const loadCourses = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await courseService.list();
      setCourses(data.courses || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setCreateLoading(true);
    setCreateError(null);
    try {
      const newCourse = await courseService.create(formData);
      setShowCreateModal(false);
      setFormData({ code: '', name: '', term: 'Spring 2027', description: '' });
      await loadCourses();
      navigate(`/admin/courses/${newCourse.course.id}`);
    } catch (err) {
      setCreateError(err.response?.data?.message || err.message || 'Failed to create course.');
    } finally {
      setCreateLoading(false);
    }
  };

  const filteredCourses = courses.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.description && c.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const basePath = isProfessor ? '/admin' : '/student';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#0f2922] dark:text-white tracking-tight">
            {isProfessor ? 'Teaching Courses' : 'My Enrolled Courses'}
          </h1>
          <p className="text-xs sm:text-sm text-[#52796f] dark:text-[#83a598] mt-1">
            {isProfessor
              ? 'Manage your active academic courses, rosters, assignments, and submission tracking.'
              : 'Browse your active curriculum, review upcoming coursework, and monitor completion progress.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadCourses}
            title="Refresh"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e4ebe7] dark:border-[#1a332c] bg-white dark:bg-[#12231e] text-[#52796f] hover:text-[#164e3f] dark:text-[#83a598] transition"
          >
            <RefreshCw size={15} />
          </button>
          {isProfessor && (
            <Button size="sm" icon={Plus} onClick={() => setShowCreateModal(true)}>
              New Course
            </Button>
          )}
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search size={14} className="absolute left-3.5 top-3 text-[#52796f] dark:text-[#83a598]" />
          <input
            type="text"
            placeholder="Search by course code or title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-[#e4ebe7] dark:border-[#1a332c] bg-white dark:bg-[#12231e] py-2 pl-9 pr-4 text-xs text-[#0f2922] dark:text-white placeholder-[#52796f]/60 dark:placeholder-[#83a598]/60 focus:outline-none focus:ring-2 focus:ring-[#164e3f]/20 dark:focus:ring-emerald-500/20"
          />
        </div>
      </div>

      {/* Course Cards Grid */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <LoadingSkeleton className="h-48 rounded-2xl" />
          <LoadingSkeleton className="h-48 rounded-2xl" />
          <LoadingSkeleton className="h-48 rounded-2xl" />
        </div>
      ) : error ? (
        <ErrorState title="Failed to load courses" message={error} onRetry={loadCourses} />
      ) : filteredCourses.length === 0 ? (
        <EmptyState
          title="No courses found"
          message={
            searchQuery
              ? 'No courses match your search criteria.'
              : isProfessor
              ? 'You have not created any courses yet.'
              : 'You are not enrolled in any courses currently.'
          }
          action={
            isProfessor ? (
              <Button size="sm" icon={Plus} onClick={() => setShowCreateModal(true)}>
                Create First Course
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => {
            return (
              <Link
                key={course.id}
                to={`${basePath}/courses/${course.id}`}
                className="group block"
              >
                <div className="h-full rounded-2xl border border-[#e4ebe7] dark:border-[#1a332c] bg-white dark:bg-[#12231e] p-6 shadow-sm transition hover:shadow-md hover:border-[#164e3f]/40 dark:hover:border-emerald-500/40 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/40 text-[#164e3f] dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900/40">
                        {course.code}
                      </span>
                      <span className="text-[11px] font-medium text-[#52796f] dark:text-[#83a598]">
                        {course.term}
                      </span>
                    </div>

                    <h2 className="text-base font-bold text-[#0f2922] dark:text-white group-hover:text-[#164e3f] dark:group-hover:text-emerald-400 transition line-clamp-1">
                      {course.name}
                    </h2>

                    <p className="text-xs text-[#52796f] dark:text-[#83a598] line-clamp-2 leading-relaxed">
                      {course.description || 'Comprehensive curriculum with assignments, group work, and submission tracking.'}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#eef3f0] dark:border-[#162a24] space-y-3">
                    {isProfessor ? (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#52796f] dark:text-[#83a598] flex items-center gap-1.5">
                          <Users size={14} />
                          {course.enrolled_students_count ?? 0} Students
                        </span>
                        <span className="text-[#52796f] dark:text-[#83a598] flex items-center gap-1.5">
                          <BookOpen size={14} />
                          {course.published_assignments_count ?? course.assignment_count ?? 0} Tasks
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#52796f] dark:text-[#83a598]">
                            Completion ({course.completed_assignments ?? 0}/{course.total_assignments ?? 0})
                          </span>
                          <span className="font-bold text-[#164e3f] dark:text-emerald-400">
                            {course.completion_rate ?? 0}%
                          </span>
                        </div>
                        <ProgressBar value={course.completion_rate ?? 0} max={100} size="sm" tone="forest" />
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1 text-xs font-bold text-[#164e3f] dark:text-emerald-400">
                      <span>View Course</span>
                      <ChevronRight size={15} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Create Course Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#12231e] p-6 shadow-2xl border border-[#e4ebe7] dark:border-[#1a332c] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0f2922] dark:text-white flex items-center gap-2">
                <BookOpen size={18} className="text-[#164e3f] dark:text-emerald-400" />
                Create New Academic Course
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-xs text-[#52796f] hover:text-[#0f2922] dark:text-[#83a598] dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            {createError && (
              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 p-3 text-xs text-rose-700 dark:text-rose-300">
                {createError}
              </div>
            )}

            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0f2922] dark:text-white mb-1.5">
                  Course Code
                </label>
                <input
                  type="text"
                  placeholder="e.g. CS-202, SE-301"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  required
                  className="w-full rounded-xl border border-[#e4ebe7] dark:border-[#1a332c] bg-white dark:bg-[#0c1613] px-3.5 py-2.5 text-xs text-[#0f2922] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#164e3f]/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0f2922] dark:text-white mb-1.5">
                  Course Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Advanced Distributed Systems"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="w-full rounded-xl border border-[#e4ebe7] dark:border-[#1a332c] bg-white dark:bg-[#0c1613] px-3.5 py-2.5 text-xs text-[#0f2922] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#164e3f]/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0f2922] dark:text-white mb-1.5">
                  Academic Term
                </label>
                <input
                  type="text"
                  placeholder="e.g. Spring 2027"
                  value={formData.term}
                  onChange={(e) => setFormData({ ...formData, term: e.target.value })}
                  required
                  className="w-full rounded-xl border border-[#e4ebe7] dark:border-[#1a332c] bg-white dark:bg-[#0c1613] px-3.5 py-2.5 text-xs text-[#0f2922] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#164e3f]/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0f2922] dark:text-white mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Course objectives, curriculum summary..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full rounded-xl border border-[#e4ebe7] dark:border-[#1a332c] bg-white dark:bg-[#0c1613] px-3.5 py-2.5 text-xs text-[#0f2922] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#164e3f]/20"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" loading={createLoading}>
                  Create Course
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
