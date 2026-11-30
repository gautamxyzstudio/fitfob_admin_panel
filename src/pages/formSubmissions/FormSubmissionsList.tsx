import { useState } from "react";
import { useNavigate } from "react-router";
import type { GridColDef } from "@mui/x-data-grid";
import { Box, Menu, MenuItem } from "@mui/material";
import {
  Check,
  FilterList,
  KeyboardArrowDown,
  Visibility,
  FiberManualRecord,
} from "@mui/icons-material";
import { Building2, User, Globe, Shield, UserCheck } from "lucide-react";

import CustomBox from "../../components/atoms/customBox/CustomBox";
import CustomSearch from "../../components/atoms/customSearch/CustomSearch";
import CustomButton from "../../components/atoms/customButton/CustomButton";
import CustomDataTable from "../../components/atoms/customDataTable/CustomDataTable";
import { formatLocalDate } from "../../utility/dayjs";
import { useFormSubmissions } from "../../hooks/formSubmission/useFormSubmissions";
import type {
  SubmissionStatus,
} from "../../api/formSubmission/formSubmission.types";

const STATUS_OPTIONS: { label: string; value: string; color: string }[] = [
  { label: "All Statuses", value: "all", color: "#6E6E73" },
  { label: "New", value: "new", color: "#2563EB" },
  { label: "Contacted", value: "contacted", color: "#D97706" },
  { label: "In Progress", value: "in_progress", color: "#EA580C" },
  { label: "Verified", value: "verified", color: "#16A34A" },
  { label: "Converted", value: "converted", color: "#059669" },
  { label: "Rejected", value: "rejected", color: "#DC2626" },
  { label: "Closed", value: "closed", color: "#4B5563" },
];

const SOURCE_OPTIONS = [
  { label: "All Sources", value: "all" },
  { label: "Website", value: "website" },
  { label: "Admin", value: "admin" },
  { label: "Sub-Admin", value: "subadmin" },
];

const getStatusBadge = (status: SubmissionStatus | string) => {
  switch (status) {
    case "new":
      return { bg: "bg-blue-50 text-blue-700 border-blue-200", label: "New" };
    case "contacted":
      return { bg: "bg-amber-50 text-amber-700 border-amber-200", label: "Contacted" };
    case "in_progress":
      return { bg: "bg-orange-50 text-orange-700 border-orange-200", label: "In Progress" };
    case "verified":
      return { bg: "bg-green-50 text-green-700 border-green-200", label: "Verified" };
    case "converted":
      return { bg: "bg-emerald-50 text-emerald-700 border-emerald-200", label: "Converted" };
    case "rejected":
      return { bg: "bg-red-50 text-red-700 border-red-200", label: "Rejected" };
    case "closed":
      return { bg: "bg-gray-100 text-gray-700 border-gray-300", label: "Closed" };
    default:
      return { bg: "bg-gray-100 text-gray-700 border-gray-200", label: status || "New" };
  }
};

