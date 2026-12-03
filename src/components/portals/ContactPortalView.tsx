import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BellRing,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Filter,
  Lock,
  LogOut,
  Search,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { verifyContactTeamPasscode } from '../../config/adminDefaults';
import { usePublic } from '../../context/PublicContext';
import type { CrmLead, TeamNotificationItem } from '../../types/platform';
import { buildSubdomainLink } from '../../utils/integrations';
import { STORAGE_KEYS } from '../../utils/storageKeys';

interface CaseDraft {
  assignedHandlerEmail: string;
  clientRequirement: string;
  solutionProvided: string;
  feedbackGiven: string;
  resolved: boolean;
}

export const ContactPortalView: FC = () => {
  const {
    brandName,
    primaryDomain,
    contactTeamEmails,
    customerSupportEmail,
    teamNotifications,
    updateTeamCase,
  } = usePublic();

  const [isTeamAuthed, setIsTeamAuthed] = useState<boolean>(() => {
    try {
      return (
        sessionStorage.getItem(STORAGE_KEYS.teamAuth) === '1' ||
        sessionStorage.getItem(STORAGE_KEYS.adminAuth) === '1'
      );
    } catch {
      return false;
    }
  });
  const [passInput, setPassInput] = useState('');
  const [authError, setAuthError] = useState('');

  // Filters requested by security/UX audit: Search, Date, Status, Assigned Team Member
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [memberFilter, setMemberFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [mountTimeMs] = useState<number>(() => Date.now());

  const [drafts, setDrafts] = useState<Record<string, CaseDraft>>({});
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({});
  const [globalNotice, setGlobalNotice] = useState('');

  // Manual Arrived Email / Discussion Form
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

  const mainHomeUrl = buildSubdomainLink('main', 'index.html', primaryDomain);

  const handleTeamLogin = (e: FormEvent) => {
    e.preventDefault();
    if (verifyContactTeamPasscode(passInput)) {
      setIsTeamAuthed(true);
      setAuthError('');
      setPassInput('');
      try {
        sessionStorage.setItem(STORAGE_KEYS.teamAuth, '1');
      } catch {
        // Ignore session errors
      }
    } else {
      setAuthError('Invalid team or operator passcode.');
    }
  };

  const handleTeamLogout = () => {
    setIsTeamAuthed(false);
    try {
      sessionStorage.removeItem(STORAGE_KEYS.teamAuth);
    } catch {
      // Ignore session errors
    }
  };

  // Authentication Gate — zero internal emails or client records render until verified
  if (!isTeamAuthed) {
    return (
      <div className="min-h-screen bg-[#070B12] text-white flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-[#101624] border border-white/15 p-7 shadow-2xl space-y-5">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-lg font-black text-white">{brandName} Team Portal</h1>
              <p className="text-xs text-zinc-400">
                Authorized Contact &amp; Customer Support team access only
              </p>
            </div>
          </div>

          <form onSubmit={handleTeamLogin} className="space-y-4">
            <div>
              <label htmlFor="team-pass" className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Team Passcode
              </label>
              <input
                id="team-pass"
                type="password"
                required
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                placeholder="Enter team or admin passcode"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B101B] border border-white/15 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400"
              />
            </div>

            {authError && <p className="text-xs text-rose-400">{authError}</p>}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs cursor-pointer transition-colors"
            >
              Sign In to Team Desk
            </button>
          </form>

          <div className="pt-2 border-t border-white/10 text-center">
            <a
              href={mainHomeUrl}
              className="inline-flex items-center space-x-1.5 text-xs text-zinc-400 hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to {brandName} Website</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  const teamRoster = [
    ...contactTeamEmails.map((em, i) => ({
      email: em,
      role: `Contact Team Owner ${i + 1}`,
    })),
    { email: customerSupportEmail, role: 'Customer Support Desk' },
  ].filter((r) => r.email && r.email.trim());

  const getDraft = (item: TeamNotificationItem): CaseDraft =>
    drafts[item.id] ?? {
      assignedHandlerEmail: item.assignedHandlerEmail || '',
      clientRequirement: item.clientRequirement || item.summary || '',
      solutionProvided: item.solutionProvided || '',
      feedbackGiven:
        item.feedbackGiven && item.feedbackGiven !== 'None Yet' ? item.feedbackGiven : '',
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

  const filteredNotifications = teamNotifications.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const hay = `${item.userName} ${item.userEmail || ''} ${item.leadId} ${item.clientRequirement || ''} ${item.solutionProvided || ''} ${item.assignedHandlerEmail || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    if (statusFilter !== 'all' && item.status !== statusFilter) {
      return false;
    }

    if (memberFilter === 'unassigned') {
      if (item.assignedHandlerEmail) return false;
    } else if (memberFilter !== 'all') {
      if ((item.assignedHandlerEmail || '').toLowerCase() !== memberFilter.toLowerCase()) {
        return false;
      }
    }

    if (dateFilter !== 'all') {
      const ageHours = (mountTimeMs - new Date(item.createdAt).getTime()) / (1000 * 60 * 60);
      if (dateFilter === 'today' && ageHours > 24) return false;
      if (dateFilter === 'week' && ageHours > 24 * 7) return false;
    }

    return true;
  });

  const pendingOrPartialCount = teamNotifications.filter(
    (n) => n.isPartial || n.status === 'Pending Team Action' || n.status === 'Partial Info'
  ).length;

  return (
    <div className="min-h-screen bg-[#090D16] text-white flex flex-col">
      {/* Authenticated Portal Navbar */}
      <header className="sticky top-0 z-30 bg-[#0A0E17]/95 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <img src="./brand-mark.svg" alt={brandName} className="w-7 h-7 rounded-md" />
            <span className="text-sm font-black text-white">{brandName}</span>
            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-md bg-emerald-500/12 border border-emerald-500/25 text-[11px] font-mono text-emerald-300">
              Authorized Contact &amp; Support Team
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <a
              href={mainHomeUrl}
              className="px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs font-semibold text-zinc-200 inline-flex items-center space-x-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Main Website</span>
            </a>

            <button
              type="button"
              onClick={handleTeamLogout}
              className="px-3 py-1.5 rounded-lg bg-[#101624] hover:bg-white/10 border border-white/12 text-xs font-semibold text-zinc-300 inline-flex items-center space-x-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Lock Portal</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 py-8 sm:py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
          {/* Subdomain Summary & Team Owner Strip */}
          <div className="rounded-2xl bg-[#101624] border border-white/12 p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center space-x-2 text-xs font-mono text-emerald-400">
                  <BellRing className="w-4 h-4" />
                  <span>contact.{primaryDomain} — Protected Owner &amp; Support Desk</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-white">
                  Contact Team &amp; Customer Support Queue
                </h1>
                <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl">
                  Assign every incoming Website Email, WhatsApp message, complaint, and direct pricing inquiry to an authorized handler and document the exact solution provided.
                </p>
              </div>

              <div className="flex items-center space-x-3 shrink-0">
                <div className="px-4 py-2.5 rounded-xl bg-[#0B101B] border border-white/10 text-center">
                  <div className="text-[10px] text-zinc-400 uppercase tracking-wider">Needs Update</div>
                  <div className="text-xl font-black text-amber-400">{pendingOrPartialCount}</div>
                </div>
                <div className="px-4 py-2.5 rounded-xl bg-[#0B101B] border border-white/10 text-center">
                  <div className="text-[10px] text-zinc-400 uppercase tracking-wider">Total Cases</div>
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

          {/* Search & Multi-Filter Bar (Search, Date, Status, Assigned Member) */}
          <div className="rounded-2xl bg-[#101624] border border-white/12 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search client, ID, requirement..."
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white placeholder-zinc-500"
              />
            </div>

            <div className="relative flex items-center">
              <Filter className="w-3.5 h-3.5 text-zinc-400 absolute left-3 pointer-events-none" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
              >
                <option value="all">All Statuses</option>
                <option value="Pending Team Action">Pending Team Action</option>
                <option value="Partial Info">Partial Info</option>
                <option value="Reported to Admin">Reported to Admin</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <div className="relative flex items-center">
              <UserCheck className="w-3.5 h-3.5 text-zinc-400 absolute left-3 pointer-events-none" />
              <select
                value={memberFilter}
                onChange={(e) => setMemberFilter(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
              >
                <option value="all">All Assigned Members</option>
                <option value="unassigned">Unassigned Only</option>
                {teamRoster.map((r) => (
                  <option key={r.email} value={r.email}>
                    {r.email}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative flex items-center">
              <Calendar className="w-3.5 h-3.5 text-zinc-400 absolute left-3 pointer-events-none" />
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
              >
                <option value="all">All Dates</option>
                <option value="today">Last 24 Hours</option>
                <option value="week">Last 7 Days</option>
              </select>
            </div>
          </div>

          {globalNotice && (
            <div className="px-4 py-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-semibold text-emerald-300 flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{globalNotice}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT: Filtered Arrived Clients Queue */}
            <div className="lg:col-span-7 space-y-4">
              <h2 className="text-base font-extrabold text-white flex items-center space-x-2">
                <ClipboardCheck className="w-4 h-4 text-emerald-400" />
                <span>
                  Arrived Clients &amp; Support Cases ({filteredNotifications.length})
                </span>
              </h2>

              {filteredNotifications.length === 0 ? (
                <div className="rounded-2xl bg-[#101624] border border-white/10 p-8 text-center text-xs text-zinc-400">
                  No cases match the current filters.
                </div>
              ) : (
                filteredNotifications.map((item) => {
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
                              <span>{item.timeSpentOnSiteSec}s</span>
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

            {/* RIGHT: Log Arrived Email / Discussion Client */}
            <form
              onSubmit={(e) => submitNewClientDiscussion(e, false)}
              className="lg:col-span-5 rounded-2xl bg-[#101624] border border-white/14 p-5 sm:p-6 space-y-4 lg:sticky lg:top-20"
            >
              <div className="flex items-start space-x-2.5">
                <UserCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-base font-black text-white">
                    Log Arrived Email / Discussion Client
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Record clients who emailed or spoke with your team directly. Leave Name blank to save as <code className="text-emerald-300">unknown</code>.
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
                    placeholder="e.g., Shared Standard plan details and scheduled follow-up..."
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
      </main>
    </div>
  );
};
