import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { usePublic } from '../../context/PublicContext';
import type { CrmLead, TeamNotificationItem } from '../../types/platform';

interface CaseDraft {
  assignedHandlerEmail: string;
  clientRequirement: string;
  solutionProvided: string;
  feedbackGiven: string;
  resolved: boolean;
}

export const ContactPortalView: FC = () => {
  const {
    primaryDomain,
    contactTeamEmails,
    customerSupportEmail,
    teamNotifications,
    updateTeamCase,
  } = usePublic();

  const teamRoster = [
    ...contactTeamEmails.map((em, i) => ({
      email: em,
      role: `Contact Team Owner ${i + 1}`,
    })),
    { email: customerSupportEmail, role: 'Customer Support Desk' },
  ].filter((r) => r.email && r.email.trim());

  const [drafts, setDrafts] = useState<Record<string, CaseDraft>>({});
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({});
  const [globalNotice, setGlobalNotice] = useState('');

  // Prior Discussion / Manual Client Arrival Log Form
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newChannel, setNewChannel] = useState<CrmLead['channel']>('Prior Email Discussion');
  const [newIsComplaint, setNewIsComplaint] = useState(false);
  const [newHandler, setNewHandler] = useState('');
  const [newRequirement, setNewRequirement] = useState('');
  const [newSolution, setNewSolution] = useState('');
  const [newFeedback, setNewFeedback] = useState('');
  const [newResolved, setNewResolved] = useState(false);
  const [newError, setNewError] = useState('');
  const [newSuccess, setNewSuccess] = useState('');

  const getDraft = (item: TeamNotificationItem): CaseDraft =>
    drafts[item.id] ?? {
      assignedHandlerEmail: item.assignedHandlerEmail || '',
      clientRequirement: item.clientRequirement || item.summary || '',
      solutionProvided: item.solutionProvided || '',
      feedbackGiven: item.feedbackGiven && item.feedbackGiven !== 'None Yet' ? item.feedbackGiven : '',
      resolved: item.status === 'Resolved',
    };

  const patchDraft = (item: TeamNotificationItem, patch: Partial<CaseDraft>) => {
    const base = getDraft(item);
    setDrafts((prev) => ({
      ...prev,
      [item.id]: { ...base, ...patch },
    }));
  };

  const handleExistingCaseSubmit = (item: TeamNotificationItem, saveAsPartial: boolean) => {
    const draft = getDraft(item);
    const result = updateTeamCase({
      id: item.id,
      assignedHandlerEmail: draft.assignedHandlerEmail,
      clientRequirement: draft.clientRequirement,
      solutionProvided: draft.solutionProvided,
      feedbackGiven: draft.feedbackGiven || 'None Yet',
      resolved: draft.resolved,
      saveAsPartial,
    });

    if (!result.ok) {
      setCardErrors((prev) => ({
        ...prev,
        [item.id]: result.error || 'Required fields missing.',
      }));
      return;
    }

    setCardErrors((prev) => {
      const next = { ...prev };
      delete next[item.id];
      return next;
    });
    setGlobalNotice(
      saveAsPartial
        ? `Case ${item.id} saved as Partial Info (missing fields flagged to Admin).`
        : `Case ${item.id} submitted cleanly by ${draft.assignedHandlerEmail} to Admin CRM.`
    );
    setTimeout(() => setGlobalNotice(''), 5000);
  };

  const submitNewClientDiscussion = (e: FormEvent, saveAsPartial: boolean) => {
    e.preventDefault();
    const res = updateTeamCase({
      userName: newName.trim() || undefined,
      userEmail: newEmail.trim() || undefined,
      channel: newChannel,
      isComplaint: newIsComplaint || newChannel === 'Support Complaint',
      assignedHandlerEmail: newHandler,
      clientRequirement: newRequirement,
      solutionProvided: newSolution,
      feedbackGiven: newFeedback.trim() || 'None Yet',
      resolved: newResolved,
      saveAsPartial,
    });

    if (!res.ok) {
      setNewError(res.error || 'Complete required fields before submitting.');
      setNewSuccess('');
      return;
    }

    setNewError('');
    const recordedName = newName.trim() || 'unknown';
    setNewSuccess(
      saveAsPartial
        ? `Logged partial client "${recordedName}" (${newChannel}) — Admin sees missing fields.`
        : `Client "${recordedName}" (${newChannel}) saved & attributed to ${newHandler} in Admin CRM.`
    );
    setNewName('');
    setNewEmail('');
    setNewRequirement('');
    setNewSolution('');
    setNewFeedback('');
    setNewResolved(false);
    setTimeout(() => setNewSuccess(''), 6000);
  };

  const pendingOrPartialCount = teamNotifications.filter(
    (n) => n.isPartial || n.status === 'Pending Team Action' || n.status === 'Partial Info'
  ).length;

  return (
    <div className="py-10 sm:py-12 bg-[#0A0E17] min-h-[75vh]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Header & 3 Contact + 1 Support Owner Strip */}
        <div className="rounded-2xl bg-[#101624] border border-white/12 p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center space-x-2 text-xs font-mono text-emerald-400">
                <BellRing className="w-4 h-4" />
                <span>contact.{primaryDomain} — Owner &amp; Team Accountability Desk</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                Contact Team &amp; Customer Support Queue
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl">
                Every website Email, WhatsApp arrival, and prior pricing/support discussion must list who handled the client, what requirement was given, and the solution provided. Incomplete submissions are blocked or flagged as Partial in Admin.
              </p>
            </div>

            <div className="flex items-center space-x-3 shrink-0">
              <div className="px-4 py-2.5 rounded-xl bg-[#0B101B] border border-white/10 text-center">
                <div className="text-[10px] text-zinc-400 uppercase tracking-wider">Needs Update</div>
                <div className="text-xl font-black text-amber-400">{pendingOrPartialCount}</div>
              </div>
              <div className="px-4 py-2.5 rounded-xl bg-[#0B101B] border border-white/10 text-center">
                <div className="text-[10px] text-zinc-400 uppercase tracking-wider">Total Clients</div>
                <div className="text-xl font-black text-white">{teamNotifications.length}</div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            {teamRoster.map((member) => (
              <div
                key={member.email}
                className="px-3 py-2 rounded-xl bg-[#0B101B] border border-white/10 flex flex-col"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                  {member.role}
                </span>
                <span className="font-mono text-zinc-200 truncate">{member.email}</span>
              </div>
            ))}
          </div>
        </div>

        {globalNotice && (
          <div className="px-4 py-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-semibold text-emerald-300 flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{globalNotice}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Arrived Clients Requiring Team Attribution & Solution */}
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-base font-extrabold text-white flex items-center space-x-2">
              <ClipboardCheck className="w-4 h-4 text-emerald-400" />
              <span>Arrived Clients &amp; Support Cases ({teamNotifications.length})</span>
            </h2>

            {teamNotifications.length === 0 ? (
              <div className="rounded-2xl bg-[#101624] border border-white/10 p-8 text-center text-xs text-zinc-400">
                No visitor inquiries recorded yet. Inquiries from WhatsApp, Website Email, or Prior Discussions logged on the right appear here.
              </div>
            ) : (
              teamNotifications.map((item) => {
                const draft = getDraft(item);
                const err = cardErrors[item.id];
                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-5 space-y-3.5 ${
                      item.adminRequestedFollowUp
                        ? 'bg-[#171412] border-amber-400/60 shadow-lg'
                        : 'bg-[#101624] border-white/12'
                    }`}
                  >
                    {item.adminRequestedFollowUp && (
                      <div className="px-3 py-2 rounded-lg bg-amber-500/15 border border-amber-400/35 text-xs font-bold text-amber-300 flex items-center space-x-2">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>
                          Admin Requested Update: Missing {item.missingFields.join(', ')}. Please complete below!
                        </span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] text-zinc-500">{item.leadId}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            item.channel === 'WhatsApp'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : item.isComplaint || item.channel === 'Support Complaint'
                              ? 'bg-rose-500/15 text-rose-300'
                              : 'bg-sky-500/15 text-sky-300'
                          }`}
                        >
                          {item.channel}
                        </span>
                        <span className="text-sm font-black text-white">
                          Client: {item.userName}
                        </span>
                        {item.timeSpentOnSiteSec > 0 && (
                          <span className="inline-flex items-center space-x-1 text-[10px] font-mono text-zinc-400">
                            <Clock className="w-3 h-3" />
                            <span>{item.timeSpentOnSiteSec}s on site</span>
                          </span>
                        )}
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          item.status === 'Resolved'
                            ? 'bg-emerald-500 text-zinc-950'
                            : item.status === 'Reported to Admin'
                            ? 'bg-sky-500 text-zinc-950'
                            : 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    {item.isPartial && item.missingFields.length > 0 && (
                      <div className="text-[11px] text-amber-300 font-medium">
                        Missing: {item.missingFields.join(', ')}
                      </div>
                    )}

                    {/* Team Accountability Inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                          Handled By (Required)
                        </label>
                        <select
                          value={draft.assignedHandlerEmail}
                          onChange={(e) =>
                            patchDraft(item, { assignedHandlerEmail: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/15 text-xs text-white"
                        >
                          <option value="">-- Select Team Owner / Support --</option>
                          {teamRoster.map((r) => (
                            <option key={r.email} value={r.email}>
                              {r.email} ({r.role})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                          Feedback Given (If Any)
                        </label>
                        <input
                          type="text"
                          value={draft.feedbackGiven}
                          onChange={(e) =>
                            patchDraft(item, { feedbackGiven: e.target.value })
                          }
                          placeholder="e.g., Happy with timeline / None yet"
                          className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/15 text-xs text-white"
                        />
                      </div>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                          Client Requirement / Complaint (Required)
                        </label>
                        <input
                          type="text"
                          value={draft.clientRequirement}
                          onChange={(e) =>
                            patchDraft(item, { clientRequirement: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/15 text-xs text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                          Solution / Response Provided (Required for Complete Submit)
                        </label>
                        <textarea
                          rows={2}
                          value={draft.solutionProvided}
                          onChange={(e) =>
                            patchDraft(item, { solutionProvided: e.target.value })
                          }
                          placeholder="What exact answer, price discussion, or fix did you provide?"
                          className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/15 text-xs text-white resize-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <label className="inline-flex items-center space-x-2 text-xs text-zinc-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draft.resolved}
                          onChange={(e) => patchDraft(item, { resolved: e.target.checked })}
                          className="accent-emerald-500"
                        />
                        <span>Issue / Inquiry Resolved</span>
                      </label>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleExistingCaseSubmit(item, true)}
                          className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-zinc-200 font-bold text-xs cursor-pointer"
                        >
                          Save Partial Info
                        </button>
                        <button
                          type="button"
                          onClick={() => handleExistingCaseSubmit(item, false)}
                          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs cursor-pointer"
                        >
                          Complete &amp; Submit to Admin
                        </button>
                      </div>
                    </div>

                    {err && (
                      <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-300 flex items-start space-x-2">
                        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{err}</span>
                      </div>
                    )}

                    {(item.aiSeoKeywords.length > 0 || item.simpleSeoKeywords.length > 0) && (
                      <div className="flex flex-wrap gap-1 pt-1 text-[10px]">
                        {item.aiSeoKeywords.map((kw) => (
                          <span
                            key={`ai-${kw}`}
                            className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-violet-500/15 text-violet-300"
                          >
                            <Sparkles className="w-2.5 h-2.5" />
                            <span>AI-SEO: {kw}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* RIGHT: Log Arrived Email / Price Discussion Client (Mandatory Blocker!) */}
          <form
            onSubmit={(e) => submitNewClientDiscussion(e, false)}
            className="lg:col-span-5 rounded-2xl bg-[#101624] border border-white/14 p-5 sm:p-6 space-y-4 sticky top-24"
          >
            <div className="flex items-start space-x-2.5">
              <UserCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-black text-white">
                  Log Arrived Email / Discussion Client
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Did a customer email directly to discuss website development, pricing, or a complaint? Record their arrival here. Leave Name blank to save as <code className="text-emerald-300">unknown</code>.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">
                  Client Name (Optional)
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Defaults to unknown if blank"
                  className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">
                  Client Email (Optional)
                </label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="client@example.com"
                  className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">
                  Arrival Channel
                </label>
                <select
                  value={newChannel}
                  onChange={(e) => setNewChannel(e.target.value as CrmLead['channel'])}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                >
                  <option value="Prior Email Discussion">Prior Email Discussion</option>
                  <option value="Website Email">Website Email</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Support Complaint">Support Complaint</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">
                  Handled By (Required) *
                </label>
                <select
                  value={newHandler}
                  onChange={(e) => setNewHandler(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                >
                  <option value="">-- Select Owner / Support --</option>
                  {teamRoster.map((r) => (
                    <option key={r.email} value={r.email}>
                      {r.email}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">
                  Client Requirement / Pricing Topic (Required) *
                </label>
                <textarea
                  rows={2}
                  value={newRequirement}
                  onChange={(e) => setNewRequirement(e.target.value)}
                  placeholder="e.g., Asked website development pricing & WhatsApp integration..."
                  className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white resize-none"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">
                  Solution / Reply Provided (Required for Complete Submit) *
                </label>
                <textarea
                  rows={2}
                  value={newSolution}
                  onChange={(e) => setNewSolution(e.target.value)}
                  placeholder="e.g., Shared Standard plan overview and scheduled follow-up..."
                  className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white resize-none"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">
                  Feedback Received (Optional)
                </label>
                <input
                  type="text"
                  value={newFeedback}
                  onChange={(e) => setNewFeedback(e.target.value)}
                  placeholder="e.g., Client liked response speed"
                  className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
              <label className="inline-flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newIsComplaint}
                  onChange={(e) => setNewIsComplaint(e.target.checked)}
                  className="accent-rose-400"
                />
                <span>Support Complaint</span>
              </label>

              <label className="inline-flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newResolved}
                  onChange={(e) => setNewResolved(e.target.checked)}
                  className="accent-emerald-500"
                />
                <span>Case Resolved</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="submit"
                className="py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs cursor-pointer"
              >
                Complete &amp; Update Admin
              </button>

              <button
                type="button"
                onClick={(e) => submitNewClientDiscussion(e, true)}
                className="py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs cursor-pointer"
              >
                Save as Partial Info
              </button>
            </div>

            {newError && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-300 flex items-start space-x-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{newError}</span>
              </div>
            )}

            {newSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-300 flex items-start space-x-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{newSuccess}</span>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
