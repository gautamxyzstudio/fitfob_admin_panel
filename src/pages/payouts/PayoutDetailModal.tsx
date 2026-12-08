import React from "react";
import {
  X,
  Building2,
  Calendar,
  CreditCard,
  Hash,
  CheckCircle2,
  Download,
  Receipt,
} from "lucide-react";
import type { PayoutRecord } from "./payouts.types";

interface PayoutDetailModalProps {
  payout: PayoutRecord | null;
  onClose: () => void;
  onMarkCompleted: (id: string) => void;
  onDownloadReceipt: (payout: PayoutRecord) => void;
}

const PayoutDetailModal: React.FC<PayoutDetailModalProps> = ({
  payout,
  onClose,
  onMarkCompleted,
  onDownloadReceipt,
}) => {
  if (!payout) return null;

  const statusStyles = {
    Completed: "bg-[#DCFCE7] text-[#15803D]",
    Pending: "bg-[#FEF3C7] text-[#B45309]",
    Failed: "bg-[#FEE2E2] text-[#E23744]",
  }[payout.status];

  const grossAmount = payout.amount + (payout.commissionDeducted || 0);

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl w-full max-w-lg p-6 sm:p-7 shadow-2xl border border-gray-100 flex flex-col gap-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#FFECEE] text-primary flex items-center justify-center shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-[#1C1C1C]">
                  {payout.payoutId}
                </h3>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusStyles}`}
                >
                  {payout.status}
                </span>
              </div>
              <p className="text-xs text-[#787571] mt-0.5">
                Partner Club Settlement Summary
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Net Payout Amount Highlight */}
        <div className="rounded-2xl bg-[#F8F9FA] border border-[#E5E7EB] p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E8E93]">
              Net Disbursed Amount
            </span>
            <div className="text-2xl font-extrabold text-[#1C1C1C] mt-0.5">
              ₹{payout.amount.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="text-right">
            <span className="text-[11px] font-medium text-[#787571] block">
              Transactions Included
            </span>
            <span className="text-base font-bold text-[#1C1C1C]">
              {payout.transactionCount} txns
            </span>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-gray-100 bg-white">
            <Building2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div>
              <div className="text-[#8E8E93] font-medium">Club Partner</div>
              <div className="font-semibold text-[#1C1C1C] mt-0.5">
                {payout.club}
              </div>
              {payout.accountHolder && (
                <div className="text-[11px] text-[#787571]">
                  {payout.accountHolder}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-gray-100 bg-white">
            <Calendar className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div>
              <div className="text-[#8E8E93] font-medium">Payout Date</div>
              <div className="font-semibold text-[#1C1C1C] mt-0.5">
                {payout.date}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-gray-100 bg-white">
            <CreditCard className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div>
              <div className="text-[#8E8E93] font-medium">Payment Method</div>
              <div className="font-semibold text-[#1C1C1C] mt-0.5">
                {payout.paymentMethod}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-gray-100 bg-white">
            <Hash className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div>
              <div className="text-[#8E8E93] font-medium">UTR / Reference</div>
              <div className="font-semibold text-[#1C1C1C] mt-0.5">
                {payout.utrNumber || "-"}
              </div>
            </div>
          </div>
        </div>

        {/* Breakdown */}
        <div className="border-t border-gray-100 pt-3 flex flex-col gap-y-1.5 text-xs">
          <div className="flex justify-between text-[#6B7280]">
            <span>Gross Membership Revenue</span>
            <span className="font-semibold text-[#1C1C1C]">
              ₹{grossAmount.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="flex justify-between text-[#6B7280]">
            <span>Fitfob Commission Deducted</span>
            <span className="font-semibold text-primary">
              - ₹{(payout.commissionDeducted || 0).toLocaleString("en-IN")}
            </span>
          </div>
          <div className="flex justify-between pt-1.5 border-t border-dashed border-gray-200 text-sm font-bold text-[#1C1C1C]">
            <span>Club Net Payout</span>
            <span>₹{payout.amount.toLocaleString("en-IN")}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onDownloadReceipt(payout)}
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-[#374151] hover:bg-gray-50 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Receipt</span>
          </button>

          {payout.status === "Pending" && (
            <button
              type="button"
              onClick={() => {
                onMarkCompleted(payout.id);
                onClose();
              }}
              className="bg-primary hover:bg-[#c82333] text-white px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark as Completed</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PayoutDetailModal;