const FormSubmissionsList = () => {
  const navigate = useNavigate();

  // Filters & State
  const [category, setCategory] = useState<"all" | "gym_owner" | "customer">("all");
  const [readStatus, setReadStatus] = useState<"all" | "unread" | "read">("all");
  const [status, setStatus] = useState<string>("all");
  const [source, setSource] = useState<string>("all");
  const [search, setSearch] = useState<string>("");
  const [page, setPage] = useState<number>(0);
  const rowsPerPage = 10;

  // Anchors for dropdown menus
  const [statusAnchorEl, setStatusAnchorEl] = useState<null | HTMLElement>(null);
  const [sourceAnchorEl, setSourceAnchorEl] = useState<null | HTMLElement>(null);

  // Hook query
  const { submissions, counts, meta, loading } = useFormSubmissions({
    category,
    readStatus,
    status: status !== "all" ? status : undefined,
    source: source !== "all" ? source : undefined,
    search: search || undefined,
    page: page + 1,
    pageSize: rowsPerPage,
  });

  const totalPages = Math.ceil((meta?.pagination?.total || submissions.length) / rowsPerPage);

  const columns: GridColDef[] = [
    {
      field: "requestId",
      headerName: "Request ID",
      width: 140,
      renderCell: (params) => {
        const isRead = params.row.isRead;
        return (
          <div className="flex items-center gap-x-2">
            {!isRead && (
              <span
                title="Unread"
                className="w-2 h-2 rounded-full bg-primary shrink-0 animate-pulse"
              />
            )}
            <span className="font-semibold text-xs tracking-wider text-primary bg-primary/5 px-2.5 py-1 rounded-md border border-primary/20">
              #{params.row.requestId || params.row.id}
            </span>
          </div>
        );
      },
    },
    {
      field: "fullName",
      headerName: "Name & Contact",
      width: 250,
      renderCell: (params) => {
        return (
          <div className="flex flex-col justify-center py-1">
            <span className="font-medium text-sm text-[#111114]">
              {params.row.fullName || `${params.row.firstName || ""} ${params.row.lastName || ""}`}
            </span>
            <div className="flex items-center gap-x-2 text-[11px] text-[#6E6E73] mt-0.5">
              <span className="truncate max-w-32.5" title={params.row.email}>
                {params.row.email}
              </span>
              <span>•</span>
              <span>{params.row.phone}</span>
            </div>
          </div>
        );
      },
    },
    {
      field: "userType",
      headerName: "Category",
      width: 140,
      renderCell: (params) => {
        const isGymOwner = params.row.userType === "gym_owner";
        return (
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
              isGymOwner
                ? "bg-purple-50 text-purple-700 border-purple-200"
                : "bg-blue-50 text-blue-700 border-blue-200"
            }`}
          >
            {isGymOwner ? (
              <Building2 className="w-3.5 h-3.5" />
            ) : (
              <User className="w-3.5 h-3.5" />
            )}
            <span>{isGymOwner ? "Gym Owner" : "Customer"}</span>
          </div>
        );
      },
    },
    {
      field: "submissionSource",
      headerName: "Added By",
      width: 150,
      renderCell: (params) => {
        const src = params.row.submissionSource || "website";
        let label = "Website";
        let icon = <Globe className="w-3.5 h-3.5" />;
        let badgeStyle = "bg-gray-100 text-gray-700 border-gray-200";

        if (src === "admin") {
          label = "Admin";
          icon = <Shield className="w-3.5 h-3.5" />;
          badgeStyle = "bg-indigo-50 text-indigo-700 border-indigo-200";
        } else if (src === "subadmin") {
          label = "Sub-Admin";
          icon = <UserCheck className="w-3.5 h-3.5" />;
          badgeStyle = "bg-teal-50 text-teal-700 border-teal-200";
        }

        const creator = params.row.createdByAdmin?.fullName || params.row.createdByAdmin?.username;

        return (
          <div className="flex flex-col justify-center">
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border w-fit ${badgeStyle}`}
            >
              {icon}
              <span>{label}</span>
            </div>
            {creator && (
              <span className="text-[10px] text-[#8E8E93] mt-0.5 truncate max-w-30" title={creator}>
                by {creator}
              </span>
            )}
          </div>
        );
      },
    },
    {
      field: "clubDetails",
      headerName: "Gym / Location",
      width: 200,
      renderCell: (params) => {
        const gymName = params.row.clubName || "Direct Enquiry";
        const city = params.row.city || "";
        return (
          <div className="flex flex-col justify-center py-1">
            <span className="font-medium text-xs text-[#111114] truncate max-w-45" title={gymName}>
              {gymName}
            </span>
            {city && (
              <span className="text-[11px] text-[#6E6E73] truncate max-w-45">
                {city}
              </span>
            )}
          </div>
        );
      },
    },
    {
      field: "createdAt",
      headerName: "Submitted",
      width: 120,
      renderCell: (params) => (
        <span className="text-xs text-[#4B5563]">
          {formatLocalDate(params.row.createdAt, "DD/MM/YYYY")}
        </span>
      ),
    },
    {
      field: "enquiryStatus",
      headerName: "Status",
      width: 100,
      renderCell: (params) => {
        const badge = getStatusBadge(params.row.enquiryStatus);
        return (
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold capitalize border ${badge.bg}`}
          >
            {badge.label}
          </span>
        );
      },
    },
    {
      field: "action",
      headerName: "Action",
      width: 80,
      renderCell: (params) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/form-submissions/view/${params.row.id}`);
          }}
          className="bg-bg p-1.5 rounded-lg text-secondary-text hover:text-primary hover:bg-primary/10 cursor-pointer transition-colors"
          title="View details"
        >
          <Visibility className="w-4 h-4" />
        </button>
      ),
    },
  ];

  return (
    <CustomBox customClasses="p-4 h-full flex flex-col gap-y-4">
      {/* Top Header & Category Pills */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#111114]">Form Submissions</h2>
          <p className="text-xs text-[#6E6E73] mt-0.5">
            Manage website enquiries and onboarding requests from gym owners and customers.
          </p>
        </div>

        {/* Category Pills (All, Gym Owner, Customer) */}
        <div className="flex items-center gap-1.5 bg-[#F2F2F4] p-1 rounded-xl">
          <button
            onClick={() => {
              setCategory("all");
              setPage(0);
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              category === "all"
                ? "bg-white text-[#111114] shadow-sm font-semibold"
                : "text-[#6E6E73] hover:text-[#111114]"
            }`}
          >
            All Submissions
          </button>
          <button
            onClick={() => {
              setCategory("gym_owner");
              setPage(0);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              category === "gym_owner"
                ? "bg-white text-purple-700 shadow-sm font-semibold"
                : "text-[#6E6E73] hover:text-[#111114]"
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Gym Owner</span>
          </button>
          <button
            onClick={() => {
              setCategory("customer");
              setPage(0);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              category === "customer"
                ? "bg-white text-blue-700 shadow-sm font-semibold"
                : "text-[#6E6E73] hover:text-[#111114]"
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Customer</span>
          </button>
        </div>
      </div>

      {/* Tabs Row (All, Unread, Read) + Search & Filter Menus */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1 border-t border-gray-100">
        {/* Read Status Tabs with badge counts */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setReadStatus("all");
              setPage(0);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer flex items-center gap-2 ${
              readStatus === "all"
                ? "bg-[#111114] text-white font-semibold shadow-sm"
                : "bg-white text-[#6E6E73] border border-gray-200 hover:border-gray-300"
            }`}
          >
            <span>All</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                readStatus === "all" ? "bg-white/20 text-white" : "bg-gray-100 text-gray-700"
              }`}
            >
              {counts.all}
            </span>
          </button>

          <button
            onClick={() => {
              setReadStatus("unread");
              setPage(0);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer flex items-center gap-2 ${
              readStatus === "unread"
                ? "bg-primary text-white font-semibold shadow-sm"
                : "bg-white text-[#6E6E73] border border-gray-200 hover:border-gray-300"
            }`}
          >
            <FiberManualRecord className={` text-xs! ${readStatus === "unread" ? "text-white" : "text-primary"} animate-pulse`} />
            <span>Unread</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                readStatus === "unread" ? "bg-white/20 text-white" : "bg-primary/10 text-primary"
              }`}
            >
              {counts.unread}
            </span>
          </button>

          <button
            onClick={() => {
              setReadStatus("read");
              setPage(0);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer flex items-center gap-2 ${
              readStatus === "read"
                ? "bg-gray-800 text-white font-semibold shadow-sm"
                : "bg-white text-[#6E6E73] border border-gray-200 hover:border-gray-300"
            }`}
          >
            <span>Read</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                readStatus === "read" ? "bg-white/20 text-white" : "bg-gray-100 text-gray-700"
              }`}
            >
              {counts.read}
            </span>
          </button>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          <CustomSearch
            placeholder="Search name, phone, gym, request ID..."
            sx={{
              minWidth: { xs: "100%", sm: 260 },
              "& .MuiOutlinedInput-input": {
                paddingY: "10px !important",
                fontSize: "13px",
              },
            }}
            onSearch={(term) => {
              setSearch(term);
              setPage(0);
            }}
          />

          {/* Status Filter Dropdown */}
          <CustomButton
            buttonStyle="white"
            label={STATUS_OPTIONS.find((s) => s.value === status)?.label || "Status"}
            icon={<FilterList fontSize="small" />}
            endIcon={<KeyboardArrowDown fontSize="small" />}
            onClick={(e) => setStatusAnchorEl(e.currentTarget)}
          />
          <Menu
            anchorEl={statusAnchorEl}
            open={Boolean(statusAnchorEl)}
            onClose={() => setStatusAnchorEl(null)}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
            slotProps={{
              paper: {
                sx: {
                  borderRadius: "12px",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
                  mt: 1,
                  minWidth: 170,
                  p: 0.5,
                },
              },
            }}
          >
            {STATUS_OPTIONS.map((opt) => (
              <MenuItem
                key={opt.value}
                selected={status === opt.value}
                onClick={() => {
                  setStatus(opt.value);
                  setPage(0);
                  setStatusAnchorEl(null);
                }}
                sx={{
                  borderRadius: "8px",
                  fontSize: "13px",
                  fontWeight: status === opt.value ? 600 : 400,
                  display: "flex",
                  justifyContent: "space-between",
                  py: 1,
                  px: 2,
                }}
              >
                <span>{opt.label}</span>
                {status === opt.value && <Check className="w-4 h-4 text-primary" fontSize="small" />}
              </MenuItem>
            ))}
          </Menu>

          {/* Source Filter Dropdown */}
          <CustomButton
            buttonStyle="white"
            label={SOURCE_OPTIONS.find((s) => s.value === source)?.label || "Source"}
            endIcon={<KeyboardArrowDown fontSize="small" />}
            onClick={(e) => setSourceAnchorEl(e.currentTarget)}
          />
          <Menu
            anchorEl={sourceAnchorEl}
            open={Boolean(sourceAnchorEl)}
            onClose={() => setSourceAnchorEl(null)}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
            slotProps={{
              paper: {
                sx: {
                  borderRadius: "12px",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
                  mt: 1,
                  minWidth: 160,
                  p: 0.5,
                },
              },
            }}
          >
            {SOURCE_OPTIONS.map((opt) => (
              <MenuItem
                key={opt.value}
                selected={source === opt.value}
                onClick={() => {
                  setSource(opt.value);
                  setPage(0);
                  setSourceAnchorEl(null);
                }}
                sx={{
                  borderRadius: "8px",
                  fontSize: "13px",
                  fontWeight: source === opt.value ? 600 : 400,
                  display: "flex",
                  justifyContent: "space-between",
                  py: 1,
                  px: 2,
                }}
              >
                <span>{opt.label}</span>
                {source === opt.value && <Check className="w-4 h-4 text-primary" fontSize="small" />}
              </MenuItem>
            ))}
          </Menu>
        </div>
      </div>

      {/* Main Data Table */}
      <CustomDataTable
        columns={columns}
        rows={submissions}
        className="w-full h-full"
        isLoading={loading}
        isDataEmpty={submissions.length === 0}
        emptyViewTitle="No form submissions found"
        emptyViewSubTitle="There are currently no enquiries matching your filter criteria."
        withPagination={true}
        onRowClick={(row) => navigate(`/form-submissions/view/${row.id}`)}
        paginationControls={
          <Box display="flex" justifyContent="space-between" alignItems="center" mt={2}>
            <span className="text-secondary-text text-sm">
              {meta?.pagination?.total && meta.pagination.total > 0
                ? `${page * rowsPerPage + 1} - ${Math.min(
                    (page + 1) * rowsPerPage,
                    meta.pagination.total
                  )} of ${meta.pagination.total} submissions`
                : "0 submissions"}
            </span>
            <Box display="flex" gap={1}>
              <CustomButton
                buttonStyle={page === 0 ? "disabled" : "outlined"}
                label="Previous"
                disabled={page === 0}
                customStyles="font-normal!"
                onClick={() => setPage((prev) => Math.max(prev - 1, 0))}
              />
              <CustomButton
                buttonStyle={page >= totalPages - 1 ? "disabled" : "outlined"}
                label="Next"
                disabled={page >= totalPages - 1}
                customStyles="font-normal!"
                onClick={() => setPage((prev) => Math.min(prev + 1, totalPages - 1))}
              />
            </Box>
          </Box>
        }
      />
    </CustomBox>
  );
};

export default FormSubmissionsList;
