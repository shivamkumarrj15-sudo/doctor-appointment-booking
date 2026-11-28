import { useState } from 'react';
import type { FC } from 'react';
import { 
  Calendar, 
  Search, 
  Download, 
  Clock, 
  MessageSquare, 
  Edit3, 
  Video, 
  Building2, 
  TrendingUp,
  Filter
} from 'lucide-react';
import { useAgencyData } from '../../../context/AgencyDataContext';
import { exportAppointmentsToExcel } from '../../../utils/excelExport';
import type { Appointment } from '../../../types/agency';

export const CRMAppointments: FC = () => {
  const { appointments, updateAppointment } = useAgencyData();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempNotes, setTempNotes] = useState('');
  const [tempOutcome, setTempOutcome] = useState<Appointment['dealOutcome']>('Pending Discussion');

  // Filtered Appointments
  const filtered = appointments.filter((a) => {
    const matchesSearch =
      a.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.phone.includes(searchTerm) ||
      a.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.service.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Analytics Metrics
  const totalCount = appointments.length;
  const scheduledCount = appointments.filter((a) => a.status === 'Scheduled').length;
  const completedCount = appointments.filter((a) => a.status === 'Completed').length;
  const convertedCount = appointments.filter((a) => a.dealOutcome === 'Converted to Client').length;
  const conversionRate = totalCount > 0 ? Math.round((convertedCount / totalCount) * 100) : 0;

  const handleStartEdit = (appt: Appointment) => {
    setEditingId(appt.id);
    setTempNotes(appt.discussionNotes || '');
    setTempOutcome(appt.dealOutcome || 'Pending Discussion');
  };

  const handleSaveEdit = (id: string) => {
    updateAppointment(id, {
      discussionNotes: tempNotes,
      dealOutcome: tempOutcome,
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Excel Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <Calendar className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-black text-slate-900">
              Appointments & Strategy Calls CRM
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            वेबसाइट से बुक हुई सभी 1-on-1 कॉल्स, मीटिंग नोट्स ('क्या बात हुई') और कन्वर्जन आउटकम
          </p>
        </div>

        <button
          onClick={() => exportAppointmentsToExcel(filtered)}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Export Appointments (.CSV Excel)</span>
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs text-slate-500 font-medium">कुल अपॉइंटमेंट्स</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{totalCount}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs text-indigo-600 font-medium">Scheduled / Completed</span>
          <div className="text-2xl font-black text-indigo-600 mt-1">
            {scheduledCount} <span className="text-xs text-slate-400 font-normal">/ {completedCount} Done</span>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs text-emerald-600 font-medium">सफल ग्राहक बने (Converted)</span>
          <div className="text-2xl font-black text-emerald-600 mt-1">{convertedCount}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-xs text-amber-600 font-medium flex items-center space-x-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>कन्वर्जन रेट</span>
          </span>
          <div className="text-2xl font-black text-amber-600 mt-1">{conversionRate}%</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="नाम, फ़ोन या सेवा से खोजें..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center space-x-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1 mr-0.5" />
          {(['all', 'Scheduled', 'Completed', 'Follow-up Needed', 'Cancelled'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'all' ? 'All' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Appointments List */}
      <div className="space-y-3.5">
        {filtered.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-sm">
            कोई अपॉइंटमेंट रिकॉर्ड नहीं मिला।
          </div>
        ) : (
          filtered.map((appt) => (
            <div
              key={appt.id}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow transition-shadow"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                
                {/* Left Info */}
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {appt.id}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        appt.status === 'Scheduled'
                          ? 'bg-indigo-100 text-indigo-700'
                          : appt.status === 'Completed'
                          ? 'bg-emerald-100 text-emerald-700'
                          : appt.status === 'Follow-up Needed'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {appt.status}
                    </span>
                    {appt.dealOutcome && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-orange-50 text-orange-700 border border-orange-200">
                        {appt.dealOutcome}
                      </span>
                    )}
                  </div>

                  <div>
                    <h4 className="text-base font-black text-slate-900">{appt.clientName}</h4>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-0.5">
                      <span>फ़ोन: <strong className="text-slate-700">{appt.phone}</strong></span>
                      {appt.email && <span>ईमेल: {appt.email}</span>}
                      <span>सेवा: <strong className="text-indigo-600">{appt.service}</strong></span>
                    </div>
                  </div>

                  {/* Scheduled Slot Badge */}
                  <div className="flex items-center space-x-3 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <div className="flex items-center space-x-1.5 text-slate-700 font-semibold">
                      <Calendar className="w-4 h-4 text-indigo-600" />
                      <span>{appt.date}</span>
                    </div>
                    <div className="flex items-center space-x-1.5 text-slate-700 font-semibold">
                      <Clock className="w-4 h-4 text-orange-500" />
                      <span>{appt.timeSlot}</span>
                    </div>
                    <div className="flex items-center space-x-1.5 text-slate-600">
                      {appt.consultMode === 'whatsapp_call' ? (
                        <MessageSquare className="w-4 h-4 text-emerald-600" />
                      ) : appt.consultMode === 'google_meet' ? (
                        <Video className="w-4 h-4 text-blue-600" />
                      ) : (
                        <Building2 className="w-4 h-4 text-slate-600" />
                      )}
                      <span>
                        {appt.consultMode === 'whatsapp_call'
                          ? 'WhatsApp Call'
                          : appt.consultMode === 'google_meet'
                          ? 'Google Meet Video'
                          : 'Office Visit'}
                      </span>
                    </div>
                  </div>

                  {/* Discussion Notes Section */}
                  <div className="text-xs">
                    <div className="text-slate-500 font-bold mb-1 flex items-center justify-between">
                      <span>मीटिंग में क्या बात हुई (Discussion Notes):</span>
                      {editingId !== appt.id && (
                        <button
                          onClick={() => handleStartEdit(appt)}
                          className="text-indigo-600 hover:text-indigo-800 flex items-center space-x-1 font-semibold cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>नोट्स अपडेट करें</span>
                        </button>
                      )}
                    </div>

                    {editingId === appt.id ? (
                      <div className="space-y-2 bg-indigo-50/50 p-3 rounded-xl border border-indigo-200">
                        <textarea
                          rows={3}
                          value={tempNotes}
                          onChange={(e) => setTempNotes(e.target.value)}
                          placeholder="अपॉइंटमेंट की मुख्य बातें, बजट, या फॉलो-अप डेट दर्ज करें..."
                          className="w-full p-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                        />
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <span className="text-[11px] font-bold text-slate-600">डील आउटकम:</span>
                            <select
                              value={tempOutcome}
                              onChange={(e) => setTempOutcome(e.target.value as Appointment['dealOutcome'])}
                              className="px-2 py-1 bg-white border border-slate-300 rounded text-[11px] font-semibold text-slate-700"
                            >
                              <option value="Pending Discussion">Pending Discussion</option>
                              <option value="Converted to Client">Converted to Client (डील फाइनल)</option>
                              <option value="Follow-up Scheduled">Follow-up Scheduled (दोबारा बात)</option>
                              <option value="Lost">Lost (रुचि नहीं)</option>
                            </select>
                          </div>
                          <div className="space-x-1.5">
                            <button
                              onClick={() => setEditingId(null)}
                              className="px-2.5 py-1 text-[11px] font-bold text-slate-500 hover:bg-slate-200 rounded"
                            >
                              रद्द करें
                            </button>
                            <button
                              onClick={() => handleSaveEdit(appt.id)}
                              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold rounded shadow-sm"
                            >
                              सुरक्षित करें
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-700 leading-relaxed font-mono text-[11px]">
                        {appt.discussionNotes || 'कोई नोट्स दर्ज नहीं किए गए हैं।'}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Actions */}
                <div className="flex flex-row lg:flex-col items-center lg:items-end gap-2 shrink-0 pt-2 lg:pt-0">
                  <select
                    value={appt.status}
                    onChange={(e) =>
                      updateAppointment(appt.id, {
                        status: e.target.value as Appointment['status'],
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer shadow-sm"
                  >
                    <option value="Scheduled">Scheduled (तय)</option>
                    <option value="Completed">Completed (संपन्न)</option>
                    <option value="Follow-up Needed">Follow-up Needed</option>
                    <option value="Cancelled">Cancelled (रद्द)</option>
                  </select>

                  <a
                    href={`https://wa.me/91${appt.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                      `नमस्ते ${appt.clientName} जी, शिवम वेब एजेंसी से आपकी अपॉइंटमेंट (Ref: ${appt.id}) के सम्बंध में संपर्क कर रहे हैं।`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-sm cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp पर संपर्क</span>
                  </a>
                </div>

              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
};
