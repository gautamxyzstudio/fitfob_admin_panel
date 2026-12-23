import React from "react";
import {
  X,
  Building2,
  Calendar,
  CreditCard,
  Hash,
  Download,
  Receipt,
  User,
  FileText,
  AlertCircle,
} from "lucide-react";
import type { AdminPayoutTransaction } from "../../api/payouts/payouts.types";
import { formatLocalDateTime } from "../../utility/dayjs";
import { formatINR } from "./payouts.types";

interface PayoutDetailModalProps {
  transaction: AdminPayoutTransaction | null;
  onClose: () => void;
  onDownloadReceipt: (transaction: AdminPayoutTransaction) => void;
}

const getStatusBadgeStyle = (status?: string) => {
  const normalized = (status || "").toLowerCase();
  if (
    normalized === "completed" ||
    normalized === "settled" ||
    normalized === "paid" ||
    normalized === "ready"
  ) {
    return "bg-[#DCFCE7] text-[#15803D]";
  }
  if (normalized === "pending" || normalized === "processing") {
    return "bg-[#FEF3C7] text-[#B45309]";
  }
  if (normalized === "failed" || normalized === "cancelled") {
    return "bg-[#FEE2E2] text-[#E23744]";
  }
  return "bg-gray-100 text-gray-700";
};

const formatInvoiceType = (type: string) =>
  type
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

const PayoutDetailModal: React.FC<PayoutDetailModalProps> = ({
  transaction,
  onClose,
  onDownloadReceipt,
}) => {
  if (!transaction) return null;

  const currency = transaction.payment?.currency || "INR";
  const gross = transaction.payment?.gross ?? 0;
  const payoutStatus = transaction.payout?.status || "pending";
  const paymentStatus = transaction.payment?.status || "paid";

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl w-full max-w-xl p-6 sm:p-7 shadow-2xl border border-gray-100 flex flex-col gap-y-5 my-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#FFECEE] text-primary flex items-center justify-center shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-bold text-[#1C1C1C]">
                  {transaction.membershipId}
                </h3>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${getStatusBadgeStyle(
                    payoutStatus,
                  )}`}
                >
                  Payout: {payoutStatus}
                </span>
              </div>
              <p className="text-xs text-[#787571] mt-0.5 break-all">
                Transaction ID: {transaction.id}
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

        {/* Amount Highlight */}
        <div className="rounded-2xl bg-[#F8F9FA] border border-[#E5E7EB] p-4 flex items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E8E93]">
              Gross Payment ({currency})
            </span>
            <div className="text-2xl font-extrabold text-[#1C1C1C] mt-0.5">
              {formatINR(gross, currency)}
            </div>
          </div>
          <div className="text-right">
            <span className="text-[11px] font-medium text-[#787571] block">
              Payment Status
            </span>
            <span
              className={`inline-flex mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${getStatusBadgeStyle(
                paymentStatus,
              )}`}
            >
              {paymentStatus}
            </span>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-gray-100 bg-white">
            <User className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="text-[#8E8E93] font-medium">Client</div>
              <div className="font-semibold text-[#1C1C1C] mt-0.5 truncate">
                {transaction.client?.name || "-"}
              </div>
              {transaction.client?.email && (
                <div className="text-[11px] text-[#787571] truncate">
                  {transaction.client.email}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-gray-100 bg-white">
            <Building2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="text-[#8E8E93] font-medium">Gym Partner</div>
              <div className="font-semibold text-[#1C1C1C] mt-0.5 truncate">
                {transaction.gym?.name || "-"}
              </div>
              {transaction.gym?.id && (
                <div className="text-[11px] text-[#787571] truncate">
                  ID: {transaction.gym.id}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-gray-100 bg-white">
            <Calendar className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div>
              <div className="text-[#8E8E93] font-medium">Captured At</div>
              <div className="font-semibold text-[#1C1C1C] mt-0.5">
                {transaction.capturedAt
                  ? formatLocalDateTime(transaction.capturedAt)
                  : "-"}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-gray-100 bg-white">
            <CreditCard className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="text-[#8E8E93] font-medium">
                Payment / Order ID
              </div>
              <div className="font-semibold text-[#1C1C1C] mt-0.5 truncate">
                {transaction.payment?.paymentId ||
                  transaction.payment?.orderId ||
                  "N/A"}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-gray-100 bg-white sm:col-span-2">
            <Hash className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div className="w-full flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[#8E8E93] font-medium">
                  Transfer ID / Settlement
                </div>
                <div className="font-semibold text-[#1C1C1C] mt-0.5">
                  {transaction.payout?.transferId || "Pending Transfer"}
                </div>
              </div>
              {transaction.payout?.transferredAt && (
                <div className="text-right">
                  <div className="text-[#8E8E93] font-medium">
                    Transferred At
                  </div>
                  <div className="font-semibold text-[#1C1C1C] mt-0.5">
                    {formatLocalDateTime(transaction.payout.transferredAt)}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Failure Reason Alert if any */}
        {transaction.payout?.failureReason && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-3 flex items-start gap-2 text-xs text-primary">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Failure Reason: </span>
              <span>{transaction.payout.failureReason}</span>
            </div>
          </div>
        )}

        {/* Financial Breakdown */}
        <div className="border-t border-gray-100 pt-3 flex flex-col gap-y-1.5 text-xs">
          <div className="flex justify-between text-[#6B7280]">
            <span>Gross Amount</span>
            <span className="font-semibold text-[#1C1C1C]">
              {formatINR(gross, currency)}
            </span>
          </div>
          <div className="flex justify-between text-[#6B7280]">
            <span>Fitfob Commission</span>
            <span className="font-semibold text-primary">
              - {formatINR(transaction.commission ?? 0, currency)}
            </span>
          </div>
          <div className="flex justify-between text-[#6B7280]">
            <span>Settled / Pending Payout</span>
            <span className="font-semibold text-[#1C1C1C]">
              {formatINR(transaction.payout?.settled ?? 0, currency)} settled /{" "}
              {formatINR(transaction.payout?.pending ?? 0, currency)} pending
            </span>
          </div>
          <div className="flex justify-between pt-1.5 border-t border-dashed border-gray-200 text-sm font-bold text-[#1C1C1C]">
            <span>Net Payout</span>
            <span>{formatINR(transaction.net ?? 0, currency)}</span>
          </div>
        </div>

        {/* Invoices */}
        {transaction.invoices && transaction.invoices.length > 0 && (
          <div className="border-t border-gray-100 pt-3 flex flex-col gap-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E8E93]">
              Invoices & Receipts
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {transaction.invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="p-2.5 rounded-xl border border-gray-100 bg-[#F9FAFB] flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-3.5 h-3.5 text-primary shrink-0" />
                    <div className="min-w-0">
                      <div className="font-semibold text-[#1C1C1C] truncate">
                        {formatInvoiceType(inv.type)}
                      </div>
                      <div className="text-[11px] text-[#787571] truncate">
                        {inv.number}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize shrink-0 ${getStatusBadgeStyle(
                      inv.status,
                    )}`}
                  >
                    {inv.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-[#374151] hover:bg-gray-50 text-xs font-semibold transition cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => onDownloadReceipt(transaction)}
            className="bg-primary hover:bg-[#c82333] text-white px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Summary</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PayoutDetailModal;
