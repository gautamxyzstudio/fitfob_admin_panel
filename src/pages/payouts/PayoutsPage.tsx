import React, { useMemo, useState } from "react";
import CustomBox from "../../components/atoms/customBox/CustomBox";
import CustomButton from "../../components/atoms/customButton/CustomButton";
import EmptyScreenView from "../../components/atoms/emptyScreenView/EmptyScreenView";
import useSnackBarStore from "../../store/snackBar.store";
import { useVerifiedOwners } from "../../hooks/clubOwner/useClubOwner";
import { useAdminPayoutTransactions } from "../../hooks/payouts/usePayouts";
import { useDebounce } from "../../hooks/useDebounce";
import type { AdminPayoutTransaction } from "../../api/payouts/payouts.types";
import { formatLocalDate, toLocalDate } from "../../utility/dayjs";
import { ICONS } from "../../assets/exports";
import {
  Wallet,
  CreditCard,
  WalletCards,
  ChevronDown,
  Upload,
  Check,
  MoreVertical,
  Eye,
  Download,
  RefreshCw,
  X as CloseIcon,
} from "lucide-react";
import { FilterList } from "@mui/icons-material";
import { Menu, MenuItem, Popover } from "@mui/material";
import PayoutOverviewChart from "./PayoutOverviewChart";
import PayoutDetailModal from "./PayoutDetailModal";
import {
  formatINR,
  formatShortINR,
  type MonthlyPayoutPoint,
} from "./payouts.types";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const FULL_MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const DATE_PRESETS = [
  {
    label: "All Time",
    start: "",
    end: "",
  },
  {
    label: "This Year",
    start: `${new Date().getFullYear()}-01-01`,
    end: `${new Date().getFullYear()}-12-31`,
  },
  {
    label: "Last 30 Days",
    start: toLocalDate().subtract(29, "day").format("YYYY-MM-DD"),
    end: toLocalDate().format("YYYY-MM-DD"),
  },
];

const getStatusBadgeClasses = (status?: string) => {
  const s = (status || "").toLowerCase();
  if (s === "completed" || s === "settled" || s === "paid") {
    return "bg-[#DCFCE7] text-[#15803D]";
  }
  if (s === "pending" || s === "processing") {
    return "bg-[#FEF3C7] text-[#B45309]";
  }
  if (s === "failed" || s === "cancelled") {
    return "bg-[#FEE2E2] text-[#E23744]";
  }
  return "bg-gray-100 text-gray-600";
};

const getEffectiveAmount = (tx: AdminPayoutTransaction): number => {
  if (tx.net && tx.net > 0) return tx.net;
  return tx.payment?.gross ?? 0;
};

