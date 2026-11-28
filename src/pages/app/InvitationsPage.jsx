import { Check, Inbox, X, Users, Mail } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import PageHeader from '../../layouts/PageHeader.jsx';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '../../components/ui/index.jsx';
import { groupService } from '../../services/groupService.js';

export default function InvitationsPage() {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setInvitations((await groupService.getInvitations()).invitations);
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message ?? 'Unable to load invitations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function respond(id, status) {
    try {
      await groupService.respondToInvitation(id, status);
      toast.success(status === 'ACCEPTED' ? 'Invitation accepted.' : 'Invitation declined.');
      load();
    } catch (requestError) {
      toast.error(requestError.response?.data?.error?.message ?? 'Unable to update the invitation.');
    }
  }

  return (
    <div className="space-y-6 sm:space-y-7 animate-in fade-in duration-300 pb-16">
      <PageHeader
        title="Pending Group Invitations"
        description="Review invitations sent by classmates to join their coursework study teams."
      />

      {loading ? (
        <div className="space-y-4">
          <LoadingSkeleton className="h-28 rounded-3xl" />
          <LoadingSkeleton className="h-28 rounded-3xl" />
        </div>
      ) : error ? (
        <Card rounded="3xl">
          <ErrorState
            title="Failed to Load Invitations"
            description={error}
            action={
              <Button variant="primary" size="sm" onClick={load}>
                Try again
              </Button>
            }
          />
        </Card>
      ) : (
        <Card rounded="3xl">
          {invitations.length === 0 ? (
            <EmptyState
              title="No pending invitations"
              description="When a group leader invites you to collaborate, their request will appear here."
            />
          ) : (
            <div className="divide-y divide-[#e4ebe7] dark:divide-[#1a332c]">
              {invitations.map((invitation) => (
                <div
                  key={invitation.id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-[#164e3f] dark:text-emerald-400">
                      <Mail size={19} />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-bold text-[#0f2922] dark:text-white text-base">
                          {invitation.group_name}
                        </h2>
                        <Badge tone="warning" size="sm" dot>
                          Pending Response
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-[#52796f] dark:text-[#83a598]">
                        Invited by <strong>{invitation.inviter_name}</strong> ({invitation.inviter_email})
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2.5 pl-14 sm:pl-0">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => respond(invitation.id, 'DECLINED')}
                      icon={X}
                    >
                      Decline
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => respond(invitation.id, 'ACCEPTED')}
                      icon={Check}
                    >
                      Accept & Join
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
