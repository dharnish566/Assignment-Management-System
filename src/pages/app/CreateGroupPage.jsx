import { ArrowLeft, LoaderCircle, UsersRound, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import PageHeader from '../../layouts/PageHeader.jsx';
import { Button, Card, Input } from '../../components/ui/index.jsx';
import { groupService } from '../../services/groupService.js';

export default function CreateGroupPage() {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    if (name.trim().length < 2) return;
    setLoading(true);
    try {
      const result = await groupService.create(name);
      toast.success('Your collaboration group was created.');
      navigate(`/student/group`, { replace: true, state: { createdGroupId: result.group.id } });
    } catch (error) {
      toast.error(error.response?.data?.error?.message ?? 'Unable to create your group.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 sm:space-y-7 animate-in fade-in duration-300 pb-16">
      <PageHeader
        title="Create Study Group"
        description="Establish a collaborative team for coursework assignments and invite your classmates."
        action={
          <Link to="/student/group">
            <Button variant="secondary" size="sm" icon={ArrowLeft}>
              Back to My Group
            </Button>
          </Link>
        }
      />

      <div className="max-w-2xl">
        <Card
          title="Group Identity & Details"
          subtitle="You will automatically become the group leader and manager"
          icon={UsersRound}
          rounded="3xl"
        >
          <form className="space-y-6" onSubmit={submit}>
            <Input
              label="Group Name"
              required
              name="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Distributed Cloud Systems - Team Alpha"
              maxLength={120}
            />

            <div className="rounded-2xl bg-[#f4f7f5] dark:bg-[#152722] p-4 text-xs text-[#52796f] leading-relaxed">
              <span className="font-bold text-[#0f2922] dark:text-white block mb-1">
                Collaboration Guidelines
              </span>
              Groups support up to 5 active members. As the leader, you will be able to send invitations, remove members, and manage team assignment submissions on Dropbox.
            </div>

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <Link to="/student/group">
                <Button variant="secondary" size="md">
                  Cancel
                </Button>
              </Link>
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={loading || name.trim().length < 2}
                loading={loading}
              >
                Create Group
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