const PayoutsPage: React.FC = () => {
  const { setSnackBar } = useSnackBarStore();
  const { verifiedOwners } = useVerifiedOwners();

  // Server query params (1-indexed page, pageSize 20, debounced search)
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 400);

  const {
    transactions,
    pagination,
    loading,
    isFetching,
    error,
    refetch,
  } = useAdminPayoutTransactions({
    page,
    pageSize,
    search: debouncedSearch,
  });

  // Club & date range filters
  const [selectedClub, setSelectedClub] = useState<string>("All Clubs");
  const [clubDropdownAnchor, setClubDropdownAnchor] =
    useState<HTMLElement | null>(null);

  const [selectedDateLabel, setSelectedDateLabel] =
    useState<string>("All Time");
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
    start: "",
    end: "",
  });
  const [dateAnchorEl, setDateAnchorEl] = useState<HTMLElement | null>(null);
  const [tempStartDate, setTempStartDate] = useState("");
  const [tempEndDate, setTempEndDate] = useState("");

  // Table status filters (Payout Status & Payment Status)
  const [payoutStatusFilter, setPayoutStatusFilter] = useState<string>("All");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>("All");
  const [filterAnchorEl, setFilterAnchorEl] = useState<HTMLElement | null>(
    null,
  );
  const [tempPayoutStatus, setTempPayoutStatus] = useState<string>("All");
  const [tempPaymentStatus, setTempPaymentStatus] = useState<string>("All");

  // Row action menu & detail modal
  const [actionAnchorEl, setActionAnchorEl] = useState<HTMLElement | null>(
    null,
  );
  const [actionRow, setActionRow] = useState<AdminPayoutTransaction | null>(
    null,
  );
  const [detailTransaction, setDetailTransaction] =
    useState<AdminPayoutTransaction | null>(null);

  // Build Club dropdown options combining transaction gyms + verified backend clubs
  const clubOptions = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((tx) => {
      if (tx.gym?.name) set.add(tx.gym.name);
    });
    (verifiedOwners || []).forEach((owner) => {
      if (owner.clubName) set.add(owner.clubName);
    });
    return ["All Clubs", ...Array.from(set)];
  }, [transactions, verifiedOwners]);

  // Apply local club / date / status filters on top of server results
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (selectedClub !== "All Clubs" && tx.gym?.name !== selectedClub) {
        return false;
      }

      if (
        payoutStatusFilter !== "All" &&
        (tx.payout?.status || "").toLowerCase() !==
          payoutStatusFilter.toLowerCase()
      ) {
        return false;
      }

      if (
        paymentStatusFilter !== "All" &&
        (tx.payment?.status || "").toLowerCase() !==
          paymentStatusFilter.toLowerCase()
      ) {
        return false;
      }

      if ((dateRange.start || dateRange.end) && tx.capturedAt) {
        const txDate = toLocalDate(tx.capturedAt);
        if (!txDate.isValid()) return false;
        if (dateRange.start) {
          const start = toLocalDate(dateRange.start).startOf("day");
          if (txDate.isBefore(start)) return false;
        }
        if (dateRange.end) {
          const end = toLocalDate(dateRange.end).endOf("day");
          if (txDate.isAfter(end)) return false;
        }
      }

      return true;
    });
  }, [
    transactions,
    selectedClub,
    payoutStatusFilter,
    paymentStatusFilter,
    dateRange,
  ]);

  // KPI metrics calculated from live transactions
  const kpiStats = useMemo(() => {
    const scope =
      selectedClub === "All Clubs"
        ? transactions
        : transactions.filter((tx) => tx.gym?.name === selectedClub);

    const totalAmount = scope.reduce(
      (sum, tx) => sum + getEffectiveAmount(tx),
      0,
    );

    const settledTransactions = scope.filter((tx) => {
      const st = (tx.payout?.status || "").toLowerCase();
      return st === "completed" || st === "settled" || st === "paid";
    });

    const completedAmount = settledTransactions.reduce(
      (sum, tx) =>
        sum +
        (tx.payout?.settled && tx.payout.settled > 0
          ? tx.payout.settled
          : getEffectiveAmount(tx)),
      0,
    );

    const latestTx = scope.length > 0 ? scope[0] : null;
    const lastAmount = latestTx ? getEffectiveAmount(latestTx) : 0;

    return {
      totalPayouts: formatShortINR(totalAmount),
      totalCount: pagination.total || scope.length,
      completedAmount: formatShortINR(completedAmount),
      settledCount: settledTransactions.length,
      lastPayoutAmount: formatShortINR(lastAmount),
      lastGymName: latestTx?.gym?.name || "No payouts",
    };
  }, [transactions, selectedClub, pagination.total]);

  // Monthly chart series aggregated from capturedAt timestamps
  const monthlyChartData: MonthlyPayoutPoint[] = useMemo(() => {
    const scope = filteredTransactions;
    const latestYear =
      scope.length > 0 && scope[0].capturedAt
        ? toLocalDate(scope[0].capturedAt).year()
        : new Date().getFullYear();

    const buckets = new Array(12).fill(0);
    const years = new Array<number>(12).fill(latestYear);

    scope.forEach((tx) => {
      if (!tx.capturedAt) return;
      const d = toLocalDate(tx.capturedAt);
      if (!d.isValid()) return;
      const mIdx = d.month();
      buckets[mIdx] += getEffectiveAmount(tx);
      years[mIdx] = d.year();
    });

    return MONTH_NAMES.map((month, idx) => ({
      month,
      fullLabel: `${FULL_MONTH_NAMES[idx]} ${years[idx]}`,
      amount: buckets[idx],
    }));
  }, [filteredTransactions]);

  const activeFilterCount =
    (payoutStatusFilter !== "All" ? 1 : 0) +
    (paymentStatusFilter !== "All" ? 1 : 0);

  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) {
      setSnackBar("No payout transactions to export", "warning");
      return;
    }

    const headers = [
      "Transaction ID",
      "Membership ID",
      "Captured At",
      "Client Name",
      "Client Email",
      "Club Name",
      "Gross Amount",
      "Currency",
      "Commission",
      "Net Payout",
      "Payment Status",
      "Payout Status",
      "Transfer ID",
    ];

    const csvRows = [
      headers.join(","),
      ...filteredTransactions.map((tx) =>
        [
          tx.id,
          tx.membershipId,
          tx.capturedAt ? formatLocalDate(tx.capturedAt, "YYYY-MM-DD HH:mm") : "",
          `"${tx.client?.name || ""}"`,
          `"${tx.client?.email || ""}"`,
          `"${tx.gym?.name || ""}"`,
          tx.payment?.gross ?? 0,
          tx.payment?.currency || "INR",
          tx.commission ?? 0,
          tx.net ?? 0,
          tx.payment?.status || "",
          tx.payout?.status || "",
          tx.payout?.transferId || "",
        ].join(","),
      ),
    ];

    const blob = new Blob([csvRows.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fitfob-payout-transactions-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    setSnackBar(
      `Exported ${filteredTransactions.length} transaction(s) to CSV`,
      "success",
    );
  };

  const handleDownloadReceipt = (tx: AdminPayoutTransaction) => {
    const currency = tx.payment?.currency || "INR";
    const content = [
      "FITFOB ADMIN PAYOUT TRANSACTION SUMMARY",
      "==========================================",
      `Transaction ID  : ${tx.id}`,
      `Membership ID   : ${tx.membershipId}`,
      `Captured At     : ${tx.capturedAt ? formatLocalDate(tx.capturedAt, "DD MMM YYYY, hh:mm A") : "-"}`,
      `Client          : ${tx.client?.name || "-"} (${tx.client?.email || "-"})`,
      `Gym             : ${tx.gym?.name || "-"} (${tx.gym?.id || "-"})`,
      `Payment Status  : ${tx.payment?.status || "-"}`,
      `Gross Amount    : ${formatINR(tx.payment?.gross ?? 0, currency)}`,
      `Commission      : ${formatINR(tx.commission ?? 0, currency)}`,
      `Net Payout      : ${formatINR(tx.net ?? 0, currency)}`,
      `Payout Status   : ${tx.payout?.status || "-"}`,
      `Settled         : ${formatINR(tx.payout?.settled ?? 0, currency)}`,
      `Pending         : ${formatINR(tx.payout?.pending ?? 0, currency)}`,
      `Transfer ID     : ${tx.payout?.transferId || "-"}`,
      `Invoices        : ${(tx.invoices || []).map((i) => `${i.number} (${i.status})`).join(", ") || "None"}`,
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tx.membershipId || tx.id}-summary.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setSnackBar(`Summary downloaded for ${tx.membershipId}`, "success");
  };

  const resetAllFilters = () => {
    setSearchTerm("");
    setPayoutStatusFilter("All");
    setPaymentStatusFilter("All");
    setSelectedClub("All Clubs");
    setDateRange({ start: "", end: "" });
    setSelectedDateLabel("All Time");
    setPage(1);
  };

  const summaryCards = [
    {
      title: "Total Payouts",
      value: kpiStats.totalPayouts,
      badge: `${kpiStats.totalCount} txns`,
      period: "Total Volume",
      icon: Wallet,
    },
    {
      title: "Completed Amount",
      value: kpiStats.completedAmount,
      badge: `${kpiStats.settledCount} settled`,
      period: "Transferred",
      icon: CreditCard,
    },
    {
      title: "Last Payout Amount",
      value: kpiStats.lastPayoutAmount,
      badge: "Latest",
      period: kpiStats.lastGymName,
      icon: WalletCards,
    },
  ];

  const totalPages = Math.max(1, pagination.pageCount || 1);

  return (
    <div className="w-full flex flex-col gap-y-5 pb-6">
      {/* Section Title */}
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-bold text-[#1C1C1C] tracking-tight">
          Payouts
        </h1>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-gray-50 text-xs font-medium text-[#4B5563] transition cursor-pointer disabled:opacity-60"
          title="Refresh payout transactions"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isFetching ? "animate-spin text-primary" : ""}`}
          />
          <span>{isFetching ? "Refreshing..." : "Refresh"}</span>
        </button>
      </div>

      {/* 1. Top KPI Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                {loading ? (
                  <div className="h-9 w-24 bg-gray-200/80 animate-pulse rounded-lg" />
                ) : (
                  <span className="text-3xl sm:text-[34px] font-extrabold text-[#1C1C1C] leading-none tracking-tight">
                    {card.value}
                  </span>
                )}

                <div className="flex flex-col items-end gap-y-1 max-w-[130px]">
                  <span className="px-3 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-xs font-semibold whitespace-nowrap">
                    {card.badge}
                  </span>
                  <span className="text-[11px] font-medium text-[#787571] truncate max-w-full">
                    {card.period}
                  </span>
                </div>
              </div>
            </CustomBox>
          );
        })}
      </div>

      {/* 2. Payout Overview Area Chart Card */}
      <CustomBox customClasses="p-5 sm:p-6 shadow-xs flex flex-col gap-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <h2 className="text-base sm:text-lg font-semibold text-[#1C1C1C]">
            Payout Overview
          </h2>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Club Filter Dropdown */}
            <button
              type="button"
              onClick={(e) => setClubDropdownAnchor(e.currentTarget)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-xs sm:text-sm font-medium text-[#374151] transition cursor-pointer"
            >
              <span className="max-w-[140px] truncate">{selectedClub}</span>
              <ChevronDown className="w-4 h-4 text-[#6B7280]" />
            </button>

            <Menu
              anchorEl={clubDropdownAnchor}
              open={Boolean(clubDropdownAnchor)}
              onClose={() => setClubDropdownAnchor(null)}
              slotProps={{
                paper: {
                  sx: {
                    borderRadius: "12px",
                    mt: 1,
                    minWidth: 190,
                    maxHeight: 280,
                    boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
                  },
                },
              }}
            >
              {clubOptions.map((club) => (
                <MenuItem
                  key={club}
                  onClick={() => {
                    setSelectedClub(club);
                    setClubDropdownAnchor(null);
                  }}
                  sx={{
                    fontSize: "13px",
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 2,
                    fontWeight: selectedClub === club ? 600 : 400,
                    color: selectedClub === club ? "#e23744" : "#374151",
                  }}
                >
                  <span>{club}</span>
                  {selectedClub === club && (
                    <Check className="w-3.5 h-3.5 text-primary" />
                  )}
                </MenuItem>
              ))}
            </Menu>

            {/* Date Range Selector */}
            <button
              type="button"
              onClick={(e) => {
                setTempStartDate(dateRange.start);
                setTempEndDate(dateRange.end);
                setDateAnchorEl(e.currentTarget);
              }}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-xs sm:text-sm font-medium text-[#374151] transition cursor-pointer"
            >
              <span>{selectedDateLabel}</span>
            </button>

            <Popover
              open={Boolean(dateAnchorEl)}
              anchorEl={dateAnchorEl}
              onClose={() => setDateAnchorEl(null)}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              transformOrigin={{ vertical: "top", horizontal: "right" }}
              slotProps={{
                paper: {
                  sx: {
                    borderRadius: "16px",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
                    mt: 1,
                    width: 300,
                    p: 2,
                    border: "1px solid #E5E7EB",
                  },
                },
              }}
            >
              <div className="flex flex-col gap-3">
                <div className="text-xs font-bold text-[#1C1C1C] uppercase tracking-wider">
                  Select Date Period
                </div>
                <div className="flex flex-col gap-1.5">
                  {DATE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setSelectedDateLabel(preset.label);
                        setDateRange({
                          start: preset.start,
                          end: preset.end,
                        });
                        setDateAnchorEl(null);
                      }}
                      className={`text-left px-3 py-2 rounded-lg text-xs font-medium border transition cursor-pointer ${
                        selectedDateLabel === preset.label
                          ? "bg-red-50 text-primary border-primary font-semibold"
                          : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="border-t border-gray-100 pt-2.5 flex flex-col gap-2">
                  <span className="text-[11px] font-semibold text-gray-500 uppercase">
                    Custom Date Range
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={tempStartDate}
                      onChange={(e) => setTempStartDate(e.target.value)}
                      className="px-2 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                    />
                    <input
                      type="date"
                      value={tempEndDate}
                      onChange={(e) => setTempEndDate(e.target.value)}
                      className="px-2 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setDateRange({ start: "", end: "" });
                        setSelectedDateLabel("All Time");
                        setDateAnchorEl(null);
                      }}
                      className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-lg font-medium cursor-pointer"
                    >
                      Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (tempStartDate || tempEndDate) {
                          setDateRange({
                            start: tempStartDate,
                            end: tempEndDate,
                          });
                          setSelectedDateLabel(
                            `${tempStartDate || "Start"} - ${tempEndDate || "Now"}`,
                          );
                        }
                        setDateAnchorEl(null);
                      }}
                      className="px-3.5 py-1.5 text-xs bg-primary text-white rounded-lg font-semibold hover:bg-[#c82333] cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            </Popover>

            {/* Export Button */}
            <button
              type="button"
              onClick={handleExportCSV}
              className="bg-primary hover:bg-[#c82333] active:scale-[0.98] text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-2xs transition cursor-pointer"
            >
              <span>Export</span>
              <Upload className="w-4 h-4 stroke-[2.2]" />
            </button>
          </div>
        </div>

        {/* Smooth Area Chart */}
        <PayoutOverviewChart data={monthlyChartData} />
      </CustomBox>

      {/* 3. All Payouts Table Card */}
      <CustomBox customClasses="p-5 sm:p-6 shadow-xs flex flex-col gap-y-4">
        {/* Table Header Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base sm:text-lg font-semibold text-[#1C1C1C]">
              All Payouts
            </h2>
            {pagination.total > 0 && (
              <span className="text-xs font-medium text-[#787571] bg-[#F2F2F2] px-2.5 py-0.5 rounded-full">
                {pagination.total} total
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Transaction Input */}
            <div className="relative flex items-center bg-[#F2F2F2] rounded-xl px-3.5 py-2 w-full sm:w-72">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                placeholder="Search Transaction"
                className="w-full bg-transparent text-xs sm:text-sm text-[#1C1C1C] placeholder:text-[#787571] focus:outline-none pr-6"
              />
              {searchTerm ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setPage(1);
                  }}
                  className="text-gray-400 hover:text-gray-700 cursor-pointer"
                  aria-label="Clear search"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              ) : (
                <img
                  src={ICONS.Search}
                  alt="search"
                  className="w-4.5 h-4.5 opacity-60 pointer-events-none shrink-0"
                />
              )}
            </div>

            {/* Filter Button */}
            <div className="flex items-center gap-1.5">
              <CustomButton
                buttonStyle="white"
                label={
                  activeFilterCount > 0
                    ? `Filter (${activeFilterCount})`
                    : "Filter"
                }
                icon={
                  <FilterList
                    fontSize="small"
                    className={activeFilterCount > 0 ? "text-primary" : ""}
                  />
                }
                onClick={(e) => {
                  setTempPayoutStatus(payoutStatusFilter);
                  setTempPaymentStatus(paymentStatusFilter);
                  setFilterAnchorEl(e.currentTarget);
                }}
                customStyles={`border border-[#E5E7EB]! shadow-none! rounded-xl! py-2! px-3.5! text-xs! sm:text-sm! font-medium! ${
                  activeFilterCount > 0
                    ? "border-primary! text-primary! font-semibold!"
                    : "text-[#374151]!"
                }`}
              />

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setPayoutStatusFilter("All");
                    setPaymentStatusFilter("All");
                  }}
                  title="Clear filters"
                  className="p-2 rounded-xl text-gray-400 hover:text-primary hover:bg-red-50 border border-gray-200 transition cursor-pointer"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Filter Popover */}
            <Popover
              open={Boolean(filterAnchorEl)}
              anchorEl={filterAnchorEl}
              onClose={() => setFilterAnchorEl(null)}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              transformOrigin={{ vertical: "top", horizontal: "right" }}
              slotProps={{
                paper: {
                  sx: {
                    borderRadius: "16px",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
                    mt: 1,
                    width: 280,
                    p: 2.5,
                    border: "1px solid #E5E7EB",
                  },
                },
              }}
            >
              <div className="flex flex-col gap-3.5">
                <div className="text-sm font-bold text-[#1C1C1C] border-b border-gray-100 pb-2">
                  Filter Payouts
                </div>

                {/* Payout Status Filter */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                    Payout Status
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(["All", "pending", "completed", "failed"] as const).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setTempPayoutStatus(st)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border text-left capitalize transition cursor-pointer ${
                            tempPayoutStatus === st
                              ? "bg-red-50 text-primary border-primary font-semibold"
                              : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                          }`}
                        >
                          {st}
                        </button>
                      ),
                    )}
                  </div>
                </div>

                {/* Payment Status Filter */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                    Payment Status
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {(["All", "paid", "pending", "failed"] as const).map(
                      (ps) => (
                        <button
                          key={ps}
                          type="button"
                          onClick={() => setTempPaymentStatus(ps)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border capitalize transition cursor-pointer ${
                            tempPaymentStatus === ps
                              ? "bg-red-50 text-primary border-primary font-semibold"
                              : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                          }`}
                        >
                          {ps}
                        </button>
                      ),
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => {
                      setTempPayoutStatus("All");
                      setTempPaymentStatus("All");
                      setPayoutStatusFilter("All");
                      setPaymentStatusFilter("All");
                      setFilterAnchorEl(null);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 text-xs font-semibold cursor-pointer"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPayoutStatusFilter(tempPayoutStatus);
                      setPaymentStatusFilter(tempPaymentStatus);
                      setFilterAnchorEl(null);
                    }}
                    className="px-4 py-1.5 rounded-lg bg-primary hover:bg-[#c82333] text-white text-xs font-semibold cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </Popover>
          </div>
        </div>

        {/* Loading / Error / Empty / Table */}
        {loading ? (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="bg-[#F2F2F2] text-[#6B7280] text-xs sm:text-sm font-medium">
                  <th className="py-3 px-4 rounded-l-xl font-medium">
                    Membership ID
                  </th>
                  <th className="py-3 px-4 font-medium">Date</th>
                  <th className="py-3 px-4 font-medium">Club</th>
                  <th className="py-3 px-4 font-medium">Client</th>
                  <th className="py-3 px-4 font-medium">Gross / Net</th>
                  <th className="py-3 px-4 font-medium">Payment</th>
                  <th className="py-3 px-4 font-medium">Payout Status</th>
                  <th className="py-3 px-4 rounded-r-xl text-right font-medium">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]/70">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-4 px-4">
                      <div className="h-4 w-36 bg-gray-200 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-20 bg-gray-200 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-28 bg-gray-200 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-28 bg-gray-200 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-16 bg-gray-200 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-5 w-14 bg-gray-200 rounded-full" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-5 w-16 bg-gray-200 rounded-full" />
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="h-8 w-8 bg-gray-200 rounded-lg inline-block" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : error ? (
          <EmptyScreenView
            error={{ message: error, statusCode: 500 }}
            retryHandler={() => refetch()}
          />
        ) : filteredTransactions.length === 0 ? (
          <EmptyScreenView
            isDataEmpty={true}
            emptyViewTitle="No Payouts Found"
            emptyViewSubTitle="No payout transactions match your current search or filter criteria."
            actionButtonLabel={
              searchTerm ||
              activeFilterCount > 0 ||
              selectedClub !== "All Clubs" ||
              dateRange.start ||
              dateRange.end
                ? "Reset Filters"
                : undefined
            }
            actionButtonHandler={resetAllFilters}
          />
        ) : (
          <>
            <div className="w-full overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[820px]">
                <thead>
                  <tr className="bg-[#F2F2F2] text-[#6B7280] text-xs sm:text-sm font-medium">
                    <th className="py-3 px-4 rounded-l-xl font-medium">
                      Membership ID
                    </th>
                    <th className="py-3 px-4 font-medium">Date</th>
                    <th className="py-3 px-4 font-medium">Club</th>
                    <th className="py-3 px-4 font-medium">Client</th>
                    <th className="py-3 px-4 font-medium">Gross / Net</th>
                    <th className="py-3 px-4 font-medium">Payment</th>
                    <th className="py-3 px-4 font-medium">Payout Status</th>
                    <th className="py-3 px-4 rounded-r-xl text-right font-medium">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]/70 text-xs sm:text-sm text-[#1C1C1C]">
                  {filteredTransactions.map((tx) => {
                    const currency = tx.payment?.currency || "INR";
                    const gross = tx.payment?.gross ?? 0;
                    const payoutStatus = tx.payout?.status || "pending";
                    const paymentStatus = tx.payment?.status || "paid";

                    return (
                      <tr
                        key={tx.id}
                        onClick={() => setDetailTransaction(tx)}
                        className="hover:bg-gray-50/80 transition-colors cursor-pointer"
                      >
                        <td className="py-4 px-4">
                          <div className="font-medium text-[#1C1C1C]">
                            {tx.membershipId}
                          </div>
                          <div className="text-[11px] text-[#787571]">
                            {tx.invoices?.length || 0} invoice(s)
                          </div>
                        </td>
                        <td className="py-4 px-4 text-[#4B5563]">
                          {tx.capturedAt
                            ? formatLocalDate(tx.capturedAt, "DD/MM/YYYY")
                            : "-"}
                        </td>
                        <td className="py-4 px-4 font-medium text-[#1C1C1C]">
                          {tx.gym?.name || "-"}
                        </td>
                        <td className="py-4 px-4">
                          <div className="font-medium text-[#1C1C1C]">
                            {tx.client?.name || "-"}
                          </div>
                          {tx.client?.email && (
                            <div className="text-[11px] text-[#787571]">
                              {tx.client.email}
                            </div>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <div className="font-semibold text-[#1C1C1C]">
                            {formatINR(gross, currency)}
                          </div>
                          <div className="text-[11px] text-[#787571]">
                            Net: {formatINR(tx.net ?? 0, currency)} · Comm:{" "}
                            {formatINR(tx.commission ?? 0, currency)}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusBadgeClasses(
                              paymentStatus,
                            )}`}
                          >
                            {paymentStatus}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex items-center px-3.5 py-1 rounded-full text-xs font-medium capitalize ${getStatusBadgeClasses(
                              payoutStatus,
                            )}`}
                          >
                            {payoutStatus}
                          </span>
                        </td>
                        <td
                          className="py-4 px-4 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              setActionAnchorEl(e.currentTarget);
                              setActionRow(tx);
                            }}
                            className="w-8 h-8 rounded-lg bg-[#F5F5F5] hover:bg-gray-200 inline-flex items-center justify-center text-[#6B7280] transition cursor-pointer"
                            title="Actions"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Row Action Menu */}
            <Menu
              anchorEl={actionAnchorEl}
              open={Boolean(actionAnchorEl)}
              onClose={() => {
                setActionAnchorEl(null);
                setActionRow(null);
              }}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              transformOrigin={{ vertical: "top", horizontal: "right" }}
              slotProps={{
                paper: {
                  sx: {
                    borderRadius: "12px",
                    minWidth: 180,
                    boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                  },
                },
              }}
            >
              <MenuItem
                onClick={() => {
                  if (actionRow) setDetailTransaction(actionRow);
                  setActionAnchorEl(null);
                }}
                sx={{ fontSize: "13px", gap: 1.5 }}
              >
                <Eye className="w-4 h-4 text-gray-500" />
                <span>View Details</span>
              </MenuItem>

              <MenuItem
                onClick={() => {
                  if (actionRow) handleDownloadReceipt(actionRow);
                  setActionAnchorEl(null);
                }}
                sx={{ fontSize: "13px", gap: 1.5 }}
              >
                <Download className="w-4 h-4 text-gray-500" />
                <span>Download Summary</span>
              </MenuItem>
            </Menu>

            {/* Pagination Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <span className="text-xs sm:text-sm text-[#787571]">
                Page {pagination.page} of {totalPages} ({pagination.total} total)
              </span>

              <div className="flex items-center gap-2.5">
                <CustomButton
                  buttonStyle={page <= 1 ? "disabled" : "outlined"}
                  label="Previous"
                  disabled={page <= 1}
                  customStyles="font-medium! text-xs! sm:text-sm! px-4! py-2! rounded-lg!"
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                />
                <CustomButton
                  buttonStyle={page >= totalPages ? "disabled" : "outlined"}
                  label="Next"
                  disabled={page >= totalPages}
                  customStyles="font-medium! text-xs! sm:text-sm! px-5! py-2! rounded-lg!"
                  onClick={() =>
                    setPage((prev) => Math.min(prev + 1, totalPages))
                  }
                />
              </div>
            </div>
          </>
        )}
      </CustomBox>

      {/* Payout Transaction Detail Modal */}
      <PayoutDetailModal
        transaction={detailTransaction}
        onClose={() => setDetailTransaction(null)}
        onDownloadReceipt={handleDownloadReceipt}
      />
    </div>
  );
};

export default PayoutsPage;
