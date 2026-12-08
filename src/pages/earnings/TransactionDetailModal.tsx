import React from "react";
import {
  X,
  Receipt,
  User,
  Building2,
  Calendar,
  CreditCard,
  Download,
  Ticket,
} from "lucide-react";
import type {
  MembershipTransaction,
  VisitPassTransaction,
} from "./earnings.types";

export type SelectedTransaction =
  | { type: "membership"; data: MembershipTransaction }
  | { type: "visitPass"; data: VisitPassTransaction };

interface TransactionDetailModalProps {
  selected: SelectedTransaction | null;
  onClose: () => void;
  onDownloadReceipt: (selected: SelectedTransaction) => void;
}

const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  selected,
  onClose,
  onDownloadReceipt,
}) => {
  if (!selected) return null;

  const isMembership = selected.type === "membership";
  const tx = selected.data;
  const memberName = isMembership
    ? selected.data.memberName
    : selected.data.name;

  const statusClasses =
    tx.status === "Active"
      ? "bg-[#DCFCE7] text-[#15803D]"
      : "bg-[#FEE2E2] text-[#E23744]";

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl w-full max-w-md p-6 sm:p-7 shadow-2xl border border-gray-100 flex flex-col gap-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#FFECEE] text-primary flex items-center justify-center shrink-0">
              {isMembership ? (
                <Receipt className="w-5 h-5" />
              ) : (
                <Ticket className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-[#1C1C1C]">
                  {tx.transactionId}
                </h3>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusClasses}`}
                >
                  {tx.status}
                </span>
              </div>
              <p className="text-xs text-[#787571] mt-0.5">
                {isMembership ? "Membership Payment" : "Visit Pass Payment"}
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

        {/* Amount Box */}
        <div className="rounded-2xl bg-[#F8F9FA] border border-[#E5E7EB] p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E8E93]">
              Transaction Amount
            </span>
            <div className="text-2xl font-extrabold text-[#1C1C1C] mt-0.5">
              {tx.amountDisplay}
            </div>
          </div>
          <span className="text-xs font-semibold text-[#6B7280] bg-white border border-gray-200 px-3 py-1 rounded-lg">
            {isMembership
              ? selected.data.planDuration || "Membership"
              : selected.data.pass}
          </span>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-gray-100">
            <User className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div>
              <div className="text-[#8E8E93] font-medium">Member Name</div>
              <div className="font-semibold text-[#1C1C1C] mt-0.5">
                {memberName}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-gray-100">
            <Building2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div>
              <div className="text-[#8E8E93] font-medium">
                {isMembership ? "Club" : "Pass / Club"}
              </div>
              <div className="font-semibold text-[#1C1C1C] mt-0.5">
                {isMembership
                  ? selected.data.club
                  : `${selected.data.pass}${selected.data.club ? ` · ${selected.data.club}` : ""}`}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-gray-100">
            <Calendar className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div>
              <div className="text-[#8E8E93] font-medium">Date</div>
              <div className="font-semibold text-[#1C1C1C] mt-0.5">
                {tx.date}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-gray-100">
            <CreditCard className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div>
              <div className="text-[#8E8E93] font-medium">Payment Method</div>
              <div className="font-semibold text-[#1C1C1C] mt-0.5">
                {tx.paymentMethod}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 text-xs font-semibold cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => onDownloadReceipt(selected)}
            className="bg-primary hover:bg-[#c82333] text-white px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TransactionDetailModal;
