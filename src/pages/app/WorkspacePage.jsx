import { ClipboardList, UserRound, UsersRound, BarChart3, ShieldCheck, GraduationCap, Mail, IdCard, Calendar } from 'lucide-react';
import PageHeader from '../../layouts/PageHeader.jsx';
import { Card, EmptyState, Badge, Button } from '../../components/ui/index.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import ThemeToggle from '../../components/ui/ThemeToggle.jsx';

const copy = {
  group: ['My Group', 'Manage group membership and invitations in one place.', UsersRound, 'You are not in a group yet', 'Create a group or accept an invitation to get started.'],
  assignments: ['Assignments', 'Review coursework, due dates, and submission confirmations.', ClipboardList, 'No assignments to show', 'Assigned coursework will appear here when it is published.'],
  progress: ['Progress', 'Track confirmed work across your active assignments.', BarChart3, 'No progress to report', 'Your completion summary will appear once assignments are assigned.'],
  profile: ['Profile & Account Settings', 'Review your profile credentials, workspace role, and system preferences.', UserRound, 'Profile Settings', 'Your account details are securely stored.'],
  tracker: ['Submission Tracker', 'Monitor individual confirmations and group declarations.', ClipboardList, 'No submissions to track', 'Published assignments will appear here with live submission status.'],
  analytics: ['Analytics', 'Understand assignment completion and submission performance.', BarChart3, 'No analytics available yet', 'Analytics will populate from real assignment and submission data.'],
};

function initials(name) {
  return name ? name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase() : 'U';
}

export default function WorkspacePage({ type }) {
  const { user } = useAuth();
  const [title, description, Icon, emptyTitle, emptyDescription] = copy[type] || copy.profile;
  const isAdmin = user?.role === 'ADMIN';

  if (type === 'profile') {
    return (
      <div className="space-y-6 sm:space-y-7 animate-in fade-in duration-300 pb-16">
        <PageHeader title={title} description={description} />

        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          {/* Profile Card */}
          <div className="rounded-[28px] border border-[#e4ebe7] dark:border-[#1a332c] bg-white dark:bg-[#12211d] p-6 text-center shadow-sm flex flex-col items-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-tr from-[#164e3f] to-[#10b981] text-2xl font-black text-white shadow-md shadow-emerald-950/20">
              {initials(user?.full_name)}
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#0f2922] dark:text-white">
              {user?.full_name || 'Academic User'}
            </h2>
            <p className="text-xs text-[#52796f] dark:text-[#83a598] mt-0.5">
              {user?.email}
            </p>
            <div className="mt-3">
              <Badge tone="success" size="sm" dot>
                {isAdmin ? 'Professor Account' : 'Student Account'}
              </Badge>
            </div>

            <div className="mt-6 w-full pt-6 border-t border-[#e4ebe7] dark:border-[#1a332c] space-y-3 text-left text-xs">
              <div className="flex items-center justify-between text-[#52796f]">
                <span>Status</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">Active</span>
              </div>
              <div className="flex items-center justify-between text-[#52796f]">
                <span>Theme Mode</span>
                <ThemeToggle showLabel />
              </div>
            </div>
          </div>

          {/* Account Details Details Card */}
          <Card
            title="Academic Profile Credentials"
            subtitle="Verified identity parameters registered in Joineazy"
            icon={UserRound}
            rounded="3xl"
          >
            <dl className="grid gap-5 sm:grid-cols-2 text-xs">
              <div className="rounded-2xl bg-[#f4f7f5] dark:bg-[#152722] p-4">
                <dt className="text-[#52796f] flex items-center gap-1.5 font-bold">
                  <UserRound size={14} /> Full Name
                </dt>
                <dd className="mt-1 text-sm font-bold text-[#0f2922] dark:text-white">
                  {user?.full_name || '—'}
                </dd>
              </div>

              <div className="rounded-2xl bg-[#f4f7f5] dark:bg-[#152722] p-4">
                <dt className="text-[#52796f] flex items-center gap-1.5 font-bold">
                  <Mail size={14} /> Email Address
                </dt>
                <dd className="mt-1 text-sm font-bold text-[#0f2922] dark:text-white">
                  {user?.email || '—'}
                </dd>
              </div>

              <div className="rounded-2xl bg-[#f4f7f5] dark:bg-[#152722] p-4">
                <dt className="text-[#52796f] flex items-center gap-1.5 font-bold">
                  <IdCard size={14} /> Student / Faculty ID
                </dt>
                <dd className="mt-1 text-sm font-bold text-[#0f2922] dark:text-white font-mono">
                  {user?.college_student_id || 'FACULTY-001'}
                </dd>
              </div>

              <div className="rounded-2xl bg-[#f4f7f5] dark:bg-[#152722] p-4">
                <dt className="text-[#52796f] flex items-center gap-1.5 font-bold">
                  <ShieldCheck size={14} /> Access Role
                </dt>
                <dd className="mt-1 text-sm font-bold text-[#0f2922] dark:text-white">
                  {isAdmin ? 'Professor / Instructor' : 'Enrolled Student'}
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-7 animate-in fade-in duration-300 pb-16">
      <PageHeader title={title} description={description} />
      <Card rounded="3xl">
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </Card>
    </div>
  );
}
