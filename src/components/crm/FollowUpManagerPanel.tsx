import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { Calendar, CheckCircle2, Clock, ExternalLink, RefreshCw } from 'lucide-react';
import { completeFollowUp, listFollowUps } from '../../services/crmService';
import type { FollowUpRecord } from '../../types/platform';

type FollowUpView = 'due_today' | 'upcoming' | 'overdue' | 'completed' | 'mine' | 'all';

interface FollowUpManagerPanelProps {
  currentUserId: string;
  onOpenTicket: (ticketId: string) => void;
  refreshSignal: number;
}

export const FollowUpManagerPanel: FC<FollowUpManagerPanelProps> = ({
  currentUserId,
  onOpenTicket,
  refreshSignal,
}) => {
  const [view, setView] = useState<FollowUpView>('due_today');
  const [rows, setRows] = useState<FollowUpRecord[]>([]);
  const [loadedKey, setLoadedKey] = useState('');
  const [error, setError] = useState('');
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [completionNotes, setCompletionNotes] = useState<Record<string, string>>({});
  const [mountNowMs, setMountNowMs] = useState<number>(() => Date.now());

  const [reloadNonce, setReloadNonce] = useState(0);
  const currentKey = `${view}:${currentUserId}:${refreshSignal}:${reloadNonce}`;
  const loading = loadedKey !== currentKey;

  useEffect(() => {
    let active = true;
    const key = `${view}:${currentUserId}:${refreshSignal}:${reloadNonce}`;
    void listFollowUps(view, currentUserId)
      .then((data) => {
        if (!active) return;
        setRows(data);
        setMountNowMs(Date.now());
        setLoadedKey(key);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed loading follow-ups');
          setLoadedKey(key);
        }
      });
    return () => {
      active = false;
    };
  }, [view, currentUserId, refreshSignal, reloadNonce]);

  const handleComplete = async (row: FollowUpRecord) => {
    setCompletingId(row.id);
    setError('');
    try {
      await completeFollowUp(
        row.id,
        currentUserId,
        row.ticket_id,
        completionNotes[row.id] || 'Completed scheduled follow-up'
      );
      setReloadNonce((n) => n + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed completing follow-up');
    } finally {
      setCompletingId(null);
    }
  };

  const tabs: Array<{ id: FollowUpView; label: string }> = [
    { id: 'due_today', label: 'Due Today' },
    { id: 'overdue', label: 'Overdue' },
    { id: 'upcoming', label: 'Upcoming' },
    { id: 'mine', label: 'Assigned to Me' },
    { id: 'completed', label: 'Completed' },
    { id: 'all', label: 'All' },
  ];

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-white">Follow-Up Management</h2>
          <p className="text-zinc-400">
            Separate scheduled follow-ups tracked independently from initial response SLAs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setReloadNonce((n) => n + 1)}
          className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-bold inline-flex items-center space-x-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setView(t.id)}
            className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer ${
              view === t.id
                ? 'bg-white text-black'
                : 'bg-[#101624] text-zinc-300 border border-white/10 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-200">
          {error}
        </div>
      )}

      {rows.length === 0 ? (
        <div className="rounded-2xl bg-[#101624] border border-white/10 p-8 text-center text-zinc-400">
          {loading ? 'Loading scheduled follow-ups...' : 'No follow-ups in this view.'}
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => {
            const isOverdue =
              row.status === 'PENDING' && new Date(row.scheduled_at).getTime() < mountNowMs;
            return (
              <div
                key={row.id}
                className={`rounded-2xl border p-4 space-y-2.5 ${
                  isOverdue
                    ? 'bg-[#181114] border-rose-500/40'
                    : 'bg-[#101624] border-white/12'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-emerald-400 font-bold">
                      {row.ticket?.ticket_number || row.ticket_id}
                    </span>
                    <span className="font-black text-white">
                      {row.customer?.full_name || 'Customer'}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white/10 text-zinc-300">
                      {row.channel}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded font-bold ${
                        row.status === 'COMPLETED'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : isOverdue
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-amber-400/20 text-amber-300'
                      }`}
                    >
                      {isOverdue ? 'OVERDUE' : row.status}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-zinc-400 font-mono inline-flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{new Date(row.scheduled_at).toLocaleString()}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenTicket(row.ticket_id)}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold inline-flex items-center space-x-1 cursor-pointer"
                    >
                      <span>Open Ticket</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-zinc-300">
                  <div>
                    <span className="text-zinc-500">Reason: </span>
                    {row.reason}
                  </div>
                  <div>
                    <span className="text-zinc-500">Next Action: </span>
                    {row.next_action}
                  </div>
                  <div>
                    <span className="text-zinc-500">Assigned: </span>
                    {row.assignee?.full_name || 'Unassigned'}
                  </div>
                </div>

                {row.status === 'PENDING' && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-white/8">
                    <input
                      type="text"
                      value={completionNotes[row.id] || ''}
                      onChange={(e) =>
                        setCompletionNotes((p) => ({ ...p, [row.id]: e.target.value }))
                      }
                      placeholder="Outcome note before completing follow-up..."
                      className="flex-1 min-w-[200px] px-3 py-1.5 rounded-xl bg-[#0B101B] border border-white/12 text-white"
                    />
                    <button
                      type="button"
                      disabled={completingId === row.id}
                      onClick={() => void handleComplete(row)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black inline-flex items-center space-x-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {completingId === row.id ? 'Completing...' : 'Complete Follow-Up'}
                      </span>
                    </button>
                  </div>
                )}

                {row.status === 'COMPLETED' && row.completed_at && (
                  <div className="text-[11px] text-emerald-400 inline-flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>
                      Completed {new Date(row.completed_at).toLocaleString()} — {row.notes}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
