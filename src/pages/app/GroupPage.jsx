import { MailPlus, UserMinus, UsersRound, Users, Shield, Sparkles, UserCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import PageHeader from '../../layouts/PageHeader.jsx';
import InviteMemberDialog from './InviteMemberDialog.jsx';
import {
  Badge,
  Button,
  Card,
  ConfirmationDialog,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '../../components/ui/index.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import { groupService } from '../../services/groupService.js';
import { useAuth } from '../../context/AuthContext.jsx';

function initials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function GroupPage() {
  const { user } = useAuth();
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setGroup((await groupService.getMine()).group);
    } catch (requestError) {
      setError(
        requestError.response?.data?.error?.message ??
          'Unable to load your group information.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function removeMember() {
    try {
      await groupService.removeMember(group.id, removeTarget.student_id);
      toast.success('Member removed from the group.');
      setRemoveTarget(null);
      load();
    } catch (requestError) {
      toast.error(
        requestError.response?.data?.error?.message ?? 'Unable to remove that member.'
      );
    }
  }

  if (loading) {
    return (
      <div className="space-y-5 animate-pulse pb-12">
        <div className="h-10 w-48 rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="h-32 rounded-3xl bg-slate-100 dark:bg-slate-800/60 sm:col-span-2" />
          <div className="h-32 rounded-3xl bg-slate-100 dark:bg-slate-800/60" />
        </div>
        <div className="h-64 rounded-3xl bg-slate-100 dark:bg-slate-800/60" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 pb-12">
        <PageHeader
          title="Collaboration Group"
          description="Manage your group and coordinate team assignments."
        />
        <Card rounded="3xl">
          <ErrorState
            title="Failed to Load Group"
            description={error}
            action={<Button variant="primary" size="sm" onClick={load}>Try again</Button>}
          />
        </Card>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="space-y-6 pb-12">
        <PageHeader
          title="Collaboration Group"
          description="Manage your group and coordinate team assignments."
        />
        <Card rounded="3xl">
          <EmptyState
            title="You're not in a study group yet"
            description="Create a collaboration group for your coursework or review pending invitations sent by your classmates."
            action={
              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                <Link to="/student/group/create">
                  <Button variant="primary" size="md">
                    Create New Group
                  </Button>
                </Link>
                <Link to="/student/invitations">
                  <Button variant="secondary" size="md">
                    View Invitations
                  </Button>
                </Link>
              </div>
            }
          />
        </Card>
      </div>
    );
  }

  const isLeader = group.leader_id === user?.id;
  const leaderMember = group.members.find((member) => member.is_leader);

  return (
    <div className="space-y-6 sm:space-y-7 animate-in fade-in duration-300 pb-16">
      <PageHeader
        title="Collaboration Group"
        description="Review group roster, manage team membership, and coordinate coursework submissions."
        action={
          isLeader && group.activeMemberCount < 5 ? (
            <Button
              variant="primary"
              size="md"
              icon={MailPlus}
              onClick={() => setInviteOpen(true)}
            >
              Invite Classmate
            </Button>
          ) : null
        }
      />

      {/* Top Group Info Overview (Stravix format: Image 6 "Clients") */}
      <div className="grid gap-5 sm:grid-cols-3">
        {/* Main Group Identity Card */}
        <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#164e3f] to-[#0f3a30] p-6 text-white shadow-md sm:col-span-2 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
                <Shield size={13} />
                Active Study Team
              </span>
              <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">
                {group.name}
              </h2>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-md">
              <UsersRound size={24} className="text-emerald-300" />
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-emerald-100/90">
            <span>
              Led by <strong className="text-white">{leaderMember?.full_name ?? 'Leader'}</strong>
            </span>
            <span className="font-semibold">{group.activeMemberCount} Active Members</span>
          </div>
        </div>

        {/* Member Capacity KPI Card */}
        <StatCard
          label="Team Capacity"
          value={`${group.activeMemberCount} / 5`}
          detail="Maximum 5 students per team"
          icon={UsersRound}
          tone="forest"
          trend={group.activeMemberCount >= 5 ? 'Full' : 'Open Slots'}
        />
      </div>

      {/* Members Roster Card (Stravix format: Image 6) */}
      <Card
        title="Active Team Roster"
        subtitle="Students currently enrolled and active in this group"
        icon={UsersRound}
        rounded="3xl"
        action={
          <span className="text-xs font-semibold text-[#52796f]">
            {group.members.length} Total Registered
          </span>
        }
      >
        <div className="divide-y divide-[#e4ebe7] dark:divide-[#1a332c]">
          {group.members.map((member) => (
            <div
              key={member.membership_id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between first:pt-0 last:pb-0"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#164e3f] to-[#10b981] text-xs font-bold text-white shadow-sm">
                  {initials(member.full_name)}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-[#0f2922] dark:text-white truncate">
                      {member.full_name}
                    </p>
                    {member.is_leader && (
                      <Badge tone="success" size="sm" dot>
                        Team Leader
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-[#52796f] dark:text-[#83a598] truncate">
                    {member.email} · ID: {member.college_student_id}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 pl-14 sm:pl-0">
                {!member.is_leader && (
                  <Badge tone="neutral" size="sm">
                    Member
                  </Badge>
                )}

                {isLeader && !member.is_leader && (
                  <Button
                    variant="ghost"
                    size="xs"
                    className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                    onClick={() => setRemoveTarget(member)}
                    icon={UserMinus}
                  >
                    Remove
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Invite Member Dialog */}
      <InviteMemberDialog
        open={inviteOpen}
        groupId={group.id}
        onClose={() => setInviteOpen(false)}
        onInvited={load}
      />

      {/* Confirmation Dialog on Remove */}
      <ConfirmationDialog
        open={Boolean(removeTarget)}
        title="Remove Member from Group?"
        description={
          removeTarget
            ? `Are you sure you want to remove ${removeTarget.full_name} from ${group.name}? Existing submissions will not be deleted.`
            : ''
        }
        confirmLabel="Remove Member"
        confirmVariant="danger"
        onConfirm={removeMember}
        onClose={() => setRemoveTarget(null)}
      />
    </div>
  );
}
