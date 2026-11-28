import type { FC } from 'react';
import { CreditCard, Receipt, CheckCircle, Clock, FileSpreadsheet } from 'lucide-react';
import { useAgencyData } from '../../../context/AgencyDataContext';
import { exportPaymentsToExcel } from '../../../utils/excelExport';

export const BillingTracker: FC = () => {
  const { clients, payments } = useAgencyData();

  const totalAgreed = clients.reduce((acc, c) => acc + c.agreedAmount, 0);
  const totalPaid = clients.reduce((acc, c) => acc + c.paidAmount, 0);
  const totalBalance = clients.reduce((acc, c) => acc + c.balanceAmount, 0);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Title */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                Billing Ledger & Outstanding Balance Tracker
              </h2>
              <p className="text-xs text-slate-500">
                Contract invoicing, partial payments, and live receivable balances across all active retainers.
              </p>
            </div>
          </div>

          <button
            onClick={() => exportPaymentsToExcel(payments, clients)}
            className="self-start sm:self-auto px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors flex items-center space-x-1.5 cursor-pointer font-bold text-xs"
            title="Download Payments Ledger directly to Microsoft Excel / CSV"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Ledger to Excel ({payments.length})</span>
          </button>
        </div>

        {/* 3 Metric Balance Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Total Contracted Value
            </span>
            <span className="text-2xl font-black text-slate-900">₹{totalAgreed.toLocaleString('en-IN')}</span>
          </div>

          <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200 text-center">
            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">
              Total Revenue Collected
            </span>
            <span className="text-2xl font-black text-emerald-800">₹{totalPaid.toLocaleString('en-IN')}</span>
          </div>

          <div className="bg-rose-50 p-4 rounded-xl border border-rose-200 text-center">
            <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider block">
              Total Outstanding Balance
            </span>
            <span className="text-2xl font-black text-rose-700">₹{totalBalance.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* Transaction History Ledger */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
            <Receipt className="w-4 h-4 text-slate-500" />
            <span>Recorded Transaction History</span>
          </h3>
          <span className="text-xs text-slate-500">{payments.length} Verified Entries</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Invoice No / Date</th>
                <th className="py-3 px-4">Client Business</th>
                <th className="py-3 px-4">Payment Channel</th>
                <th className="py-3 px-4">Transaction / UTR Ref</th>
                <th className="py-3 px-4 text-right">Amount Paid</th>
                <th className="py-3 px-4 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="font-mono font-bold text-slate-800">{p.invoiceNumber}</span>
                    <div className="text-[10px] text-slate-400 flex items-center space-x-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(p.date).toLocaleDateString()}</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 font-semibold text-slate-800">
                    {p.clientName}
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 uppercase">
                      {p.paymentMethod.replace('_', ' ')}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 font-mono text-slate-600 text-[11px]">
                    {p.transactionRef}
                  </td>

                  <td className="py-3.5 px-4 text-right font-black text-emerald-700 text-sm">
                    ₹{p.amountPaid.toLocaleString('en-IN')}
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      <CheckCircle className="w-3 h-3 text-emerald-600" />
                      <span>Verified</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
