/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  ChevronLeft,
  Building2,
  User,
  Globe,
  Shield,
  UserCheck,
  Mail,
  Phone,
  MapPin,
  Clock,
  IndianRupee,
  Calendar,
  CheckCircle2,
  Image as ImageIcon,
  History,
  X,
  ChevronRight,
} from "lucide-react";
import { Dialog, MenuItem, Select, TextField, FormControl, InputLabel } from "@mui/material";

import CustomBox from "../../components/atoms/customBox/CustomBox";
import CustomButton from "../../components/atoms/customButton/CustomButton";
import ActivityIndicator from "../../components/atoms/activityIndicator/ActivityIndicator";
import { formatLocalDate } from "../../utility/dayjs";
import { getMediaUrl } from "../../utility/utili";
import useSnackBarStore from "../../store/snackBar.store";
import {
  useFormSubmissionDetails,
  useUpdateSubmissionStatus,
} from "../../hooks/formSubmission/useFormSubmissions";
import type {
  SubmissionPhoto,
  SubmissionStatus,
} from "../../api/formSubmission/formSubmission.types";

const ALL_STATUSES: { label: string; value: SubmissionStatus }[] = [
  { label: "New", value: "new" },
  { label: "Contacted", value: "contacted" },
  { label: "In Progress", value: "in_progress" },
  { label: "Verified", value: "verified" },
  { label: "Converted", value: "converted" },
  { label: "Rejected", value: "rejected" },
  { label: "Closed", value: "closed" },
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

const ViewFormSubmission = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { setSnackBar } = useSnackBarStore();

  const { submission, loading, refetch } = useFormSubmissionDetails(id);
  const { mutate: updateStatus, isPending: isUpdatingStatus } = useUpdateSubmissionStatus();

  // Status Modal state
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<SubmissionStatus>("new");
  const [statusNotes, setStatusNotes] = useState("");

  // Photo Lightbox state
  const [previewPhotoIndex, setPreviewPhotoIndex] = useState<number | null>(null);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <ActivityIndicator />
      </div>
    );
  }

  if (!submission) {
    return (
      <CustomBox customClasses="p-6 text-center">
        <h3 className="text-lg font-semibold text-[#111114]">Submission Not Found</h3>
        <p className="text-xs text-[#6E6E73] mt-1">
          The requested submission could not be found or has been removed.
        </p>
        <button
          onClick={() => navigate("/form-submissions")}
          className="mt-4 px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl cursor-pointer"
        >
          Back to Submissions
        </button>
      </CustomBox>
    );
  }

  const isGymOwner = submission.userType === "gym_owner";
  const statusBadge = getStatusBadge(submission.enquiryStatus);

  const handleOpenStatusModal = () => {
    setSelectedStatus(submission.enquiryStatus || "new");
    setStatusNotes(submission.notes || "");
    setStatusModalOpen(true);
  };

  const handleSaveStatus = () => {
    if (!id) return;
    updateStatus(
      {
        id,
        status: selectedStatus,
        notes: statusNotes.trim() || undefined,
      },
      {
        onSuccess: () => {
          setSnackBar("Submission status updated successfully!", "success");
          setStatusModalOpen(false);
          refetch();
        },
        onError: (err: any) => {
          setSnackBar(err.message || "Failed to update status", "error");
        },
      }
    );
  };

  const photos: SubmissionPhoto[] = submission.photos || [];

  return (
    <div className="flex flex-col gap-y-4 pb-8">
      {/* Top Header Card */}
      <CustomBox customClasses="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/form-submissions")}
            className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-[#111114] cursor-pointer transition-colors"
            title="Back to submissions"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-[#111114]">
                Submission #{submission.requestId || submission.id}
              </h2>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold capitalize border ${statusBadge.bg}`}
              >
                {statusBadge.label}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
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
              </span>
            </div>
            <p className="text-xs text-[#6E6E73] mt-1 flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5" />
              <span>Submitted on {formatLocalDate(submission.createdAt, "DD MMMM YYYY, hh:mm A")}</span>
            </p>
          </div>
        </div>

        {/* Top Header Actions */}
        <div className="flex items-center gap-3">
          <CustomButton
            label="Change Status"
            buttonStyle="primary"
            onClick={handleOpenStatusModal}
          />
        </div>
      </CustomBox>

      {/* Main Grid Layout: Left Details (65%), Right Audits (35%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Form Fields & Details */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* Contact Details Card */}
          <CustomBox customClasses="p-5">
            <h3 className="text-sm font-bold text-[#111114] flex items-center gap-2 pb-3 border-b border-gray-100">
              <User className="w-4 h-4 text-primary" />
              <span>Contact Information</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4">
              <div>
                <span className="block text-[11px] font-semibold text-[#8E8E93] uppercase tracking-wider">
                  Full Name
                </span>
                <span className="text-sm font-semibold text-[#111114] mt-0.5 block">
                  {submission.fullName ||
                    `${submission.firstName || ""} ${submission.lastName || ""}`.trim() ||
                    "N/A"}
                </span>
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-[#8E8E93] uppercase tracking-wider">
                  Email Address
                </span>
                <a
                  href={`mailto:${submission.email}`}
                  className="text-sm font-medium text-primary hover:underline flex items-center gap-1.5 mt-0.5"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span className="truncate">{submission.email}</span>
                </a>
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-[#8E8E93] uppercase tracking-wider">
                  Phone / Mobile
                </span>
                <a
                  href={`tel:${submission.phone}`}
                  className="text-sm font-medium text-[#111114] hover:text-primary flex items-center gap-1.5 mt-0.5"
                >
                  <Phone className="w-3.5 h-3.5 text-green-600" />
                  <span>{submission.phone}</span>
                </a>
              </div>

              {isGymOwner && (
                <div>
                  <span className="block text-[11px] font-semibold text-[#8E8E93] uppercase tracking-wider">
                    Role at Gym
                  </span>
                  <span className="text-sm font-medium text-[#111114] mt-0.5 block">
                    {submission.ownerRole || "Owner"}
                  </span>
                </div>
              )}

              <div>
                <span className="block text-[11px] font-semibold text-[#8E8E93] uppercase tracking-wider">
                  Submission Source
                </span>
                <div className="flex items-center gap-1.5 mt-1">
                  {submission.submissionSource === "admin" ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
                      <Shield className="w-3 h-3" />
                      <span>Admin</span>
                    </span>
                  ) : submission.submissionSource === "subadmin" ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200">
                      <UserCheck className="w-3 h-3" />
                      <span>Sub-Admin</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                      <Globe className="w-3 h-3" />
                      <span>Website Form</span>
                    </span>
                  )}
                  {submission.createdByAdmin && (
                    <span className="text-xs text-[#6E6E73]">
                      (Added by {submission.createdByAdmin.fullName || submission.createdByAdmin.username})
                    </span>
                  )}
                </div>
              </div>
            </div>
          </CustomBox>

          {/* Gym Details Card (For Gym Owner) */}
          {isGymOwner && (
            <CustomBox customClasses="p-5">
              <h3 className="text-sm font-bold text-[#111114] flex items-center gap-2 pb-3 border-b border-gray-100">
                <Building2 className="w-4 h-4 text-purple-600" />
                <span>Gym & Facility Details</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                <div>
                  <span className="block text-[11px] font-semibold text-[#8E8E93] uppercase tracking-wider">
                    Gym Name
                  </span>
                  <span className="text-base font-bold text-[#111114] mt-0.5 block">
                    {submission.clubName || "N/A"}
                  </span>
                </div>

                <div>
                  <span className="block text-[11px] font-semibold text-[#8E8E93] uppercase tracking-wider">
                    City & Pincode
                  </span>
                  <span className="text-sm font-medium text-[#111114] mt-0.5 block">
                    {submission.city || ""}{" "}
                    {submission.pincode ? `(${submission.pincode})` : ""}
                  </span>
                </div>

                <div>
                  <span className="block text-[11px] font-semibold text-[#8E8E93] uppercase tracking-wider">
                    Monthly Fee
                  </span>
                  <span className="text-sm font-semibold text-green-700 mt-0.5 flex items-center gap-0.5">
                    <IndianRupee className="w-3.5 h-3.5" />
                    <span>{submission.monthlyFee || "Not specified"}</span>
                  </span>
                </div>

                <div className="sm:col-span-2">
                  <span className="block text-[11px] font-semibold text-[#8E8E93] uppercase tracking-wider">
                    Gym Address
                  </span>
                  <span className="text-sm font-medium text-[#111114] mt-0.5 flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{submission.gymAddress || "N/A"}</span>
                  </span>
                </div>

                <div>
                  <span className="block text-[11px] font-semibold text-[#8E8E93] uppercase tracking-wider">
                    Opening Hours
                  </span>
                  <span className="text-sm font-medium text-[#111114] mt-0.5 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#6E6E73]" />
                    <span>{submission.openingHours || "Not specified"}</span>
                  </span>
                </div>
              </div>

              {/* Gym Types Chips */}
              {Array.isArray(submission.gymTypes) && submission.gymTypes.length > 0 && (
                <div className="mt-4 pt-3 border-t border-gray-100">
                  <span className="block text-[11px] font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">
                    Gym / Studio Types
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {submission.gymTypes.map((type, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200"
                      >
                        ✓ {type}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Amenities Chips */}
              {Array.isArray(submission.amenities) && submission.amenities.length > 0 && (
                <div className="mt-4 pt-3 border-t border-gray-100">
                  <span className="block text-[11px] font-semibold text-[#8E8E93] uppercase tracking-wider mb-2">
                    Available Amenities & Facilities
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {submission.amenities.map((amenity, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-[#111114] border border-gray-200"
                      >
                        ✓ {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </CustomBox>
          )}

          {/* Customer Enquiry Details Card (For Customer) */}
          {!isGymOwner && (
            <CustomBox customClasses="p-5">
              <h3 className="text-sm font-bold text-[#111114] flex items-center gap-2 pb-3 border-b border-gray-100">
                <Building2 className="w-4 h-4 text-blue-600" />
                <span>Enquired Gym Details</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                <div>
                  <span className="block text-[11px] font-semibold text-[#8E8E93] uppercase tracking-wider">
                    Selected Gym
                  </span>
                  <span className="text-base font-bold text-[#111114] mt-0.5 block">
                    {submission.clubName || "Direct Enquiry"}
                  </span>
                </div>

                <div>
                  <span className="block text-[11px] font-semibold text-[#8E8E93] uppercase tracking-wider">
                    Location / City
                  </span>
                  <span className="text-sm font-medium text-[#111114] mt-0.5 block">
                    {submission.city || "Not specified"}
                  </span>
                </div>

                <div>
                  <span className="block text-[11px] font-semibold text-[#8E8E93] uppercase tracking-wider">
                    Distance
                  </span>
                  <span className="text-sm font-medium text-[#111114] mt-0.5 block">
                    {submission.distanceKm !== null && submission.distanceKm !== undefined
                      ? `${submission.distanceKm} km away`
                      : "Direct selection"}
                  </span>
                </div>

                <div className="sm:col-span-2">
                  <span className="block text-[11px] font-semibold text-[#8E8E93] uppercase tracking-wider">
                    Gym Address
                  </span>
                  <span className="text-sm font-medium text-[#111114] mt-0.5 flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{submission.gymAddress || "N/A"}</span>
                  </span>
                </div>

                <div>
                  <span className="block text-[11px] font-semibold text-[#8E8E93] uppercase tracking-wider">
                    Location Discovery Method
                  </span>
                  <span className="text-sm font-medium text-[#111114] mt-0.5 capitalize block">
                    {submission.locationMethod === "gps" ? "GPS Radius" : "Manual Selection"}
                  </span>
                </div>
              </div>
            </CustomBox>
          )}

          {/* Photos Gallery Card (If gym owner uploaded photos) */}
          {isGymOwner && (
            <CustomBox customClasses="p-5">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <h3 className="text-sm font-bold text-[#111114] flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-primary" />
                  <span>Uploaded Gym Photos ({photos.length})</span>
                </h3>
              </div>

              {photos.length === 0 ? (
                <p className="text-xs text-[#8E8E93] italic py-4">
                  No photos were uploaded with this submission.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-4">
                  {photos.map((photo, idx) => {
                    const imgUrl = getMediaUrl(photo.url || photo);
                    return (
                      <div
                        key={idx}
                        onClick={() => setPreviewPhotoIndex(idx)}
                        className="group relative aspect-4/3 rounded-xl overflow-hidden border border-gray-200 bg-gray-50 cursor-pointer shadow-xs hover:shadow-md transition-all"
                      >
                        <img
                          src={imgUrl}
                          alt={photo.name || `Gym photo ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <span className="text-white text-xs font-semibold px-2.5 py-1 rounded-full bg-black/60">
                            View Full
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CustomBox>
          )}
        </div>

        {/* Right Column: "Read By Admins" Audit & Activity History */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Read By Audit Trail */}
          <CustomBox customClasses="p-5">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-sm font-bold text-[#111114] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                <span>Read By Admin / Sub-Admin</span>
              </h3>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-green-50 text-green-700">
                {submission.read_by_admins?.length || 0} Readers
              </span>
            </div>
            <p className="text-[11.5px] text-[#8E8E93] mt-1.5 leading-relaxed">
              Shows all Admin and Sub-Admin accounts that have accessed this submission with exact datetimestamps.
            </p>

            <div className="mt-4 flex flex-col gap-2.5">
              {!submission.read_by_admins || submission.read_by_admins.length === 0 ? (
                <p className="text-xs text-[#8E8E93] italic py-2">
                  Not opened by any admin yet.
                </p>
              ) : (
                submission.read_by_admins.map((reader, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-gray-100 bg-[#FAFAFB] flex items-start justify-between gap-2.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {(reader.name || "A")[0].toUpperCase()}
                      </div>
                      <div className="leading-tight">
                        <span className="block text-xs font-bold text-[#111114]">
                          {reader.name || "Administrator"}
                        </span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-gray-200 text-gray-700">
                            {reader.role || "Admin"}
                          </span>
                          {reader.email && (
                            <span className="text-[10.5px] text-[#8E8E93] truncate max-w-30" title={reader.email}>
                              {reader.email}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-[#6E6E73] block">
                        {formatLocalDate(reader.readAt, "DD/MM/YYYY")}
                      </span>
                      <span className="text-[10px] font-semibold text-[#111114] block">
                        {formatLocalDate(reader.readAt, "hh:mm A")}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CustomBox>

          {/* Submission Activity History Card */}
          <CustomBox customClasses="p-5">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-sm font-bold text-[#111114] flex items-center gap-2">
                <History className="w-4 h-4 text-primary" />
                <span>Activity History</span>
              </h3>
            </div>
            <p className="text-[11.5px] text-[#8E8E93] mt-1.5">
              Audit trail of submission status changes and updates.
            </p>

            <div className="mt-4 flex flex-col gap-3 relative before:absolute before:top-2 before:bottom-2 before:left-3.5 before:w-0.5 before:bg-gray-100">
              {!submission.activity_history || submission.activity_history.length === 0 ? (
                <p className="text-xs text-[#8E8E93] italic py-2 pl-6">
                  No activity history recorded yet.
                </p>
              ) : (
                submission.activity_history.map((item, idx) => {
                  const badge = item.toStatus ? getStatusBadge(item.toStatus) : null;
                  return (
                    <div key={idx} className="relative flex items-start gap-3 pl-1">
                      <span className="w-5 h-5 rounded-full bg-white border-2 border-primary text-primary flex items-center justify-center shrink-0 z-1 mt-0.5" />
                      <div className="flex-1 bg-[#FAFAFB] border border-gray-100 p-2.5 rounded-xl">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#111114] capitalize">
                            {item.action === "status_change"
                              ? `Status: ${item.fromStatus || "new"} → ${item.toStatus}`
                              : item.action}
                          </span>
                          {badge && (
                            <span className={`px-2 py-0.2 rounded text-[10px] font-semibold ${badge.bg}`}>
                              {badge.label}
                            </span>
                          )}
                        </div>

                        {item.notes && (
                          <p className="text-xs text-[#4B5563] mt-1 italic">
                            &ldquo;{item.notes}&rdquo;
                          </p>
                        )}

                        <div className="flex items-center justify-between text-[10px] text-[#8E8E93] mt-2 pt-1.5 border-t border-gray-200/60">
                          <span>
                            By: <strong>{item.adminName || "Website"}</strong>{" "}
                            {item.adminRole ? `(${item.adminRole})` : ""}
                          </span>
                          <span>{formatLocalDate(item.timestamp, "DD/MM/YYYY, hh:mm A")}</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CustomBox>
        </div>
      </div>

      {/* Change Status Modal Dialog */}
      <Dialog
        open={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        maxWidth="xs"
        fullWidth
        slotProps={{
          paper: {
            sx: { borderRadius: "16px", p: 1 },
          },
        }}
      >
        <div className="p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between pb-2 border-b border-gray-100">
            <h3 className="text-base font-bold text-[#111114]">Update Submission Status</h3>
            <button
              onClick={() => setStatusModalOpen(false)}
              className="p-1 rounded-lg text-gray-400 hover:text-black cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col gap-3">
            <FormControl fullWidth size="small">
              <InputLabel id="status-select-label">Status</InputLabel>
              <Select
                labelId="status-select-label"
                value={selectedStatus}
                label="Status"
                onChange={(e) => setSelectedStatus(e.target.value as SubmissionStatus)}
                sx={{ borderRadius: "10px" }}
              >
                {ALL_STATUSES.map((s) => (
                  <MenuItem key={s.value} value={s.value}>
                    <span className="capitalize">{s.label}</span>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              fullWidth
              multiline
              rows={3}
              label="Notes / Remarks (Optional)"
              placeholder="e.g. Called owner, confirmed verification for tomorrow..."
              value={statusNotes}
              onChange={(e) => setStatusNotes(e.target.value)}
              slotProps={{
                input: {
                  sx: { borderRadius: "10px", fontSize: "13px" },
                },
              }}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
            <CustomButton
              label="Cancel"
              buttonStyle="outlined"
              onClick={() => setStatusModalOpen(false)}
            />
            <CustomButton
              label={isUpdatingStatus ? "Updating..." : "Save Status"}
              buttonStyle="primary"
              disabled={isUpdatingStatus}
              onClick={handleSaveStatus}
            />
          </div>
        </div>
      </Dialog>

      {/* Photo Lightbox Modal */}
      {previewPhotoIndex !== null && photos[previewPhotoIndex] && (
        <Dialog
          open={previewPhotoIndex !== null}
          onClose={() => setPreviewPhotoIndex(null)}
          maxWidth="md"
          fullWidth
          slotProps={{
            paper: {
              sx: {
                borderRadius: "16px",
                background: "#000",
                overflow: "hidden",
                p: 0,
              },
            },
          }}
        >
          <div className="relative w-full h-[80vh] flex flex-col items-center justify-center">
            {/* Close button */}
            <button
              onClick={() => setPreviewPhotoIndex(null)}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/40 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Main photo */}
            <img
              src={getMediaUrl(photos[previewPhotoIndex].url || photos[previewPhotoIndex])}
              alt={photos[previewPhotoIndex].name || "Gym photo"}
              className="max-w-full max-h-[85%] object-contain"
            />

            {/* Prev / Next controls */}
            {previewPhotoIndex > 0 && (
              <button
                onClick={() => setPreviewPhotoIndex((prev) => (prev !== null ? prev - 1 : 0))}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/40 cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}
            {previewPhotoIndex < photos.length - 1 && (
              <button
                onClick={() => setPreviewPhotoIndex((prev) => (prev !== null ? prev + 1 : 0))}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/40 cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}

            {/* Bottom info */}
            <div className="absolute bottom-4 left-0 right-0 text-center text-white/80 text-xs">
              Photo {previewPhotoIndex + 1} of {photos.length} — {photos[previewPhotoIndex].name}
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
};

export default ViewFormSubmission;
