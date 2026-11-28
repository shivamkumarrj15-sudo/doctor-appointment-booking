import type { FC } from 'react';
import { ShieldCheck, UserCheck, Clock } from 'lucide-react';
import { useAgencyData } from '../../../context/AgencyDataContext';

export const CRM3Team: FC = () => {
  const { team, clients, tickets } = useAgencyData();

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Title */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-1">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            CRM 3: Agency Team & Operations Workload
          </h2>
        </div>
        <p className="text-xs text-slate-500">
          Staff role allocations, assigned active retainers, open support tickets, and capacity metrics.
        </p>
      </div>

      {/* Team Member Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {team.map((member) => {
          // Dynamic calculation of assigned clients & tickets
          const assignedClientsCount = clients.filter(
            (c) => c.accountManager.includes(member.name)
          ).length;

          const assignedTicketsCount = tickets.filter(
            (t) => t.assignedAgent?.includes(member.name)
          ).length;

          return (
            <div
              key={member.id}
              className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow space-y-4"
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-12 h-12 rounded-2xl ${member.avatarColor} text-white font-black text-base flex items-center justify-center shadow-md`}>
                    {member.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{member.name}</h3>
                    <span className="text-[11px] font-semibold text-blue-600 block">
                      {member.role.replace('_', ' ').toUpperCase()}
                    </span>
                    <span className="text-[10px] text-slate-400">{member.department}</span>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  member.status === 'active'
                    ? 'bg-emerald-100 text-emerald-800'
                    : member.status === 'busy'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-100 text-slate-600'
                }`}>
                  {member.status}
                </span>
              </div>

              {/* Workload Stats */}
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Assigned Clients</span>
                  <span className="text-lg font-black text-slate-800">{assignedClientsCount} Retainers</span>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Support Tickets</span>
                  <span className="text-lg font-black text-slate-800">{assignedTicketsCount} Assigned</span>
                </div>
              </div>

              <div className="pt-2 text-[11px] text-slate-500 space-y-1">
                <div className="flex items-center space-x-2">
                  <UserCheck className="w-3.5 h-3.5 text-blue-500" />
                  <span>Email: {member.email}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Available Mon - Sat (9:30 AM - 7:30 PM)</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
