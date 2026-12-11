import { useState } from 'react';
import type { ChangeEvent, FC, FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Database,
  Download,
  Mail,
  PlugZap,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  deleteOutboundJobAdmin,
  executeLegacyImportRows,
  previewLegacyImportRows,
  retryOutboundJob,
  saveSlaSettings,
  syncIntegrationsFromServer,
  testEmailIntegration,
  triggerSlaCheckNow,
} from '../../services/crmService';
import type {
  IntegrationStatusRecord,
  LegacyImportRow,
  OutboundJobRecord,
  SlaSettingsRecord,
  WebhookEventRecord,
} from '../../types/platform';

interface SlaSettingsPanelProps {
  slaSettings: SlaSettingsRecord | null;
  onUpdated: () => void;
}

export const AdminSlaSettingsPanel: FC<SlaSettingsPanelProps> = ({
  slaSettings,
  onUpdated,
}) => {
  const [firstRemMin, setFirstRemMin] = useState(
    slaSettings?.first_reminder_minutes ?? 180
  );
  const [escMin, setEscMin] = useState(slaSettings?.escalation_minutes ?? 240);
  const [supportEmail, setSupportEmail] = useState(
    slaSettings?.support_email || 'support@growthpulse.qzz.io'
  );
  const [adminEmail, setAdminEmail] = useState(
    slaSettings?.admin_notification_email || 'admin@growthpulse.qzz.io'
  );
  const [extraRecipients, setExtraRecipients] = useState(
    (slaSettings?.escalation_recipients || []).join(', ')
  );
  const [timezone, setTimezone] = useState(slaSettings?.timezone || 'Asia/Kolkata');
  const [useBusinessHours, setUseBusinessHours] = useState(
    Boolean(slaSettings?.use_business_hours)
  );
  const [startHour, setStartHour] = useState(slaSettings?.business_start_hour ?? 9);
  const [endHour, setEndHour] = useState(slaSettings?.business_end_hour ?? 19);
  const [businessDays, setBusinessDays] = useState<number[]>(
    slaSettings?.business_days || [1, 2, 3, 4, 5, 6]
  );
  const [holidaysText, setHolidaysText] = useState(
    (slaSettings?.holidays || []).join(', ')
  );
  const [crmBaseUrl, setCrmBaseUrl] = useState(slaSettings?.crm_base_url || '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const toggleDay = (d: number) => {
    setBusinessDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort()
    );
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await saveSlaSettings({
        first_reminder_minutes: Number(firstRemMin),
        escalation_minutes: Number(escMin),
        support_email: supportEmail.trim(),
        admin_notification_email: adminEmail.trim(),
        escalation_recipients: extraRecipients
          .split(',')
          .map((s) => s.trim())
          .filter((s) => s.includes('@')),
        timezone: timezone.trim() || 'Asia/Kolkata',
        use_business_hours: useBusinessHours,
        business_days: businessDays.length ? businessDays : [1, 2, 3, 4, 5],
        business_start_hour: Number(startHour),
        business_end_hour: Number(endHour),
        holidays: holidaysText
          .split(',')
          .map((s) => s.trim())
          .filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s)),
        crm_base_url: crmBaseUrl.trim(),
      });
      setMsg({ ok: true, text: 'SLA configuration persisted to PostgreSQL.' });
      onUpdated();
    } catch (err) {
      setMsg({
        ok: false,
        text: err instanceof Error ? err.message : 'Failed saving SLA settings.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRunSla = async () => {
    setBusy(true);
    setMsg(null);
    const res = await triggerSlaCheckNow();
    setBusy(false);
    if (!res.ok) {
      setMsg({ ok: false, text: res.error || 'SLA worker execution failed.' });
    } else {
      setMsg({
        ok: true,
        text: `SLA & Outbox cycle ran: ${JSON.stringify(res.data?.sla || {})}, outbox jobs processed: ${res.data?.jobsProcessed ?? 0}.`,
      });
      onUpdated();
    }
  };

  const dayNames = [
    [1, 'Mon'],
    [2, 'Tue'],
    [3, 'Wed'],
    [4, 'Thu'],
    [5, 'Fri'],
    [6, 'Sat'],
    [7, 'Sun'],
  ] as const;

  return (
    <div className="space-y-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-white">SLA &amp; Escalation Automation Settings</h2>
          <p className="text-zinc-400">
            Backend-operated reminders run autonomously via Supabase Cron &amp; Edge Worker even when all browsers are closed.
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() => void handleRunSla()}
          className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black inline-flex items-center space-x-1.5 cursor-pointer"
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Run SLA &amp; Outbox Cycle Now</span>
        </button>
      </div>

      {msg && (
        <div
          className={`p-3 rounded-xl border flex items-center space-x-2 ${
            msg.ok
              ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200'
              : 'bg-rose-500/15 border-rose-500/35 text-rose-200'
          }`}
        >
          {msg.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
          <span>{msg.text}</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-[#101624] border border-white/12 p-5 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-zinc-400 mb-1">First Reminder Interval (minutes)</label>
            <input
              type="number"
              min={1}
              value={firstRemMin}
              onChange={(e) => setFirstRemMin(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
            />
            <span className="text-[10px] text-zinc-500">Default: 180 min (3 hours)</span>
          </div>
          <div>
            <label className="block text-zinc-400 mb-1">Admin Escalation Interval (minutes)</label>
            <input
              type="number"
              min={2}
              value={escMin}
              onChange={(e) => setEscMin(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
            />
            <span className="text-[10px] text-zinc-500">Default: 240 min (4 hours)</span>
          </div>
          <div>
            <label className="block text-zinc-400 mb-1">Time Zone</label>
            <input
              type="text"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-zinc-400 mb-1">Customer Support Team Email</label>
            <input
              type="email"
              required
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-zinc-400 mb-1">Admin Escalation Notification Email</label>
            <input
              type="email"
              required
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-zinc-400 mb-1">Additional Escalation Recipients (comma-separated)</label>
            <input
              type="text"
              value={extraRecipients}
              onChange={(e) => setExtraRecipients(e.target.value)}
              placeholder="director@growthpulse.qzz.io, lead@growthpulse.qzz.io"
              className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-zinc-400 mb-1">Protected CRM Ticket Base URL (for alert links)</label>
            <input
              type="url"
              value={crmBaseUrl}
              onChange={(e) => setCrmBaseUrl(e.target.value)}
              placeholder="https://contact.growthpulse.qzz.io"
              className="w-full px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white font-mono"
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#0B101B] border border-white/10 space-y-3">
          <label className="inline-flex items-center space-x-2 font-bold text-white cursor-pointer">
            <input
              type="checkbox"
              checked={useBusinessHours}
              onChange={(e) => setUseBusinessHours(e.target.checked)}
              className="accent-emerald-500"
            />
            <span>Calculate SLA using Business Operating Hours only (unchecked = 24/7 elapsed clock hours)</span>
          </label>

          {useBusinessHours && (
            <div className="space-y-3 pt-2 border-t border-white/8">
              <div className="flex flex-wrap gap-1.5">
                {dayNames.map(([num, label]) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => toggleDay(num)}
                    className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                      businessDays.includes(num)
                        ? 'bg-emerald-500 text-zinc-950'
                        : 'bg-white/8 text-zinc-400'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Start Hour (0–23)</label>
                  <input
                    type="number"
                    min={0}
                    max={23}
                    value={startHour}
                    onChange={(e) => setStartHour(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/12 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">End Hour (1–24)</label>
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={endHour}
                    onChange={(e) => setEndHour(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/12 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Holidays (YYYY-MM-DD CSV)</label>
                  <input
                    type="text"
                    value={holidaysText}
                    onChange={(e) => setHolidaysText(e.target.value)}
                    placeholder="2026-01-26, 2026-08-15"
                    className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/12 text-white font-mono"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={busy}
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black cursor-pointer"
        >
          {busy ? 'Saving...' : 'Save SLA Rules'}
        </button>
      </form>
    </div>
  );
};

interface IntegrationsAndOutboxPanelProps {
  integrations: IntegrationStatusRecord[];
  outboundJobs: OutboundJobRecord[];
  webhookEvents: WebhookEventRecord[];
  onRefresh: () => void;
}

export const AdminIntegrationsPanel: FC<IntegrationsAndOutboxPanelProps> = ({
  integrations,
  outboundJobs,
  webhookEvents,
  onRefresh,
}) => {
  const [busy, setBusy] = useState(false);
  const [testRecipient, setTestRecipient] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleSyncHealth = async () => {
    setBusy(true);
    setFeedback(null);
    const res = await syncIntegrationsFromServer();
    setBusy(false);
    if (!res.ok) {
      setFeedback({ ok: false, msg: res.error || 'Health check failed' });
    } else {
      setFeedback({ ok: true, msg: 'Live server integration status refreshed.' });
      onRefresh();
    }
  };

  const handleTestEmail = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await testEmailIntegration(testRecipient);
    setBusy(false);
    if (!res.ok || !res.data?.ok) {
      setFeedback({
        ok: false,
        msg: res.data?.error || res.error || 'Email connection test failed (Not Connected).',
      });
    } else {
      setFeedback({
        ok: true,
        msg: `Email test dispatched via ${res.data.provider}!`,
      });
    }
    onRefresh();
  };

  const handleRetryJob = async (jobId: string) => {
    setBusy(true);
    setFeedback(null);
    const res = await retryOutboundJob(jobId);
    setBusy(false);
    if (!res.ok || !res.data?.ok) {
      setFeedback({ ok: false, msg: res.error || res.data?.error || 'Retry failed' });
    } else {
      setFeedback({
        ok: true,
        msg: `Job retried (current status: ${res.data.job?.status || 'UPDATED'})`,
      });
    }
    onRefresh();
  };

  const handleDismissJob = async (jobId: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      await deleteOutboundJobAdmin(jobId);
      setFeedback({ ok: true, msg: 'Removed obsolete job from queue.' });
      onRefresh();
    } catch (err) {
      setFeedback({ ok: false, msg: err instanceof Error ? err.message : 'Dismiss failed' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-white">Integrations, Outbox Queue &amp; Webhooks</h2>
          <p className="text-zinc-400">
            Displays real server-verified connection status. Missing credentials always report Not Connected honestly.
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() => void handleSyncHealth()}
          className="px-3.5 py-2 rounded-xl bg-white text-black font-black inline-flex items-center space-x-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
          <span>Verify Live Secret Status</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-xl border flex items-center space-x-2 ${
            feedback.ok
              ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200'
              : 'bg-rose-500/15 border-rose-500/35 text-rose-200'
          }`}
        >
          {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <ShieldAlert className="w-4 h-4 shrink-0" />}
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* 6 Integration Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {integrations.map((item) => (
          <div
            key={item.integration_key}
            className={`rounded-2xl border p-4 space-y-2.5 ${
              item.connected
                ? 'bg-[#0E1817] border-emerald-500/35'
                : 'bg-[#101624] border-white/12'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="font-black text-white flex items-center space-x-1.5">
                <PlugZap className={`w-4 h-4 ${item.connected ? 'text-emerald-400' : 'text-amber-400'}`} />
                <span>{item.display_name}</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                  item.connected
                    ? 'bg-emerald-500 text-zinc-950'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/35'
                }`}
              >
                {item.connected ? 'CONNECTED' : 'NOT CONNECTED'}
              </span>
            </div>

            <div className="text-[11px] text-zinc-300">
              Provider: <span className="font-mono text-white">{item.provider_name}</span> ({item.config_completeness}%)
            </div>
            {item.last_sync_at && (
              <div className="text-[10px] text-zinc-400 font-mono">
                Last Sync: {new Date(item.last_sync_at).toLocaleString()}
              </div>
            )}
            {item.last_event_at && (
              <div className="text-[10px] text-emerald-400 font-mono">
                Last Event: {new Date(item.last_event_at).toLocaleString()}
              </div>
            )}
            {item.last_error && (
              <div className="p-2 rounded-lg bg-rose-500/12 border border-rose-500/30 text-[10px] text-rose-200">
                Error: {item.last_error}
              </div>
            )}
            {Array.isArray((item.details as { missing?: string[] })?.missing) &&
              (item.details as { missing: string[] }).missing.length > 0 && (
                <div className="text-[10px] text-amber-300 font-mono">
                  Missing secrets: {(item.details as { missing: string[] }).missing.join(', ')}
                </div>
              )}
          </div>
        ))}
      </div>

      {/* Email Verification Tester */}
      <form
        onSubmit={handleTestEmail}
        className="rounded-2xl bg-[#101624] border border-white/12 p-4 flex flex-wrap items-center gap-3"
      >
        <div className="font-bold text-white flex items-center space-x-1.5">
          <Mail className="w-4 h-4 text-sky-400" />
          <span>Test Outbound Email Provider:</span>
        </div>
        <input
          type="email"
          required
          value={testRecipient}
          onChange={(e) => setTestRecipient(e.target.value)}
          placeholder="your-inbox@example.com"
          className="flex-1 min-w-[220px] px-3 py-2 rounded-xl bg-[#0B101B] border border-white/12 text-white"
        />
        <button
          type="submit"
          disabled={busy}
          className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-zinc-950 font-black inline-flex items-center space-x-1.5 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Send Verification Email</span>
        </button>
      </form>

      {/* Outbox & Failed Jobs Monitor */}
      <div className="rounded-2xl bg-[#101624] border border-white/12 p-5 space-y-3">
        <h3 className="text-sm font-black text-white">
          Outbound Communication Jobs ({outboundJobs.length})
        </h3>
        {outboundJobs.length === 0 ? (
          <p className="text-zinc-400">No outbound jobs queued yet.</p>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {outboundJobs.map((job) => {
              const isFailed =
                job.status === 'FAILED' || job.status === 'BOUNCED' || job.status === 'DEAD_LETTER';
              return (
                <div
                  key={job.id}
                  className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 ${
                    isFailed ? 'bg-[#191013] border-rose-500/40' : 'bg-[#0B101B] border-white/8'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-white">{job.job_type}</span>
                      <span className="font-mono text-zinc-400">{job.recipient}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-black ${
                          isFailed
                            ? 'bg-rose-500 text-white'
                            : job.status === 'SENT' || job.status === 'ACCEPTED' || job.status === 'DELIVERED'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-400/20 text-amber-300'
                        }`}
                      >
                        {job.status} (tries: {job.attempt_count}/{job.max_attempts})
                      </span>
                    </div>
                    {job.last_error && (
                      <div className="text-[11px] text-rose-300">{job.last_error}</div>
                    )}
                    <div className="text-[10px] text-zinc-500 font-mono">
                      Ref: {job.payload_reference} · Created: {new Date(job.created_at).toLocaleString()}
                    </div>
                  </div>

                  {job.status !== 'SENT' && job.status !== 'ACCEPTED' && job.status !== 'DELIVERED' && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleRetryJob(job.id)}
                        className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black inline-flex items-center space-x-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Retry Job</span>
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleDismissJob(job.id)}
                        title="Dismiss old test job"
                        className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-rose-500/20 text-zinc-300 hover:text-rose-200 font-bold inline-flex items-center space-x-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Dismiss</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Inbound Webhook Events Audit */}
      <div className="rounded-2xl bg-[#101624] border border-white/12 p-5 space-y-3">
        <h3 className="text-sm font-black text-white">
          Webhook Event Deduplication Log ({webhookEvents.length})
        </h3>
        {webhookEvents.length === 0 ? (
          <p className="text-zinc-400">No inbound webhook events processed yet.</p>
        ) : (
          <div className="space-y-1.5 max-h-56 overflow-y-auto">
            {webhookEvents.map((ev) => (
              <div
                key={ev.id}
                className="p-2.5 rounded-xl bg-[#0B101B] border border-white/8 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <span className="font-mono text-emerald-400 mr-2">{ev.provider}</span>
                  <span className="text-white font-semibold mr-2">{ev.event_type}</span>
                  <span className="font-mono text-[10px] text-zinc-500">{ev.external_event_id}</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-white/10 font-mono text-[10px]">
                  {ev.processing_status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface BackupMigrationPanelProps {
  onExportJsonBackup: () => void;
  onImported: () => void;
}

export const AdminMigrationPanel: FC<BackupMigrationPanelProps> = ({
  onExportJsonBackup,
  onImported,
}) => {
  const [rawInput, setRawInput] = useState('');
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof previewLegacyImportRows>> | null>(
    null
  );
  const [result, setResult] = useState<Awaited<ReturnType<typeof executeLegacyImportRows>> | null>(
    null
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const scanCurrentBrowserDrafts = () => {
    try {
      const legacyLeadsRaw =
        localStorage.getItem('growthpulse_crm_leads_v4') ||
        localStorage.getItem('predator_crm_leads_v4');
      const v5DraftsRaw =
        localStorage.getItem('growthpulse_unsynced_public_drafts_v5') ||
        localStorage.getItem('predator_unsynced_public_drafts_v5');
      const items: LegacyImportRow[] = [];

      if (legacyLeadsRaw) {
        const parsed = JSON.parse(legacyLeadsRaw) as Array<Record<string, unknown>>;
        for (const l of parsed) {
          items.push({
            legacyId: String(l.id || ''),
            name: String(l.name || 'Unknown'),
            email: l.email ? String(l.email) : undefined,
            channel: l.channel ? String(l.channel) : 'Website Email',
            isComplaint: Boolean(l.isComplaint),
            requirement: String(l.clientRequirement || l.notes || ''),
            solution: l.solutionProvided ? String(l.solutionProvided) : '',
            status: l.status ? String(l.status) : 'New',
            createdAt: l.createdAt ? String(l.createdAt) : undefined,
          });
        }
      }
      if (v5DraftsRaw) {
        const drafts = JSON.parse(v5DraftsRaw) as Array<Record<string, unknown>>;
        for (const d of drafts) {
          items.push({
            legacyId: String(d.id || ''),
            name: String(d.name || 'Offline Draft'),
            email: d.email ? String(d.email) : undefined,
            phone: d.phone ? String(d.phone) : undefined,
            channel: String(d.channel || 'Website Email'),
            isComplaint: Boolean(d.isComplaint),
            requirement: String(d.notes || ''),
            status: 'New',
            createdAt: d.createdAt ? String(d.createdAt) : undefined,
          });
        }
      }

      if (items.length === 0) {
        setError('No legacy records found in this specific browser storage.');
        return;
      }
      setError('');
      setRawInput(JSON.stringify(items, null, 2));
    } catch {
      setError('Failed reading browser storage.');
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setRawInput(reader.result);
    };
    reader.readAsText(file);
  };

  const parseRows = (): LegacyImportRow[] => {
    const trimmed = rawInput.trim();
    if (!trimmed) throw new Error('Paste JSON array or upload backup file first.');
    const parsed = JSON.parse(trimmed) as Array<Record<string, unknown>>;
    if (!Array.isArray(parsed)) throw new Error('Expected a JSON array of records.');
    return parsed.map((r, i) => ({
      legacyId: String(r.legacyId || r.id || `IMP-${i + 1}`),
      name: String(r.name || r.full_name || 'Unknown'),
      email: r.email ? String(r.email) : undefined,
      phone: r.phone ? String(r.phone) : undefined,
      channel: r.channel ? String(r.channel) : 'Website Email',
      isComplaint: Boolean(r.isComplaint),
      requirement: String(r.requirement || r.clientRequirement || r.notes || ''),
      solution: String(r.solution || r.solutionProvided || ''),
      status: String(r.status || 'New'),
      createdAt: r.createdAt ? String(r.createdAt) : undefined,
    }));
  };

  const handlePreview = async () => {
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const rows = parseRows();
      const prev = await previewLegacyImportRows(rows);
      setPreview(prev);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Preview parsing failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleExecute = async () => {
    if (!preview) return;
    setBusy(true);
    setError('');
    try {
      const readyRows = preview.items
        .filter((i) => i.status === 'READY')
        .map((i) => i.row);
      const res = await executeLegacyImportRows(readyRows);
      setResult(res);
      setPreview(null);
      onImported();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-white">Backup, Legacy Data Recovery &amp; Migration</h2>
          <p className="text-zinc-400">
            Export central PostgreSQL backups or safely import exported legacy browser/JSON records with duplicate detection.
          </p>
        </div>

        <button
          type="button"
          onClick={onExportJsonBackup}
          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black inline-flex items-center space-x-1.5 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download Central CRM JSON Backup</span>
        </button>
      </div>

      <div className="p-4 rounded-xl bg-[#101624] border border-white/12 space-y-3">
        <div className="font-bold text-white flex items-center space-x-2">
          <Database className="w-4 h-4 text-sky-400" />
          <span>Legacy Record Importer (Dry-Run Preview + Deduplication)</span>
        </div>
        <p className="text-zinc-400">
          Note: Legacy browser <code className="text-zinc-200">localStorage</code> data resides only on the individual device/browser where it was originally saved. Use this tool on any historical device or with an exported JSON backup file.
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={scanCurrentBrowserDrafts}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/18 text-white font-bold cursor-pointer"
          >
            Scan This Browser&apos;s Legacy Storage
          </button>

          <label className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/18 text-white font-bold inline-flex items-center space-x-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Load JSON File</span>
            <input type="file" accept=".json,application/json" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        <textarea
          rows={6}
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder='[{"legacyId":"LD-1001","name":"Client Name","email":"client@example.com","requirement":"Website Development","status":"New"}]'
          className="w-full p-3 rounded-xl bg-[#0B101B] border border-white/12 font-mono text-[11px] text-white"
        />

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-200">
            {error}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handlePreview()}
            className="px-4 py-2 rounded-xl bg-white text-black font-black cursor-pointer"
          >
            Preview Migration &amp; Check Duplicates
          </button>
          {preview && preview.readyCount > 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleExecute()}
              className="px-4 py-2 rounded-xl bg-emerald-500 text-zinc-950 font-black cursor-pointer"
            >
              Execute Import ({preview.readyCount} Ready Records)
            </button>
          )}
        </div>

        {preview && (
          <div className="p-4 rounded-xl bg-[#0B101B] border border-white/10 space-y-2">
            <div className="font-bold text-white">
              Preview Summary: {preview.readyCount} Ready · {preview.duplicateCount} Duplicates Skipped ·{' '}
              {preview.invalidCount} Invalid
            </div>
            <div className="max-h-44 overflow-y-auto space-y-1">
              {preview.items.map((it, idx) => (
                <div key={idx} className="flex justify-between gap-2 text-[11px] border-t border-white/5 pt-1">
                  <span className="font-mono text-zinc-300">
                    {it.row.legacyId} · {it.row.name}
                  </span>
                  <span
                    className={
                      it.status === 'READY'
                        ? 'text-emerald-400 font-bold'
                        : it.status === 'DUPLICATE'
                        ? 'text-amber-300'
                        : 'text-rose-400'
                    }
                  >
                    {it.status} {it.reason ? `(${it.reason})` : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {result && (
          <div className="p-4 rounded-xl bg-emerald-500/12 border border-emerald-500/30 space-y-1.5 text-emerald-200">
            <div className="font-black">
              Migration Complete: {result.imported} Imported · {result.duplicates} Duplicates Skipped ·{' '}
              {result.failed.length} Failed
            </div>
            {result.failed.map((f) => (
              <div key={f.legacyId} className="text-rose-300 text-[11px]">
                {f.legacyId}: {f.error}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
