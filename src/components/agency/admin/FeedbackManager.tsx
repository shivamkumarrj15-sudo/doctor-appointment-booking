import type { FC } from 'react';
import { 
  MessageSquareCheck, 
  Clock, 
  Star, 
  CheckCircle, 
  XCircle, 
  UserCheck, 
  Phone
} from 'lucide-react';
import { useAgencyData } from '../../../context/AgencyDataContext';

export const FeedbackManager: FC = () => {
  const { reviews, feedbackTasks, moderateReview, resolveFeedbackTask } = useAgencyData();

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-1">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
            <MessageSquareCheck className="w-4 h-4" />
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            60-Day Retention Care & Public Review Moderation
          </h2>
        </div>
        <p className="text-xs text-slate-500">
          Automated customer satisfaction touchpoints and public testimonial review gate.
        </p>
      </div>

      {/* Section 1: 60-Day Customer Care Tasks */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-amber-600" />
            <h3 className="text-base font-bold text-slate-900">
              60-Day Post-Activation Client Checkups ({feedbackTasks.length})
            </h3>
          </div>
          <span className="text-xs text-slate-400">Scheduled 60 days after commercial activation</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {feedbackTasks.map((task) => (
            <div
              key={task.id}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3 text-xs"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{task.clientName}</h4>
                  <span className="text-blue-600 font-medium text-[11px] block">{task.service}</span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  task.status === 'due' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {task.status}
                </span>
              </div>

              <div className="space-y-1 text-slate-600 text-[11px]">
                <div className="flex items-center space-x-2">
                  <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                  <span>Assigned: {task.accountManager}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>WhatsApp/Phone: {task.phoneOrWhatsApp}</span>
                </div>
                <div className="flex items-center space-x-2 text-amber-800 font-semibold">
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  <span>Due Date: {new Date(task.dueDate).toLocaleDateString()}</span>
                </div>
              </div>

              {task.notes && (
                <div className="bg-white p-2 rounded-lg border border-slate-200 text-[10px] text-slate-600 italic">
                  Note: {task.notes}
                </div>
              )}

              {task.status === 'due' && (
                <div className="pt-2 flex items-center space-x-2">
                  <button
                    onClick={() => resolveFeedbackTask(task.id, 'Client contacted via call. Confirmed high satisfaction with Google Ads CPL.')}
                    className="w-full py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors"
                  >
                    Mark Satisfaction Verified
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Public Review Moderation Queue */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
            <h3 className="text-base font-bold text-slate-900">
              Public Reviews Moderation Desk ({reviews.length})
            </h3>
          </div>
          <span className="text-xs text-slate-400">Only approved reviews display on public website</span>
        </div>

        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="p-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
            >
              <div className="space-y-1.5 max-w-xl">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-slate-900 text-sm">{rev.name}</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-blue-600 font-medium">{rev.service}</span>
                  <span className="text-slate-400">•</span>
                  <div className="flex items-center text-amber-500 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-500 mr-1" />
                    <span>{rev.rating}/5</span>
                  </div>
                </div>

                <p className="text-slate-700 italic">"{rev.comment}"</p>

                <div className="text-[10px] text-slate-400">
                  Consent: {rev.isPublicConsent ? 'Allowed public display' : 'Private feedback'}
                </div>
              </div>

              {/* Status and Action */}
              <div className="flex items-center space-x-2 shrink-0">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                  rev.status === 'approved'
                    ? 'bg-emerald-100 text-emerald-800'
                    : rev.status === 'rejected'
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-amber-100 text-amber-800'
                }`}>
                  {rev.status.replace('_', ' ')}
                </span>

                {rev.status === 'pending_review' && (
                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => moderateReview(rev.id, 'approve')}
                      className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
                      title="Approve Review for Public Site"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => moderateReview(rev.id, 'reject')}
                      className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white"
                      title="Reject Review"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
