import {
  ArrowLeft,
  ExternalLink,
  Link2,
  LoaderCircle,
  FileText,
  Calendar,
  Users,
  Send,
  Save,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import PageHeader from '../../layouts/PageHeader.jsx';
import { Button, Card, Input, Select, Textarea } from '../../components/ui/index.jsx';
import { assignmentService } from '../../services/assignmentService.js';
import { dropboxService } from '../../services/dropboxService.js';

const providerInfo = {
  DROPBOX: {
    label: 'Dropbox',
    heading: 'Dropbox Automated File Request',
    entry: 'https://www.dropbox.com/requests',
    hosts: ['dropbox.com'],
  },
  ONEDRIVE: {
    label: 'OneDrive',
    heading: 'OneDrive File Request',
    help: 'Create a OneDrive File Request, copy its upload link, and paste it below.',
    entry: 'https://www.microsoft365.com/',
    hosts: ['onedrive.live.com', '1drv.ms', 'sharepoint.com'],
  },
};

function localDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  const pad = (part) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function validProviderUrl(value, provider) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' &&
      providerInfo[provider].hosts.some(
        (host) => url.hostname === host || url.hostname.endsWith(`.${host}`)
      )
    );
  } catch {
    return false;
  }
}

export default function AssignmentFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    dueAt: '',
    submissionProvider: 'DROPBOX',
    submissionUrl: '',
    audienceType: 'ALL_STUDENTS',
    groupIds: [],
  });

  const [groups, setGroups] = useState([]);
  const [groupSearch, setGroupSearch] = useState('');
  const [dropboxStatus, setDropboxStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      assignmentService.groups(),
      dropboxService.status().catch(() => ({ connected: false })),
      editing ? assignmentService.getById(id) : Promise.resolve({ assignment: null }),
    ])
      .then(([groupResult, dbxResult, assignmentResult]) => {
        setGroups(groupResult.groups);
        setDropboxStatus(dbxResult);
        if (assignmentResult.assignment) {
          const a = assignmentResult.assignment;
          setForm({
            title: a.title,
            description: a.description,
            dueAt: localDateTime(a.due_at),
            submissionProvider: a.submission_provider ?? 'DROPBOX',
            submissionUrl: a.submission_url ?? a.onedrive_url ?? '',
            audienceType: a.audience_type,
            groupIds: a.assignedGroups?.map((g) => g.id) || [],
          });
        }
      })
      .catch((requestError) =>
        setError(requestError.response?.data?.error?.message ?? 'Unable to load assignment data.')
      )
      .finally(() => setLoading(false));
  }, [editing, id]);

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const visibleGroups = useMemo(
    () => groups.filter((group) => group.name.toLowerCase().includes(groupSearch.toLowerCase())),
    [groups, groupSearch]
  );

  function toggleGroup(groupId) {
    setForm((current) => ({
      ...current,
      groupIds: current.groupIds.includes(groupId)
        ? current.groupIds.filter((idVal) => idVal !== groupId)
        : [...current.groupIds, groupId],
    }));
  }

  async function submit(event, shouldPublish) {
    event.preventDefault();
    setError('');
    if (!form.dueAt || new Date(form.dueAt) <= new Date()) {
      return setError('Choose a deadline in the future.');
    }
    if (form.audienceType === 'SELECTED_GROUPS' && !form.groupIds.length) {
      return setError('Select at least one group.');
    }
    if (form.submissionProvider === 'DROPBOX' && shouldPublish && !dropboxStatus?.connected) {
      return setError('Connect your Dropbox account before publishing a Dropbox assignment.');
    }
    if (form.submissionUrl && !validProviderUrl(form.submissionUrl.trim(), form.submissionProvider)) {
      return setError(`Use a valid HTTPS ${providerInfo[form.submissionProvider].label} URL.`);
    }
    if (shouldPublish && form.submissionProvider === 'ONEDRIVE' && !form.submissionUrl.trim()) {
      return setError('Add a OneDrive submission link before publishing.');
    }

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      dueAt: new Date(form.dueAt).toISOString(),
      submissionProvider: form.submissionProvider,
      submissionUrl: form.submissionUrl?.trim() || undefined,
      audienceType: form.audienceType,
      groupIds: form.audienceType === 'SELECTED_GROUPS' ? form.groupIds : [],
    };

    try {
      const result = editing
        ? await assignmentService.update(id, payload)
        : await assignmentService.create(payload);
      const assignmentId = result.assignment?.id;
      if (!assignmentId) throw new Error('The server did not return an assignment ID.');

      if (shouldPublish) {
        await assignmentService.publish(assignmentId);
      }
      toast.success(shouldPublish ? 'Assignment published.' : 'Draft saved.');
      navigate(`/admin/assignments/${assignmentId}`, { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.error?.message ??
          requestError.message ??
          'Unable to save the assignment.'
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-10 w-48 rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="h-96 rounded-3xl bg-slate-100 dark:bg-slate-800/60" />
          <div className="h-80 rounded-3xl bg-slate-100 dark:bg-slate-800/60" />
        </div>
      </div>
    );
  }

  const provider = providerInfo[form.submissionProvider];
  const isDropbox = form.submissionProvider === 'DROPBOX';
  const isDropboxConnected = dropboxStatus?.connected && dropboxStatus?.status === 'CONNECTED';

  return (
    <div className="space-y-6 sm:space-y-7 animate-in fade-in duration-300 pb-16">
      {/* Top Header & Breadcrumb (Stravix format: Image 4) */}
      <PageHeader
        title={editing ? 'Edit Assignment' : 'Create New Assignment'}
        description="Configure instructions, set deadlines, and establish automated, isolated submission requests for students."
        action={
          <Link to="/admin/assignments">
            <Button variant="secondary" size="sm" icon={ArrowLeft}>
              Back to Coursework
            </Button>
          </Link>
        }
      />

      <form onSubmit={(event) => submit(event, false)}>
        {/* 2-Column Responsive Layout matching Stravix Image 4 */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_380px]">
          {/* LEFT COLUMN: General Information & Provider */}
          <div className="space-y-6">
            {/* General Info Card */}
            <Card
              title="General Coursework Information"
              subtitle="Title, instructions, and deadline details"
              icon={FileText}
              rounded="3xl"
            >
              <div className="space-y-5">
                <Input
                  label="Assignment Title"
                  required
                  value={form.title}
                  onChange={(event) => update('title', event.target.value)}
                  maxLength={200}
                  placeholder="e.g. Distributed Database Architecture - Milestone 1"
                />

                <Textarea
                  label="Description & Instructions"
                  required
                  value={form.description}
                  onChange={(event) => update('description', event.target.value)}
                  rows={6}
                  placeholder="Provide clear grading rubrics, file formats, and submission guidelines for your students..."
                />

                <Input
                  label="Official Due Date and Time"
                  required
                  type="datetime-local"
                  value={form.dueAt}
                  onChange={(event) => update('dueAt', event.target.value)}
                />
              </div>
            </Card>

            {/* Provider Integration Setup */}
            <Card
              title={provider.heading}
              subtitle="Configure automated file upload isolation"
              icon={Link2}
              rounded="3xl"
            >
              {isDropbox ? (
                <div className="space-y-4">
                  {!isDropboxConnected ? (
                    <div className="rounded-2xl border border-amber-200/80 bg-amber-50/80 dark:bg-amber-950/20 p-5 text-sm text-amber-900 dark:text-amber-200">
                      <div className="flex items-center gap-2 font-bold">
                        <AlertCircle size={18} className="text-amber-600" />
                        Dropbox Account Disconnected
                      </div>
                      <p className="mt-1.5 text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                        Connect your Dropbox account to enable automatic isolated folder creation for each student or team.
                      </p>
                      <Link
                        to="/admin/integrations/dropbox"
                        className="mt-3.5 inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700 transition"
                      >
                        <Link2 size={14} />
                        Connect Dropbox Account
                      </Link>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/80 dark:bg-emerald-950/20 p-5 text-sm text-emerald-950 dark:text-emerald-200">
                      <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-300">
                        <CheckCircle2 size={18} className="text-emerald-600" />
                        Automatic Isolated File Request Provisioning Active
                      </div>
                      <p className="mt-1.5 text-xs text-emerald-700 dark:text-emerald-300/80 leading-relaxed">
                        Joineazy will automatically generate a private upload folder on Dropbox for each target.
                        {form.audienceType === 'ALL_STUDENTS'
                          ? ' One individual upload request will be created per student.'
                          : ' One shared upload request will be created per selected team.'}
                      </p>
                      <div className="mt-3 text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                        Connected Account:{' '}
                        <span className="font-bold underline">
                          {dropboxStatus.account?.name || dropboxStatus.account?.email || 'Active Workspace'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-xs text-[#52796f] leading-relaxed">{provider.help}</p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1">
                      <Input
                        label="OneDrive File Request URL"
                        type="url"
                        value={form.submissionUrl}
                        onChange={(event) => update('submissionUrl', event.target.value)}
                        placeholder="https://1drv.ms/..."
                      />
                    </div>
                    <a
                      className="secondary-button self-end h-[44px]"
                      href={provider.entry}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <ExternalLink size={16} />
                      Open OneDrive
                    </a>
                  </div>
                </div>
              )}
            </Card>
          </div>

          {/* RIGHT COLUMN: Target Audience & Actions (Stravix format: Image 4) */}
          <div className="space-y-6">
            {/* Target Audience Card */}
            <Card
              title="Target Audience"
              subtitle="Select recipients for this coursework"
              icon={Users}
              rounded="3xl"
            >
              <div className="space-y-5">
                <Select
                  label="Submission Provider"
                  value={form.submissionProvider}
                  onChange={(event) => update('submissionProvider', event.target.value)}
                >
                  <option value="DROPBOX">Dropbox (Automated Isolated Requests)</option>
                  <option value="ONEDRIVE">OneDrive (Manual URL)</option>
                </Select>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#52796f] dark:text-[#83a598]">
                    Audience Scope
                  </p>
                  <div className="mt-3 space-y-3">
                    <label
                      className={`flex cursor-pointer gap-3.5 rounded-2xl border p-4 text-sm transition ${
                        form.audienceType === 'ALL_STUDENTS'
                          ? 'border-[#164e3f] bg-emerald-50/50 dark:bg-emerald-950/20 dark:border-emerald-500'
                          : 'border-[#e4ebe7] dark:border-[#223d35] hover:bg-slate-50 dark:hover:bg-[#152722]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="audience"
                        checked={form.audienceType === 'ALL_STUDENTS'}
                        onChange={() => update('audienceType', 'ALL_STUDENTS')}
                        className="mt-1 text-[#164e3f]"
                      />
                      <div>
                        <b className="block text-[#0f2922] dark:text-white font-bold">
                          All Enrolled Students
                        </b>
                        <span className="text-xs text-[#52796f] dark:text-[#83a598]">
                          Individual target created for every student.
                        </span>
                      </div>
                    </label>

                    <label
                      className={`flex cursor-pointer gap-3.5 rounded-2xl border p-4 text-sm transition ${
                        form.audienceType === 'SELECTED_GROUPS'
                          ? 'border-[#164e3f] bg-emerald-50/50 dark:bg-emerald-950/20 dark:border-emerald-500'
                          : 'border-[#e4ebe7] dark:border-[#223d35] hover:bg-slate-50 dark:hover:bg-[#152722]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="audience"
                        checked={form.audienceType === 'SELECTED_GROUPS'}
                        onChange={() => update('audienceType', 'SELECTED_GROUPS')}
                        className="mt-1 text-[#164e3f]"
                      />
                      <div>
                        <b className="block text-[#0f2922] dark:text-white font-bold">
                          Selected Study Groups
                        </b>
                        <span className="text-xs text-[#52796f] dark:text-[#83a598]">
                          One shared team submission per selected group.
                        </span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Group Selector if Selected Groups */}
                {form.audienceType === 'SELECTED_GROUPS' && (
                  <div className="pt-2">
                    <Input
                      label="Search Groups"
                      value={groupSearch}
                      onChange={(event) => setGroupSearch(event.target.value)}
                      placeholder="Type group name..."
                    />
                    <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
                      {visibleGroups.length === 0 ? (
                        <p className="text-xs text-[#52796f] py-4 text-center">
                          No matching groups found.
                        </p>
                      ) : (
                        visibleGroups.map((group) => {
                          const isSelected = form.groupIds.includes(group.id);
                          return (
                            <label
                              key={group.id}
                              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-xs transition ${
                                isSelected
                                  ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30'
                                  : 'border-[#e4ebe7] dark:border-[#223d35] hover:bg-slate-50 dark:hover:bg-[#152722]'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleGroup(group.id)}
                                className="mt-0.5 rounded text-[#164e3f]"
                              />
                              <div className="min-w-0">
                                <b className="block text-[#0f2922] dark:text-white truncate">
                                  {group.name}
                                </b>
                                <span className="text-[11px] text-[#52796f] dark:text-[#83a598]">
                                  {group.active_member_count} active members
                                </span>
                              </div>
                            </label>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Action Card */}
            <Card rounded="3xl">
              {error && (
                <div className="mb-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 p-3.5 text-xs font-semibold text-rose-700 dark:text-rose-400 flex items-center gap-2">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-3">
                <Button
                  type="button"
                  variant="primary"
                  className="w-full h-11"
                  disabled={saving}
                  loading={saving}
                  icon={Send}
                  onClick={(event) => submit(event, true)}
                >
                  Publish Assignment Now
                </Button>

                <Button
                  type="submit"
                  variant="secondary"
                  className="w-full h-11"
                  disabled={saving}
                  icon={Save}
                >
                  Save as Draft
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
