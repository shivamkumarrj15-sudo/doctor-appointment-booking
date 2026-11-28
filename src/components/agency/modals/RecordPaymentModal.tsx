import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import { DollarSign, CheckCircle, X, CreditCard, Receipt } from 'lucide-react';
import type { Client } from '../../../types/agency';
import { useAgencyData } from '../../../context/AgencyDataContext';

interface RecordPaymentModalProps {
  client: Client | null;
  isOpen: boolean;
  onClose: () => void;
}

export const RecordPaymentModal: FC<RecordPaymentModalProps> = ({ client, isOpen, onClose }) => {
  const { recordPayment } = useAgencyData();

  const [amount, setAmount] = useState<number>(client ? client.balanceAmount || 10000 : 10000);
  const [method, setMethod] = useState<'upi_qr' | 'bank_neft' | 'razorpay' | 'cash'>('upi_qr');
  const [transactionRef, setTransactionRef] = useState('');

  if (!isOpen || !client) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (amount <= 0) return;

    recordPayment(
      client.id,
      amount,
      method,
      transactionRef.trim() || `TXN-${Date.now().toString().slice(-6)}`
    );

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 px-6 py-5 text-white flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">Record Partial / Full Payment</h3>
            <p className="text-xs text-emerald-100">Live Balance & Invoice Sync</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-emerald-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Client Financial Snapshot */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Client:</span>
              <span className="font-bold text-slate-800">{client.businessName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Agreed Contract Value:</span>
              <span className="font-semibold text-slate-700">₹{client.agreedAmount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Already Paid:</span>
              <span className="font-semibold text-emerald-600">₹{client.paidAmount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between pt-1 border-t border-slate-200">
              <span className="text-slate-700 font-bold">Remaining Balance:</span>
              <span className="font-bold text-rose-600">₹{client.balanceAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Amount Paid Now */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1">
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
              <span>Amount Received Now (₹)</span>
            </label>
            <input
              type="number"
              required
              min={1}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-base font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1">
              <CreditCard className="w-3.5 h-3.5 text-slate-400" />
              <span>Payment Channel / Mode</span>
            </label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="upi_qr">UPI / PhonePe / GPay QR</option>
              <option value="bank_neft">Bank Transfer / NEFT / IMPS</option>
              <option value="razorpay">Razorpay Payment Link</option>
              <option value="cash">Direct Cash / Office Voucher</option>
            </select>
          </div>

          {/* Transaction / UTR Reference */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1">
              <Receipt className="w-3.5 h-3.5 text-slate-400" />
              <span>Transaction Ref / UTR / Cheque Number</span>
            </label>
            <input
              type="text"
              value={transactionRef}
              onChange={(e) => setTransactionRef(e.target.value)}
              placeholder="e.g. UTR-202611-998822 (optional)"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Action */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center space-x-2"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Confirm & Update Balance</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
