import React, { useMemo, useState } from "react";
import CustomBox from "../../components/atoms/customBox/CustomBox";
import useSnackBarStore from "../../store/snackBar.store";
import { Wallet, CreditCard } from "lucide-react";
import EarningsTableCard, {
  type EarningsTableColumn,
} from "./EarningsTableCard";
import TransactionDetailModal, {
  type SelectedTransaction,
} from "./TransactionDetailModal";
import {
  INITIAL_MEMBERSHIP_TRANSACTIONS,
  INITIAL_VISIT_PASS_TRANSACTIONS,
  type MembershipTransaction,
  type TransactionStatus,
  type VisitPassTransaction,
} from "./earnings.types";

const getStatusBadgeClasses = (status: TransactionStatus) =>
  status === "Active"
    ? "bg-[#DCFCE7] text-[#15803D]"
    : "bg-[#FEE2E2] text-[#E23744]";

const EarningsPage: React.FC = () => {
  const { setSnackBar } = useSnackBarStore();
  const [selectedTx, setSelectedTx] = useState<SelectedTransaction | null>(
    null,
  );

  const summaryCards = [
    {
      title: "Total Earnings",
      value: "₹150K",
      change: "+15%",
      period: "Last Month",
      icon: Wallet,
    },
    {
      title: "Withdrawal",
      value: "₹50K",
      change: "+15%",
      period: "Last Month",
      icon: CreditCard,
    },
  ];

  const membershipColumns: EarningsTableColumn<MembershipTransaction>[] =
    useMemo(
      () => [
        {
          key: "transactionId",
          header: "Transaction ID",
          render: (row) => (
            <span className="font-medium text-[#1C1C1C]">
              {row.transactionId}
            </span>
          ),
        },
        {
          key: "date",
          header: "Date",
          render: (row) => <span className="text-[#4B5563]">{row.date}</span>,
        },
        {
          key: "memberName",
          header: "Member Name",
          render: (row) => (
            <span className="font-medium text-[#1C1C1C]">{row.memberName}</span>
          ),
        },
        {
          key: "club",
          header: "Club",
          render: (row) => <span className="text-[#4B5563]">{row.club}</span>,
        },
        {
          key: "amount",
          header: "Amount",
          render: (row) => (
            <span className="font-semibold text-[#1C1C1C]">
              {row.amountDisplay}
            </span>
          ),
        },
        {
          key: "paymentMethod",
          header: "Payment Method",
          render: (row) => (
            <span className="text-[#4B5563]">{row.paymentMethod}</span>
          ),
        },
        {
          key: "status",
          header: "Status",
          render: (row) => (
            <span
              className={`inline-flex items-center px-3.5 py-1 rounded-full text-xs font-medium ${getStatusBadgeClasses(
                row.status,
              )}`}
            >
              {row.status}
            </span>
          ),
        },
      ],
      [],
    );

  const visitPassColumns: EarningsTableColumn<VisitPassTransaction>[] = useMemo(
    () => [
      {
        key: "transactionId",
        header: "Transaction ID",
        render: (row) => (
          <span className="font-medium text-[#1C1C1C]">
            {row.transactionId}
          </span>
        ),
      },
      {
        key: "date",
        header: "Date",
        render: (row) => <span className="text-[#4B5563]">{row.date}</span>,
      },
      {
        key: "name",
        header: "Name",
        render: (row) => (
          <span className="font-medium text-[#1C1C1C]">{row.name}</span>
        ),
      },
      {
        key: "pass",
        header: "Pass",
        render: (row) => <span className="text-[#4B5563]">{row.pass}</span>,
      },
      {
        key: "amount",
        header: "Amount",
        render: (row) => (
          <span className="font-semibold text-[#1C1C1C]">
            {row.amountDisplay}
          </span>
        ),
      },
      {
        key: "paymentMethod",
        header: "Payment Method",
        render: (row) => (
          <span className="text-[#4B5563]">{row.paymentMethod}</span>
        ),
      },
      {
        key: "status",
        header: "Status",
        render: (row) => (
          <span
            className={`inline-flex items-center px-3.5 py-1 rounded-full text-xs font-medium ${getStatusBadgeClasses(
              row.status,
            )}`}
          >
            {row.status}
          </span>
        ),
      },
    ],
    [],
  );

  const handleDownloadReceipt = (selected: SelectedTransaction) => {
    const isMembership = selected.type === "membership";
    const tx = selected.data;
    const content = [
      "FITFOB TRANSACTION RECEIPT",
      "====================================",
      `Transaction ID : ${tx.transactionId}`,
      `Type           : ${isMembership ? "Membership" : "Visit Pass"}`,
      `Date           : ${tx.date}`,
      `Member Name    : ${isMembership ? selected.data.memberName : selected.data.name}`,
      isMembership
        ? `Club           : ${selected.data.club}`
        : `Pass           : ${selected.data.pass}`,
      `Amount         : ${tx.amountDisplay}`,
      `Payment Method : ${tx.paymentMethod}`,
      `Status         : ${tx.status}`,
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tx.transactionId}-receipt.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setSnackBar(`Receipt downloaded for ${tx.transactionId}`, "success");
  };

  return (
    <div className="w-full flex flex-col gap-y-5 pb-6">
      {/* 1. Top 2 KPI Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <CustomBox
              key={card.title}
              customClasses="relative p-5 overflow-hidden shadow-xs hover:shadow-md transition-shadow duration-200 flex flex-col justify-between min-h-[128px]"
            >
              {/* Top-Right Red Corner Icon Badge */}
              <div className="absolute top-0 right-0 w-12 h-12 bg-primary rounded-bl-2xl flex items-center justify-center text-white shadow-2xs">
                <Icon className="w-5 h-5 stroke-[2]" />
              </div>

              <span className="text-sm font-medium text-[#787571] pr-12">
                {card.title}
              </span>

              <div className="mt-4 flex items-end justify-between gap-2">
                <span className="text-3xl sm:text-[34px] font-extrabold text-[#1C1C1C] leading-none tracking-tight">
                  {card.value}
                </span>

                <div className="flex flex-col items-center gap-y-1">
                  <span className="px-3.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-xs font-semibold">
                    {card.change}
                  </span>
                  <span className="text-[11px] font-medium text-[#787571]">
                    {card.period}
                  </span>
                </div>
              </div>
            </CustomBox>
          );
        })}
      </div>

      {/* 2. Recent Memberships Table */}
      <EarningsTableCard
        title="Recent Memberships"
        columns={membershipColumns}
        rows={INITIAL_MEMBERSHIP_TRANSACTIONS}
        searchFields={(row) => [
          row.transactionId,
          row.memberName,
          row.club,
          row.paymentMethod,
          row.status,
        ]}
        emptyTitle="No Memberships Found"
        emptySubtitle="No membership transactions match your current search or filter."
        rowsPerPage={3}
        onRowClick={(row) =>
          setSelectedTx({ type: "membership", data: row })
        }
      />

      {/* 3. Recent Visit Pass Table */}
      <EarningsTableCard
        title="Recent Visit pass"
        columns={visitPassColumns}
        rows={INITIAL_VISIT_PASS_TRANSACTIONS}
        searchFields={(row) => [
          row.transactionId,
          row.name,
          row.pass,
          row.paymentMethod,
          row.status,
        ]}
        emptyTitle="No Visit Passes Found"
        emptySubtitle="No visit pass transactions match your current search or filter."
        rowsPerPage={3}
        onRowClick={(row) =>
          setSelectedTx({ type: "visitPass", data: row })
        }
      />

      {/* Transaction Detail Modal */}
      <TransactionDetailModal
        selected={selectedTx}
        onClose={() => setSelectedTx(null)}
        onDownloadReceipt={handleDownloadReceipt}
      />
    </div>
  );
};

export default EarningsPage;
