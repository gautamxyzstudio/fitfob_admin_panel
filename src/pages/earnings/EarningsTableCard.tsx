import React, { useMemo, useState } from "react";
import CustomBox from "../../components/atoms/customBox/CustomBox";
import CustomButton from "../../components/atoms/customButton/CustomButton";
import EmptyScreenView from "../../components/atoms/emptyScreenView/EmptyScreenView";
import { ICONS } from "../../assets/exports";
import { FilterList } from "@mui/icons-material";
import { Popover } from "@mui/material";
import { X as CloseIcon } from "lucide-react";
import type { TransactionStatus } from "./earnings.types";

export interface EarningsTableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
}

interface BaseTransactionRow {
  id: string;
  transactionId: string;
  paymentMethod: string;
  methodType: "Card" | "UPI";
  status: TransactionStatus;
}

interface EarningsTableCardProps<T extends BaseTransactionRow> {
  title: string;
  columns: EarningsTableColumn<T>[];
  rows: T[];
  searchFields: (row: T) => string[];
  emptyTitle: string;
  emptySubtitle: string;
  onRowClick?: (row: T) => void;
  rowsPerPage?: number;
}

function EarningsTableCard<T extends BaseTransactionRow>({
  title,
  columns,
  rows,
  searchFields,
  emptyTitle,
  emptySubtitle,
  onRowClick,
  rowsPerPage = 3,
}: EarningsTableCardProps<T>) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | TransactionStatus>(
    "All",
  );
  const [methodFilter, setMethodFilter] = useState<"All" | "Card" | "UPI">(
    "All",
  );

  const [filterAnchorEl, setFilterAnchorEl] = useState<HTMLElement | null>(
    null,
  );
  const [tempStatus, setTempStatus] = useState<"All" | TransactionStatus>(
    "All",
  );
  const [tempMethod, setTempMethod] = useState<"All" | "Card" | "UPI">("All");

  const [page, setPage] = useState(0);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      if (statusFilter !== "All" && row.status !== statusFilter) return false;
      if (methodFilter !== "All" && row.methodType !== methodFilter) {
        return false;
      }

      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase().trim();
        const haystacks = searchFields(row).map((s) => s.toLowerCase());
        if (!haystacks.some((val) => val.includes(q))) return false;
      }
      return true;
    });
  }, [rows, statusFilter, methodFilter, searchTerm, searchFields]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / rowsPerPage));
  const paginatedRows = useMemo(() => {
    return filteredRows.slice(
      page * rowsPerPage,
      page * rowsPerPage + rowsPerPage,
    );
  }, [filteredRows, page, rowsPerPage]);

  const activeFilterCount =
    (statusFilter !== "All" ? 1 : 0) + (methodFilter !== "All" ? 1 : 0);

  const resetAll = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setMethodFilter("All");
    setPage(0);
  };

  return (
    <CustomBox customClasses="p-5 sm:p-6 shadow-xs flex flex-col gap-y-4">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-base sm:text-lg font-semibold text-[#1C1C1C]">
          {title}
        </h2>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="relative flex items-center bg-[#F2F2F2] rounded-xl px-3.5 py-2 w-full sm:w-72">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(0);
              }}
              placeholder="Search Transaction"
              className="w-full bg-transparent text-xs sm:text-sm text-[#1C1C1C] placeholder:text-[#787571] focus:outline-none pr-6"
            />
            <img
              src={ICONS.Search}
              alt="search"
              className="w-4.5 h-4.5 opacity-60 pointer-events-none shrink-0"
            />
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
                setTempStatus(statusFilter);
                setTempMethod(methodFilter);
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
                  setStatusFilter("All");
                  setMethodFilter("All");
                  setPage(0);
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
                  width: 270,
                  p: 2.5,
                  border: "1px solid #E5E7EB",
                },
              },
            }}
          >
            <div className="flex flex-col gap-3.5">
              <div className="text-sm font-bold text-[#1C1C1C] border-b border-gray-100 pb-2">
                Filter Transactions
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                  Status
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(["All", "Active", "Inactive"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setTempStatus(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                        tempStatus === st
                          ? "bg-red-50 text-primary border-primary font-semibold"
                          : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                  Payment Method
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(["All", "Card", "UPI"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setTempMethod(m)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                        tempMethod === m
                          ? "bg-red-50 text-primary border-primary font-semibold"
                          : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    setTempStatus("All");
                    setTempMethod("All");
                    setStatusFilter("All");
                    setMethodFilter("All");
                    setPage(0);
                    setFilterAnchorEl(null);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 text-xs font-semibold cursor-pointer"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter(tempStatus);
                    setMethodFilter(tempMethod);
                    setPage(0);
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

      {/* Table or Empty View */}
      {filteredRows.length === 0 ? (
        <EmptyScreenView
          isDataEmpty={true}
          emptyViewTitle={emptyTitle}
          emptyViewSubTitle={emptySubtitle}
          actionButtonLabel="Reset Filters"
          actionButtonHandler={resetAll}
        />
      ) : (
        <>
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[740px]">
              <thead>
                <tr className="bg-[#F2F2F2] text-[#6B7280] text-xs sm:text-sm font-medium">
                  {columns.map((col, idx) => (
                    <th
                      key={col.key}
                      className={`py-3 px-4 font-medium ${
                        idx === 0 ? "rounded-l-xl" : ""
                      } ${idx === columns.length - 1 ? "rounded-r-xl" : ""}`}
                    >
                      {col.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]/70 text-xs sm:text-sm text-[#1C1C1C]">
                {paginatedRows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => onRowClick?.(row)}
                    className={`transition-colors ${
                      onRowClick ? "hover:bg-gray-50/80 cursor-pointer" : ""
                    }`}
                  >
                    {columns.map((col) => (
                      <td key={col.key} className="py-4 px-4">
                        {col.render(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
            <span className="text-xs sm:text-sm text-[#787571]">
              Page {page + 1} of {totalPages}
            </span>

            <div className="flex items-center gap-2.5">
              <CustomButton
                buttonStyle={page === 0 ? "disabled" : "outlined"}
                label="Previous"
                disabled={page === 0}
                customStyles="font-medium! text-xs! sm:text-sm! px-4! py-2! rounded-lg!"
                onClick={() => setPage((prev) => Math.max(prev - 1, 0))}
              />
              <CustomButton
                buttonStyle={page >= totalPages - 1 ? "disabled" : "outlined"}
                label="Next"
                disabled={page >= totalPages - 1}
                customStyles="font-medium! text-xs! sm:text-sm! px-5! py-2! rounded-lg!"
                onClick={() =>
                  setPage((prev) => Math.min(prev + 1, totalPages - 1))
                }
              />
            </div>
          </div>
        </>
      )}
    </CustomBox>
  );
}

export default EarningsTableCard;
