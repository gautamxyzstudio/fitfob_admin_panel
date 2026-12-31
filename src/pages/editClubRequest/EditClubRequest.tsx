/* eslint-disable @typescript-eslint/no-explicit-any */
import { useNavigate, useParams } from "react-router";
import {
  useClubOwnerDetails,
  useUpdateClubOwner,
} from "../../hooks/clubOwner/useClubOwner";
import CustomBox from "../../components/atoms/customBox/CustomBox";
import { ICONS } from "../../assets/exports";
import ActivityIndicator from "../../components/atoms/activityIndicator/ActivityIndicator";
import {
  formatFileSize,
  formatTimeRange,
  formatTo12Hour,
  formatTo24Hour,
  getClubPhotoUrl,
  getDocumentDetails,
  getMediaUrl,
  getTimeShort,
  parseSchedulingData,
  type ScheduleItem,
  type ScheduleSlotItem,
} from "../../utility/utili";
import { useEffect, useMemo, useRef, useState } from "react";
import { useUIStore } from "../../store/ui.store";
import useSnackBarStore from "../../store/snackBar.store";
import CustomButton from "../../components/atoms/customButton/CustomButton";
import { FileCard } from "../../components/atoms/fileCard/FileCard";
import WeeklySchedule from "../../components/atoms/weeklySchedule/WeeklySchedule";
import { Controller, useForm } from "react-hook-form";
import {
  CLUB_CATEGORIES,
  type EditClubForm,
} from "./types";
import {
  useClubTypes,
  useFacilities,
} from "../../hooks/appSettings/useAppSettings";
import type { FacilityOrClubTypeItem } from "../../api/appSettings/appSettings.types";
import TextInput from "../../components/modules/textInput/TextInput";
import { Autocomplete, Dialog, Popover } from "@mui/material";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { formatLocalDate } from "../../utility/dayjs";
import type { ClubOwnerDocument } from "../../api/clubRequest/clubRequest.types";

const parseTimeParts = (
  timeStr?: string | null,
  fallbackHour = "06",
  fallbackPeriod: "AM" | "PM" = "AM",
) => {
  if (!timeStr) {
    return { hour: fallbackHour, minute: "00", period: fallbackPeriod };
  }
  const formatted12 = formatTo12Hour(timeStr);
  const match = formatted12.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (match) {
    return {
      hour: match[1].padStart(2, "0"),
      minute: match[2],
      period: match[3].toUpperCase() as "AM" | "PM",
    };
  }
  return { hour: fallbackHour, minute: "00", period: fallbackPeriod };
};

interface TimePickerInputProps {
  label: string;
  value?: string;
  onChange: (val: string) => void;
  fallbackHour?: string;
  fallbackPeriod?: "AM" | "PM";
}

const TimePickerInput = ({
  label,
  value,
  onChange,
  fallbackHour = "06",
  fallbackPeriod = "AM",
}: TimePickerInputProps) => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const hourListRef = useRef<HTMLDivElement>(null);
  const minuteListRef = useRef<HTMLDivElement>(null);

  const { hour, minute, period } = parseTimeParts(
    value,
    fallbackHour,
    fallbackPeriod,
  );

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const updateTime = (newH: string, newM: string, newP: string) => {
    onChange(`${newH}:${newM} ${newP}`);
  };

  useEffect(() => {
    if (anchorEl) {
      setTimeout(() => {
        const selectedHourEl = hourListRef.current?.querySelector<HTMLElement>(
          `[data-value="${hour}"]`,
        );
        selectedHourEl?.scrollIntoView({ block: "center" });

        const selectedMinuteEl =
          minuteListRef.current?.querySelector<HTMLElement>(
            `[data-value="${minute}"]`,
          );
        selectedMinuteEl?.scrollIntoView({ block: "center" });
      }, 50);
    }
  }, [anchorEl, hour, minute]);

  const hours = Array.from({ length: 12 }, (_, i) =>
    String(i + 1).padStart(2, "0"),
  );
  const minutes = Array.from({ length: 60 }, (_, i) =>
    String(i).padStart(2, "0"),
  );
  const periods = ["AM", "PM"] as const;

  const displayTime = value ? formatTo12Hour(value) : `${hour}:${minute} ${period}`;

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={handleOpen}
        className="flex items-center gap-1.5 bg-background hover:bg-gray-200/60 px-2.5 py-1 rounded-lg border border-divider hover:border-primary transition cursor-pointer select-none group"
      >
        <span className="text-[11px] text-secondary-text font-medium">
          {label}:
        </span>
        <span className="text-xs font-semibold text-black group-hover:text-primary transition-colors">
          {displayTime}
        </span>
        <Clock
          size={13}
          className="text-secondary-text group-hover:text-primary transition-colors ml-0.5"
        />
      </div>

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "left",
        }}
        slotProps={{
          paper: {
            sx: {
              borderRadius: "14px",
              boxShadow:
                "0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
              border: "1px solid #E5E7EB",
              mt: 0.5,
              p: 1.5,
              width: "240px",
              zIndex: 1400,
            },
          },
        }}
      >
        {/* Header showing current selection in primary color */}
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-divider">
          <span className="text-[11px] font-medium text-secondary-text">
            {label} Time
          </span>
          <span className="text-xs font-bold text-primary px-2 py-0.5 rounded bg-[#ffdfe2]">
            {hour}:{minute} {period}
          </span>
        </div>

        {/* 3 columns: Hour, Minute, Period */}
        <div className="flex items-start justify-between gap-1">
          {/* Column 1: Hours */}
          <div className="flex flex-col items-center flex-1">
            <span className="text-[10px] uppercase font-bold text-secondary-text mb-1 tracking-wider">
              HR
            </span>
            <div
              ref={hourListRef}
              className="flex flex-col gap-1 max-h-44 overflow-y-auto w-full pr-0.5 scrollbar-thin"
            >
              {hours.map((h) => {
                const isSelected = h === hour;
                return (
                  <button
                    key={h}
                    type="button"
                    data-value={h}
                    onClick={() => updateTime(h, minute, period)}
                    className={`py-1 rounded-md text-xs font-semibold transition cursor-pointer text-center ${isSelected
                        ? "bg-primary text-white shadow-xs"
                        : "text-black hover:bg-[#ffdfe2]/60 hover:text-primary"
                      }`}
                  >
                    {h}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Column 2: Minutes */}
          <div className="flex flex-col items-center flex-1 border-x border-divider px-1">
            <span className="text-[10px] uppercase font-bold text-secondary-text mb-1 tracking-wider">
              MIN
            </span>
            <div
              ref={minuteListRef}
              className="flex flex-col gap-1 max-h-44 overflow-y-auto w-full pr-0.5 scrollbar-thin"
            >
              {minutes.map((m) => {
                const isSelected = m === minute;
                return (
                  <button
                    key={m}
                    type="button"
                    data-value={m}
                    onClick={() => updateTime(hour, m, period)}
                    className={`py-1 rounded-md text-xs font-semibold transition cursor-pointer text-center ${isSelected
                        ? "bg-primary text-white shadow-xs"
                        : "text-black hover:bg-[#ffdfe2]/60 hover:text-primary"
                      }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Column 3: AM / PM */}
          <div className="flex flex-col items-center flex-1">
            <span className="text-[10px] uppercase font-bold text-secondary-text mb-1 tracking-wider">
              AM/PM
            </span>
            <div className="flex flex-col gap-1 w-full">
              {periods.map((p) => {
                const isSelected = p === period;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => updateTime(hour, minute, p)}
                    className={`py-2 rounded-md text-xs font-bold transition cursor-pointer text-center ${isSelected
                        ? "bg-primary text-white shadow-xs"
                        : "text-black hover:bg-[#ffdfe2]/60 hover:text-primary"
                      }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Done button in primary color */}
        <button
          type="button"
          onClick={handleClose}
          className="w-full mt-2.5 py-1 text-xs font-bold bg-primary text-white rounded-lg hover:opacity-90 transition cursor-pointer shadow-xs"
        >
          Done
        </button>
      </Popover>
    </>
  );
};

const formatSlotsSummary = (slots: ScheduleSlotItem[]): string =>
  slots
    .map((s) =>
      s.shift?.trim()
        ? `${s.shift.trim().charAt(0).toUpperCase() + s.shift.trim().slice(1)}: ${s.timeStr}`
        : s.timeStr,
    )
    .join(", ");

const buildWeekdaySchedulingPayload = (items: ScheduleItem[]) => {
  const scheduling: Record<string, any> = {};
  items.forEach((item) => {
    const key = item.day.toLowerCase();
    if (!item.isOpen) {
      scheduling[key] = "closed";
      return;
    }

    if (Array.isArray(item.slots) && item.slots.length > 0) {
      const normalizedSlots = item.slots.map((slot) => ({
        ...(slot.shift?.trim()
          ? { shift: slot.shift.trim().toLowerCase() }
          : {}),
        openingTime: formatTo24Hour(slot.openingTime) || "06:00",
        closingTime: formatTo24Hour(slot.closingTime) || "22:00",
      }));
      scheduling[key] = {
        openingTime: normalizedSlots[0].openingTime,
        closingTime: normalizedSlots[normalizedSlots.length - 1].closingTime,
        slots: normalizedSlots,
      };
      return;
    }

    scheduling[key] = {
      openingTime: formatTo24Hour(item.openingTime) || "06:00",
      closingTime: formatTo24Hour(item.closingTime) || "22:00",
    };
  });
  return scheduling;
};

const matchOwnerItems = (
  rawOwnerItems: any,
  availableNames: string[],
  availableObjects: FacilityOrClubTypeItem[] = [],
): string[] => {
  if (!rawOwnerItems) return [];

  let list: any[] = [];
  if (Array.isArray(rawOwnerItems)) {
    list = rawOwnerItems;
  } else if (typeof rawOwnerItems === "string") {
    const trimmed = rawOwnerItems.trim();
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) list = parsed;
        else list = trimmed.split(",").map((s) => s.trim()).filter(Boolean);
      } catch {
        list = trimmed.split(",").map((s) => s.trim()).filter(Boolean);
      }
    } else {
      list = trimmed.split(",").map((s) => s.trim()).filter(Boolean);
    }
  }

  const matchedSet = new Set<string>();

  for (const rawItem of list) {
    if (!rawItem) continue;

    let itemName = "";
    let itemId: any = null;

    if (typeof rawItem === "string") {
      itemName = rawItem.trim();
    } else if (typeof rawItem === "object") {
      itemName = (
        rawItem.name ||
        rawItem.attributes?.name ||
        rawItem.title ||
        rawItem.facilityName ||
        rawItem.serviceName ||
        ""
      ).trim();
      itemId = rawItem.documentId || rawItem.id;
    } else {
      itemName = String(rawItem).trim();
    }

    // 1. Match against availableNames (case-insensitive)
    const matchedByName = availableNames.find(
      (availName) => availName.toLowerCase() === itemName.toLowerCase(),
    );

    if (matchedByName) {
      matchedSet.add(matchedByName);
      continue;
    }

    // 2. Match against availableObjects by ID / documentId
    if (availableObjects && availableObjects.length > 0) {
      const matchedByObj = availableObjects.find((obj) => {
        if (!obj) return false;
        if (
          itemId !== undefined &&
          itemId !== null &&
          itemId !== "" &&
          (obj.documentId === itemId || String((obj as any).id) === String(itemId))
        ) {
          return true;
        }
        if (
          itemName &&
          (obj.documentId === itemName || String((obj as any).id) === itemName)
        ) {
          return true;
        }
        return false;
      });

      if (matchedByObj?.name) {
        matchedSet.add(matchedByObj.name.trim());
        continue;
      }
    }

    // 3. Fallback: preserve existing owner name
    if (itemName) {
      matchedSet.add(itemName);
    }
  }

  return Array.from(matchedSet);
};

const EditClubRequest = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { selectedOwner, loading } = useClubOwnerDetails(id ? Number(id) : 0);
  const { updateClubOwner } = useUpdateClubOwner();

  const { facilities, isLoading: isFacilitiesLoading } = useFacilities();
  const { clubTypes, isLoading: isClubTypesLoading } = useClubTypes();

  // Extract all facility and clubtype (service) names only
  const facilityNames = useMemo(
    () =>
      Array.from(
        new Set(
          (facilities || [])
            .map((item) => (typeof item === "string" ? item : item?.name)?.trim())
            .filter(Boolean) as string[],
        ),
      ),
    [facilities],
  );

  const serviceNames = useMemo(
    () =>
      Array.from(
        new Set(
          (clubTypes || [])
            .map((item) => (typeof item === "string" ? item : item?.name)?.trim())
            .filter(Boolean) as string[],
        ),
      ),
    [clubTypes],
  );

  const { setGlobalLoader } = useUIStore();
  const { setSnackBar } = useSnackBarStore();

  // Photo Preview state
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(
    null,
  );
  const [showAllPhotos, setShowAllPhotos] = useState(false);

  // Document Preview state
  const [selectedDocument, setSelectedDocument] =
    useState<ClubOwnerDocument | null>(null);
  const [showAllDocuments, setShowAllDocuments] = useState(false);

  // Schedule Edit state
  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>([]);
  const [isEverydaySchedule, setIsEverydaySchedule] = useState(false);
  const [openScheduleModal, setOpenScheduleModal] = useState(false);
  const [draftSchedule, setDraftSchedule] = useState<ScheduleItem[]>([]);
  const [draftIsEveryday, setDraftIsEveryday] = useState(false);

  const { control, handleSubmit, setValue } = useForm<EditClubForm>({
    defaultValues: {
      clubCategory: "",
      services: [],
      facilities: [],
    },
  });

  const lastOwnerIdRef = useRef<number | null>(null);
  const isFormInitializedRef = useRef(false);

  useEffect(() => {
    if (selectedOwner && selectedOwner.id !== lastOwnerIdRef.current) {
      lastOwnerIdRef.current = selectedOwner.id;
      isFormInitializedRef.current = false;
    }
  }, [selectedOwner]);

  useEffect(() => {
    if (selectedOwner && !isFacilitiesLoading && !isClubTypesLoading) {
      if (!isFormInitializedRef.current) {
        isFormInitializedRef.current = true;
        setValue("ownerName", selectedOwner.ownerName);
        setValue("email", selectedOwner.email);
        setValue("phoneNumber", selectedOwner.phoneNumber);
        setValue("clubCategory", selectedOwner.clubCategory);

        const matchedServices = matchOwnerItems(
          selectedOwner.services || selectedOwner.club_services,
          serviceNames,
          clubTypes,
        );
        setValue("services", matchedServices);

        const matchedFacilities = matchOwnerItems(
          selectedOwner.facilities || selectedOwner.club_facilities,
          facilityNames,
          facilities,
        );
        setValue("facilities", matchedFacilities);

        const parsed = parseSchedulingData(selectedOwner);
        setScheduleItems(parsed.scheduleItems);
        setIsEverydaySchedule(parsed.isEveryday);
      }
    }
  }, [
    selectedOwner,
    isFacilitiesLoading,
    isClubTypesLoading,
    serviceNames,
    clubTypes,
    facilityNames,
    facilities,
    setValue,
  ]);

  const handleOpenScheduleModal = () => {
    setDraftSchedule(JSON.parse(JSON.stringify(scheduleItems)));
    setDraftIsEveryday(isEverydaySchedule);
    setOpenScheduleModal(true);
  };

  const handleApplySchedule = () => {
    setScheduleItems(draftSchedule);
    setIsEverydaySchedule(draftIsEveryday);
    setOpenScheduleModal(false);
    setSnackBar("Schedule updated! Click Save to apply changes.", "success");
  };

  const logo = getMediaUrl(selectedOwner?.logo, ICONS.DummyClubProfile);

  const time = getTimeShort(selectedOwner?.createdAt || "");

  const value = parseInt(time, 10);
  const unit = time.replace(/[0-9]/g, "");

  let bgColor = "";
  let borderColor = "";

  if (unit === "min" || unit === "H" || (unit === "D" && value <= 2)) {
    bgColor = "bg-[#22C55E]";
    borderColor = "border-[#22C55E]";
  } else if (unit === "D" && value <= 6) {
    bgColor = "bg-[#FCD92B]";
    borderColor = "border-[#FCD92B]";
  } else {
    bgColor = "bg-[#FF0000]";
    borderColor = "border-[#FF0000]";
  }

  const handleUpdate = async (data: EditClubForm) => {
    setGlobalLoader(true);
    try {
      const currentScheduling =
        scheduleItems.length > 0
          ? buildWeekdaySchedulingPayload(scheduleItems)
          : selectedOwner?.weekdayScheduling;

      const openDays = scheduleItems.filter((s) => s.isOpen);
      const firstOpen = openDays[0];

      const response = await updateClubOwner(Number(id), {
        data: {
          ownerName: data.ownerName,
          email: selectedOwner?.email || data.email,
          phoneNumber: data.phoneNumber,
          clubCategory: data.clubCategory,
          services: data.services,
          facilities: data.facilities,
          weekdayScheduling: currentScheduling,
          openingTime:
            formatTo24Hour(firstOpen?.openingTime) || selectedOwner?.openingTime,
          closingTime:
            formatTo24Hour(firstOpen?.closingTime) || selectedOwner?.closingTime,
          weekday: isEverydaySchedule
            ? "Everyday"
            : openDays.length > 0
              ? "Monday - Saturday"
              : "Closed",
        },
      });

      if (response) {
        setSnackBar("Club Updated Successfully", "success");
        navigate(-1);
      }
    } catch (error: any) {
      setSnackBar(error.message || "Something went wrong", "error");
    } finally {
      setGlobalLoader(false);
    }
  };

  const isPageLoading = loading || isFacilitiesLoading || isClubTypesLoading;

  const goBack = useNavigate()

  return isPageLoading ? (
    <div className="flex justify-center items-center h-full p-6 bg-white rounded-xl w-full">
      <ActivityIndicator size={80} />
    </div>
  ) : (
    <form
      onSubmit={handleSubmit(handleUpdate)}
      className="flex w-full h-full flex-col gap-y-5"
    >
      {/* Club detail */}
      <CustomBox customClasses="p-4">
      <div className="text-sm font-medium breadcrumbs">
             <ul>
              <li onClick={() => goBack(-1)} className="text-primary cursor-pointer hover:underline">
              Go Back
              </li>
              <li>Review Club Request</li>
            </ul>
          </div>
        <div className="flex flex-row items-end justify-between w-full mt-2">
          <div className="flex flex-row gap-x-3 items-center justify-start">
            <img
              src={logo}
              alt={selectedOwner?.clubName}
              className="w-20 h-20 rounded-xl object-cover"
            />
            <div className="flex flex-col gap-y-3">
              <div className="flex flex-row gap-x-3">
                <span className="text-black text-[32px] leading-8 font-bold capitalize">
                  {selectedOwner?.clubName}
                </span>
                <div
                  className={`relative px-5 py-2 text-xs text-white rounded-[52px] ${selectedOwner?.user?.verification_status === "approved" ? "bg-lightGreen text-green!" : bgColor}`}
                >
                  {selectedOwner?.user?.verification_status === "approved"
                    ? "Approved"
                    : "Pending"}
                  {selectedOwner?.user?.verification_status === "pending" && (
                    <span
                      className={`absolute -top-1.5 -right-1/4 bg-white px-2 py-1 rounded-full text-secondary-text border text-[10px] font-semibold ${borderColor}`}
                    >
                      {time}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-row items-center">
                <img src={ICONS.Location} alt="location" className="w-3 h-4" />
                <span className="text-base text-secondary-text ml-2 capitalize">
                 {selectedOwner?.clubAddress !== null ? `${selectedOwner?.clubAddress+', '+selectedOwner?.city+', '+selectedOwner?.state + ', ' + selectedOwner?.pincode}` : "No Location"}
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-row gap-x-3">
            <button
              type="submit"
              className="bg-background  w-auto h-12 rounded px-7.5 text-center text-secondary-text font-bold text-base cursor-pointer "
            >
              Save
            </button>
            <button
              onClick={() => navigate(-1)}
              type="button"
              className="bg-background  w-auto h-12 rounded px-7.5 text-center text-secondary-text font-bold text-base cursor-pointer "
            >
              Cancel
            </button>
          </div>
        </div>
      </CustomBox>
      {/* Club Information */}
      <CustomBox customClasses="p-4">
        <h2 className="text-lg font-medium">Club Information</h2>
        <div className="grid grid-cols-4 gap-4 mt-3">
          <TextInput
            label="Owner’s name"
            placeholder="Owner name"
            name="ownerName"
            control={control}
            rules={{ required: "Owner name is required" }}
          />

          <TextInput
            label="Id No."
            placeholder="Id No."
            name="clubId"
            value={selectedOwner?.clubId}
            disabled
          />

          <TextInput
            label="Phone Number"
            placeholder="Phone number"
            name="phoneNumber"
            control={control}
          />

          <TextInput
            label="Email Address"
            placeholder="Email"
            name="email"
            value={selectedOwner?.email}
            disabled
          />

          <Controller
            name="clubCategory"
            control={control}
            rules={{ required: "Club category is required" }}
            render={({ field, fieldState }) => (
              <Autocomplete
                options={CLUB_CATEGORIES}
                value={field.value || null}
                onChange={(_, newValue) => {
                  field.onChange(newValue);
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    padding: 0,
                  },
                }}
                renderInput={(params) => (
                  <TextInput
                    placeholder="Category"
                    {...params}
                    label="Club Category"
                    error={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            )}
          />
        </div>
        <WeeklySchedule
          scheduleItems={scheduleItems}
          isEveryday={isEverydaySchedule}
          onEdit={handleOpenScheduleModal}
        />
      </CustomBox>
      {/* Club Type */}
      <CustomBox customClasses="p-4">
        <h2 className="text-lg font-medium">Club Type</h2>
        <Controller
          name="services"
          control={control}
          render={({ field }) => (
            <div className="grid grid-cols-4 gap-y-4 mt-3">
              {serviceNames.length === 0 ? (
                <span className="text-sm text-secondary-text col-span-4">
                  No club types available
                </span>
              ) : (
                serviceNames.map((service) => {
                  const checked = (field.value || []).some(
                    (s: string) =>
                      s.trim().toLowerCase() === service.trim().toLowerCase(),
                  );

                  return (
                    <label
                      key={service}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          if (checked) {
                            field.onChange(
                              (field.value || []).filter(
                                (s: string) =>
                                  s.trim().toLowerCase() !==
                                  service.trim().toLowerCase(),
                              ),
                            );
                          } else {
                            field.onChange([...(field.value || []), service]);
                          }
                        }}
                        className="accent-red-500 w-6 h-6"
                      />
                      <span className="text-sm text-secondary-text">
                        {service}
                      </span>
                    </label>
                  );
                })
              )}
            </div>
          )}
        />
      </CustomBox>

      {/* Amenities */}
      <CustomBox customClasses="p-4">
        <h2 className="text-lg font-medium">Amenities/Facilities</h2>
        <Controller
          name="facilities"
          control={control}
          render={({ field }) => (
            <div className="grid grid-cols-4 gap-y-4 mt-3">
              {facilityNames.length === 0 ? (
                <span className="text-sm text-secondary-text col-span-4">
                  No facilities available
                </span>
              ) : (
                facilityNames.map((facility) => {
                  const checked = (field.value || []).some(
                    (f: string) =>
                      f.trim().toLowerCase() === facility.trim().toLowerCase(),
                  );

                  return (
                    <label
                      key={facility}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          if (checked) {
                            field.onChange(
                              (field.value || []).filter(
                                (f: string) =>
                                  f.trim().toLowerCase() !==
                                  facility.trim().toLowerCase(),
                              ),
                            );
                          } else {
                            field.onChange([...(field.value || []), facility]);
                          }
                        }}
                        className="accent-red-500 w-6 h-6"
                      />
                      <span className="text-sm text-secondary-text">
                        {facility}
                      </span>
                    </label>
                  );
                })
              )}
            </div>
          )}
        />
      </CustomBox>

      {/* Club Photos */}
      <CustomBox customClasses="p-4">
        <div className="w-full flex flex-row justify-between items-center-safe">
          <h2 className="text-lg font-medium">Club Photos</h2>
          {selectedOwner?.club_photos && selectedOwner.club_photos.length > 6 && (
            <CustomButton
              type="button"
              label="View All"
              buttonStyle="secondary"
              customStyles="rounded-full! px-6!"
              onClick={() => setShowAllPhotos(true)}
            />
          )}
        </div>
        {!selectedOwner?.club_photos || selectedOwner.club_photos.length === 0 ? (
          <div className="mt-6 text-center text-xl font-bold">
            No Club Photo Available
          </div>
        ) : (
          <div
            className={`mt-3 flex flex-row w-full flex-wrap gap-4 ${(selectedOwner?.club_photos?.length ?? 0) >= 5 ? "justify-between" : "justify-start"}`}
          >
            {selectedOwner?.club_photos.map((item, idx) => (
              <div
                key={item.documentId || item.id || idx}
                onClick={() => setSelectedPhotoIndex(idx)}
                className="relative group cursor-pointer overflow-hidden rounded-xl shadow-[0_1px_12px_0_rgba(174,174,174,0.71)]"
              >
                <img
                  src={getClubPhotoUrl(item)}
                  alt={item?.imageInfo}
                  className="w-42 h-33 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Eye className="text-white" size={24} />
                </div>
              </div>
            ))}
          </div>
        )}
      </CustomBox>

      {/* Club Documents */}
      <CustomBox customClasses="p-4">
        <div className="w-full flex flex-row justify-between items-center-safe">
          <h2 className="text-lg font-medium">Club Documents</h2>
          {selectedOwner?.club_owner_documents &&
            selectedOwner.club_owner_documents.length > 6 && (
              <CustomButton
                type="button"
                label="View All"
                buttonStyle="secondary"
                customStyles="rounded-full! px-6!"
                onClick={() => setShowAllDocuments(true)}
              />
            )}
        </div>
        {!selectedOwner?.club_owner_documents || selectedOwner.club_owner_documents.length === 0 ? (
          <div className="my-6 text-center text-xl font-bold">
            No Documents Available
          </div>
        ) : (
          <div
            className={`mt-3 flex flex-row w-full flex-wrap gap-4 ${(selectedOwner?.club_owner_documents?.length ?? 0) >= 3 ? "justify-between" : "justify-start"}`}
          >
            {selectedOwner?.club_owner_documents.map((item, idx) => {
              const docInfo = getDocumentDetails(item);
              const displayName =
                docInfo.name +
                (docInfo.ext && !docInfo.name.toLowerCase().endsWith(docInfo.ext.toLowerCase())
                  ? docInfo.ext
                  : "");
              const uploadDate =
                item.publishedAt || item.createdAt || selectedOwner?.createdAt || "";
              return (
                <FileCard
                  key={item.documentId || item.id || idx}
                  fileName={displayName}
                  uploadDate={uploadDate}
                  fileSize={docInfo.size}
                  onClick={() => setSelectedDocument(item)}
                  onMenuClick={() => setSelectedDocument(item)}
                />
              );
            })}
          </div>
        )}
      </CustomBox>

      {/* Single Photo Lightbox Modal */}
      <Dialog
        open={selectedPhotoIndex !== null}
        onClose={() => setSelectedPhotoIndex(null)}
        maxWidth="lg"
        sx={{
          "& .MuiPaper-root": {
            borderRadius: 3,
            backgroundColor: "#111827",
            color: "#ffffff",
            overflow: "hidden",
            maxWidth: "90vw",
            maxHeight: "90vh",
          },
        }}
      >
        {selectedPhotoIndex !== null && selectedOwner?.club_photos && (() => {
          const clubPhotos = selectedOwner.club_photos;
          const totalPhotos = clubPhotos.length;
          const currentPhoto = clubPhotos[selectedPhotoIndex];

          return (
            <div className="flex flex-col w-full max-w-4xl p-4">
              <div className="flex flex-row justify-between items-center pb-3 border-b border-gray-700 mb-4">
                <div className="flex flex-col">
                  <span className="font-semibold text-lg text-white">
                    {currentPhoto?.imageInfo ||
                      `Photo ${selectedPhotoIndex + 1}`}
                  </span>
                  <span className="text-xs text-gray-400">
                    {selectedPhotoIndex + 1} of {totalPhotos}
                  </span>
                </div>
                <div className="flex items-center gap-x-2">
                  <a
                    href={getClubPhotoUrl(currentPhoto)}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 hover:bg-gray-800 rounded-full transition-colors text-gray-300 hover:text-white"
                    title="Open Original"
                  >
                    <ExternalLink size={20} />
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelectedPhotoIndex(null)}
                    className="p-2 hover:bg-gray-800 rounded-full transition-colors text-gray-300 hover:text-white cursor-pointer"
                  >
                    <X size={22} />
                  </button>
                </div>
              </div>

              <div className="relative flex items-center justify-center min-h-75 max-h-[70vh]">
                {totalPhotos > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedPhotoIndex((prev) =>
                        prev !== null
                          ? (prev - 1 + totalPhotos) % totalPhotos
                          : 0,
                      )
                    }
                    className="absolute left-2 z-10 p-2 bg-black/60 hover:bg-black/90 text-white rounded-full transition-all cursor-pointer"
                  >
                    <ChevronLeft size={28} />
                  </button>
                )}

                <img
                  src={getClubPhotoUrl(currentPhoto)}
                  alt={currentPhoto?.imageInfo}
                  className="max-h-[65vh] max-w-full object-contain rounded-lg shadow-2xl"
                />

                {totalPhotos > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedPhotoIndex((prev) =>
                        prev !== null
                          ? (prev + 1) % totalPhotos
                          : 0,
                      )
                    }
                    className="absolute right-2 z-10 p-2 bg-black/60 hover:bg-black/90 text-white rounded-full transition-all cursor-pointer"
                  >
                    <ChevronRight size={28} />
                  </button>
                )}
              </div>
            </div>
          );
        })()}
      </Dialog>

      {/* All Photos Gallery Modal */}
      <Dialog
        open={showAllPhotos}
        onClose={() => setShowAllPhotos(false)}
        maxWidth="md"
        fullWidth
        sx={{
          "& .MuiPaper-root": {
            borderRadius: 4,
            padding: 3,
          },
        }}
      >
        <div className="flex justify-between items-center border-b pb-3 mb-4 border-gray-200">
          <h2 className="text-xl font-bold text-black">
            Club Photos ({selectedOwner?.club_photos?.length || 0})
          </h2>
          <button
            type="button"
            onClick={() => setShowAllPhotos(false)}
            className="p-1.5 hover:bg-gray-100 rounded-full transition cursor-pointer"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-[70vh] overflow-y-auto p-1">
          {selectedOwner?.club_photos?.map((item, idx) => (
            <div
              key={item.documentId || item.id || idx}
              onClick={() => {
                setShowAllPhotos(false);
                setSelectedPhotoIndex(idx);
              }}
              className="relative group cursor-pointer overflow-hidden rounded-xl border border-gray-200 shadow-sm"
            >
              <img
                src={getClubPhotoUrl(item)}
                alt={item?.imageInfo}
                className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Eye className="text-white" size={24} />
              </div>
            </div>
          ))}
        </div>
      </Dialog>

      {/* Single Document Preview Modal */}
      <Dialog
        open={selectedDocument !== null}
        onClose={() => setSelectedDocument(null)}
        maxWidth="md"
        fullWidth
        sx={{
          "& .MuiPaper-root": {
            borderRadius: 4,
            padding: 3,
          },
        }}
      >
        {selectedDocument && (() => {
          const docInfo = getDocumentDetails(selectedDocument);
          const displayName =
            docInfo.name +
            (docInfo.ext && !docInfo.name.toLowerCase().endsWith(docInfo.ext.toLowerCase())
              ? docInfo.ext
              : "");
          const uploadDate =
            selectedDocument.publishedAt ||
            selectedDocument.createdAt ||
            selectedOwner?.createdAt ||
            "";

          return (
            <div className="flex flex-col w-full">
              <div className="flex justify-between items-center border-b pb-3 mb-4 border-gray-200">
                <div className="flex flex-col">
                  <h2 className="text-lg font-bold text-black truncate max-w-md">
                    {displayName}
                  </h2>
                  <span className="text-xs text-secondary-text">
                    Uploaded:{" "}
                    {uploadDate
                      ? formatLocalDate(uploadDate, "MMMM DD, YYYY") || "Recently"
                      : "Recently"}{" "}
                    {docInfo.size > 0 && `| ${formatFileSize(docInfo.size)}`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDocument(null)}
                  className="p-1.5 hover:bg-gray-100 rounded-full transition cursor-pointer"
                >
                  <X size={20} className="text-gray-500" />
                </button>
              </div>

              <div className="w-full min-h-75 max-h-[60vh] overflow-auto flex items-center justify-center bg-gray-50 rounded-xl p-4 border border-gray-200">
                {docInfo.isImage ? (
                  <img
                    src={docInfo.url}
                    alt={docInfo.name}
                    className="max-h-[55vh] max-w-full object-contain rounded-md"
                  />
                ) : docInfo.isPdf ? (
                  <iframe
                    src={docInfo.url}
                    title={docInfo.name}
                    className="w-full h-[55vh] rounded-md border-0"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-y-3 py-10">
                    <div className="w-16 h-16 rounded-full bg-lightRed flex items-center justify-center p-3">
                      <img src={ICONS.Doc} alt="doc" className="w-full h-full" />
                    </div>
                    <span className="text-sm font-medium text-black">
                      {displayName}
                    </span>
                    <span className="text-xs text-secondary-text">
                      Preview not directly supported in-browser for this format.
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-row justify-end gap-x-3 mt-5">
                <CustomButton
                  type="button"
                  label="Close"
                  buttonStyle="secondary"
                  onClick={() => setSelectedDocument(null)}
                />
                <a
                  href={docInfo.url}
                  target="_blank"
                  rel="noreferrer"
                  className="no-underline"
                >
                  <CustomButton
                    type="button"
                    label="Open / Download"
                    buttonStyle="primary"
                  />
                </a>
              </div>
            </div>
          );
        })()}
      </Dialog>

      {/* All Documents Gallery Modal */}
      <Dialog
        open={showAllDocuments}
        onClose={() => setShowAllDocuments(false)}
        maxWidth="md"
        fullWidth
        sx={{
          "& .MuiPaper-root": {
            borderRadius: 4,
            padding: 3,
          },
        }}
      >
        <div className="flex justify-between items-center border-b pb-3 mb-4 border-gray-200">
          <h2 className="text-xl font-bold text-black">
            Club Documents ({selectedOwner?.club_owner_documents?.length || 0})
          </h2>
          <button
            type="button"
            onClick={() => setShowAllDocuments(false)}
            className="p-1.5 hover:bg-gray-100 rounded-full transition cursor-pointer"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>
        <div className="flex flex-col gap-3 max-h-[65vh] overflow-y-auto p-1">
          {selectedOwner?.club_owner_documents?.map((item, idx) => {
            const docInfo = getDocumentDetails(item);
            const displayName =
              docInfo.name +
              (docInfo.ext && !docInfo.name.toLowerCase().endsWith(docInfo.ext.toLowerCase())
                ? docInfo.ext
                : "");
            const uploadDate =
              item.publishedAt || item.createdAt || selectedOwner?.createdAt || "";

            return (
              <div
                key={item.documentId || item.id || idx}
                onClick={() => {
                  setShowAllDocuments(false);
                  setSelectedDocument(item);
                }}
                className="flex flex-row items-center justify-between p-3 rounded-xl border border-divider hover:border-primary hover:shadow-sm transition-all cursor-pointer bg-white"
              >
                <div className="flex items-center gap-x-3">
                  <div className="w-10 h-10 rounded-lg bg-lightRed flex items-center justify-center p-2">
                    <img src={ICONS.Doc} alt="doc" className="w-full h-full" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-black">
                      {displayName}
                    </span>
                    <span className="text-xs text-secondary-text">
                      Uploaded:{" "}
                      {uploadDate
                        ? formatLocalDate(uploadDate, "MMMM DD, YYYY") || "Recently"
                        : "Recently"}{" "}
                      {docInfo.size > 0 && `| ${formatFileSize(docInfo.size)}`}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-x-2">
                  <button
                    type="button"
                    className="px-3 py-1.5 rounded-md bg-background text-xs font-semibold text-primary hover:bg-primary/10 transition cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowAllDocuments(false);
                      setSelectedDocument(item);
                    }}
                  >
                    Preview
                  </button>
                  <a
                    href={docInfo.url}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500 transition"
                    title="Open in new tab"
                  >
                    <ExternalLink size={18} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </Dialog>

      {/* Edit Weekly Schedule Modal */}
      <Dialog
        open={openScheduleModal}
        onClose={() => setOpenScheduleModal(false)}
        maxWidth="md"
        fullWidth
        sx={{
          "& .MuiPaper-root": {
            padding: "24px",
            borderRadius: "20px",
            maxWidth: "740px",
            boxShadow: "0 10px 40px rgba(0,0,0,0.12)",
          },
        }}
      >
        <div className="flex flex-col w-full gap-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-divider">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Clock size={20} />
              </div>
              <div>
                <h3 className="font-bold text-lg text-black">
                  Edit Club Timings & Schedule
                </h3>
                <p className="text-xs text-secondary-text">
                  Update daily operating hours, multi-shift slots, or everyday timings
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpenScheduleModal(false)}
              className="text-gray-400 hover:text-gray-600 cursor-pointer p-1 rounded-md hover:bg-gray-100 transition"
            >
              <X size={20} />
            </button>
          </div>

          {/* Quick controls bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-background rounded-xl">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={draftIsEveryday}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setDraftIsEveryday(checked);
                  if (checked) {
                    const firstOpen =
                      draftSchedule.find((d) => d.isOpen) || draftSchedule[0];
                    const openTime = firstOpen?.openingTime || "06:00 AM";
                    const closeTime = firstOpen?.closingTime || "10:00 PM";
                    const baseSlots = firstOpen?.slots || [];
                    const timeStr =
                      baseSlots.length > 0
                        ? formatSlotsSummary(baseSlots)
                        : formatTimeRange(openTime, closeTime);
                    setDraftSchedule((prev) =>
                      prev.map((d) => ({
                        ...d,
                        isOpen: true,
                        openingTime: openTime,
                        closingTime: closeTime,
                        slots: baseSlots.map((s) => ({ ...s })),
                        timeStr,
                      })),
                    );
                  }
                }}
                className="w-4 h-4 text-primary rounded accent-primary cursor-pointer"
              />
              <span className="text-xs font-semibold text-black">
                Open Everyday (Same timings for all days)
              </span>
            </label>

            <button
              type="button"
              onClick={() => {
                const mon = draftSchedule.find((d) => d.day === "monday");
                if (!mon) return;
                const openTime = mon.openingTime || "06:00 AM";
                const closeTime = mon.closingTime || "10:00 PM";
                const monSlots = mon.slots || [];
                const timeStr = mon.isOpen
                  ? monSlots.length > 0
                    ? formatSlotsSummary(monSlots)
                    : formatTimeRange(openTime, closeTime)
                  : "Closed";
                setDraftSchedule((prev) =>
                  prev.map((d) =>
                    d.day === "monday"
                      ? d
                      : {
                        ...d,
                        isOpen: mon.isOpen,
                        openingTime: mon.isOpen ? openTime : "",
                        closingTime: mon.isOpen ? closeTime : "",
                        slots: mon.isOpen
                          ? monSlots.map((s) => ({ ...s }))
                          : [],
                        timeStr,
                      },
                  ),
                );
              }}
              className="text-xs text-primary font-medium hover:underline flex items-center gap-1 cursor-pointer bg-white border border-divider px-2.5 py-1 rounded-md shadow-xs hover:bg-gray-50 transition"
            >
              <Copy size={12} />
              <span>Copy Monday to all</span>
            </button>
          </div>

          {/* Days list */}
          <div className="flex flex-col gap-y-2.5 max-h-[52vh] overflow-y-auto pr-1">
            {draftSchedule.map((item, idx) => {
              const hasSlots =
                item.isOpen && Array.isArray(item.slots) && item.slots.length > 0;

              return (
                <div
                  key={item.day}
                  className={`flex flex-col p-3 rounded-xl border transition-all gap-2.5 ${item.isOpen
                      ? "bg-white border-divider shadow-xs"
                      : "bg-gray-50/70 border-dashed border-gray-300 opacity-75"
                    }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setDraftSchedule((prev) =>
                            prev.map((d, i) => {
                              if (i !== idx) return d;
                              const newIsOpen = !d.isOpen;
                              const openTime = d.openingTime || "06:00 AM";
                              const closeTime = d.closingTime || "10:00 PM";
                              return {
                                ...d,
                                isOpen: newIsOpen,
                                openingTime: newIsOpen ? openTime : "",
                                closingTime: newIsOpen ? closeTime : "",
                                slots: newIsOpen ? d.slots || [] : [],
                                timeStr: newIsOpen
                                  ? d.slots && d.slots.length > 0
                                    ? formatSlotsSummary(d.slots)
                                    : formatTimeRange(openTime, closeTime)
                                  : "Closed",
                              };
                            }),
                          );
                        }}
                        className={`text-[11px] font-bold px-2 py-0.5 rounded cursor-pointer transition ${item.isOpen
                            ? "bg-lightGreen text-green hover:opacity-80"
                            : "bg-lightRed text-red hover:opacity-80"
                          }`}
                      >
                        {item.isOpen ? "OPEN" : "CLOSED"}
                      </button>
                      <span className="text-sm font-semibold text-black capitalize">
                        {item.label}
                      </span>
                    </div>

                    {item.isOpen ? (
                      <button
                        type="button"
                        onClick={() => {
                          setDraftSchedule((prev) =>
                            prev.map((d, i) => {
                              if (i !== idx) return d;
                              const existingSlots = d.slots || [];
                              let nextSlots: ScheduleSlotItem[];
                              if (existingSlots.length === 0) {
                                const firstOpen = d.openingTime || "06:00 AM";
                                const lastClose = d.closingTime || "10:00 PM";
                                nextSlots = [
                                  {
                                    shift: "morning",
                                    openingTime: firstOpen,
                                    closingTime: "11:00 AM",
                                    timeStr: formatTimeRange(firstOpen, "11:00 AM"),
                                  },
                                  {
                                    shift: "evening",
                                    openingTime: "04:00 PM",
                                    closingTime: lastClose,
                                    timeStr: formatTimeRange("04:00 PM", lastClose),
                                  },
                                ];
                              } else {
                                nextSlots = [
                                  ...existingSlots,
                                  {
                                    shift: "",
                                    openingTime: "12:00 PM",
                                    closingTime: "03:00 PM",
                                    timeStr: formatTimeRange("12:00 PM", "03:00 PM"),
                                  },
                                ];
                              }
                              return {
                                ...d,
                                slots: nextSlots,
                                openingTime: nextSlots[0].openingTime,
                                closingTime:
                                  nextSlots[nextSlots.length - 1].closingTime,
                                timeStr: formatSlotsSummary(nextSlots),
                              };
                            }),
                          );
                        }}
                        className="text-[11px] text-primary font-semibold flex items-center gap-1 bg-primary/10 hover:bg-primary/20 px-2.5 py-1 rounded-md transition cursor-pointer"
                      >
                        <Plus size={12} />
                        <span>{hasSlots ? "Add Shift" : "Split Shifts"}</span>
                      </button>
                    ) : (
                      <span className="text-xs text-secondary-text italic px-2">
                        Closed all day
                      </span>
                    )}
                  </div>

                  {item.isOpen && !hasSlots && (
                    <div className="flex flex-wrap items-center gap-2 pl-1">
                      <TimePickerInput
                        label="Opens"
                        value={item.openingTime || "06:00 AM"}
                        fallbackHour="06"
                        fallbackPeriod="AM"
                        onChange={(formatted) => {
                          setDraftSchedule((prev) =>
                            prev.map((d, i) => {
                              if (i !== idx) return d;
                              const close = d.closingTime || "10:00 PM";
                              return {
                                ...d,
                                openingTime: formatted,
                                timeStr: formatTimeRange(formatted, close),
                              };
                            }),
                          );
                        }}
                      />
                      <span className="text-xs text-secondary-text font-bold">
                        -
                      </span>
                      <TimePickerInput
                        label="Closes"
                        value={item.closingTime || "10:00 PM"}
                        fallbackHour="10"
                        fallbackPeriod="PM"
                        onChange={(formatted) => {
                          setDraftSchedule((prev) =>
                            prev.map((d, i) => {
                              if (i !== idx) return d;
                              const open = d.openingTime || "06:00 AM";
                              return {
                                ...d,
                                closingTime: formatted,
                                timeStr: formatTimeRange(open, formatted),
                              };
                            }),
                          );
                        }}
                      />
                    </div>
                  )}

                  {item.isOpen && hasSlots && (
                    <div className="flex flex-col gap-2 pl-1">
                      {item.slots!.map((slot, slotIdx) => (
                        <div
                          key={slotIdx}
                          className="flex flex-wrap items-center justify-between gap-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg p-2"
                        >
                          <input
                            type="text"
                            value={slot.shift || ""}
                            placeholder={`Shift ${slotIdx + 1} (e.g. morning)`}
                            onChange={(e) => {
                              const newShift = e.target.value;
                              setDraftSchedule((prev) =>
                                prev.map((d, i) => {
                                  if (i !== idx || !d.slots) return d;
                                  const nextSlots = d.slots.map((s, si) =>
                                    si === slotIdx ? { ...s, shift: newShift } : s,
                                  );
                                  return {
                                    ...d,
                                    slots: nextSlots,
                                    timeStr: formatSlotsSummary(nextSlots),
                                  };
                                }),
                              );
                            }}
                            className="w-36 px-2.5 py-1 text-xs font-medium text-black bg-white border border-divider rounded-lg focus:outline-none focus:border-primary capitalize"
                          />

                          <div className="flex flex-wrap items-center gap-2">
                            <TimePickerInput
                              label="Opens"
                              value={slot.openingTime || "06:00 AM"}
                              fallbackHour="06"
                              fallbackPeriod="AM"
                              onChange={(formatted) => {
                                setDraftSchedule((prev) =>
                                  prev.map((d, i) => {
                                    if (i !== idx || !d.slots) return d;
                                    const nextSlots = d.slots.map((s, si) =>
                                      si === slotIdx
                                        ? {
                                            ...s,
                                            openingTime: formatted,
                                            timeStr: formatTimeRange(
                                              formatted,
                                              s.closingTime,
                                            ),
                                          }
                                        : s,
                                    );
                                    return {
                                      ...d,
                                      slots: nextSlots,
                                      openingTime: nextSlots[0].openingTime,
                                      closingTime:
                                        nextSlots[nextSlots.length - 1]
                                          .closingTime,
                                      timeStr: formatSlotsSummary(nextSlots),
                                    };
                                  }),
                                );
                              }}
                            />
                            <span className="text-xs text-secondary-text font-bold">
                              -
                            </span>
                            <TimePickerInput
                              label="Closes"
                              value={slot.closingTime || "10:00 PM"}
                              fallbackHour="10"
                              fallbackPeriod="PM"
                              onChange={(formatted) => {
                                setDraftSchedule((prev) =>
                                  prev.map((d, i) => {
                                    if (i !== idx || !d.slots) return d;
                                    const nextSlots = d.slots.map((s, si) =>
                                      si === slotIdx
                                        ? {
                                            ...s,
                                            closingTime: formatted,
                                            timeStr: formatTimeRange(
                                              s.openingTime,
                                              formatted,
                                            ),
                                          }
                                        : s,
                                    );
                                    return {
                                      ...d,
                                      slots: nextSlots,
                                      openingTime: nextSlots[0].openingTime,
                                      closingTime:
                                        nextSlots[nextSlots.length - 1]
                                          .closingTime,
                                      timeStr: formatSlotsSummary(nextSlots),
                                    };
                                  }),
                                );
                              }}
                            />

                            <button
                              type="button"
                              title="Remove shift"
                              onClick={() => {
                                setDraftSchedule((prev) =>
                                  prev.map((d, i) => {
                                    if (i !== idx || !d.slots) return d;
                                    const remaining = d.slots.filter(
                                      (_, si) => si !== slotIdx,
                                    );
                                    if (remaining.length <= 1) {
                                      const single = remaining[0];
                                      const open =
                                        single?.openingTime || "06:00 AM";
                                      const close =
                                        single?.closingTime || "10:00 PM";
                                      return {
                                        ...d,
                                        slots: [],
                                        openingTime: open,
                                        closingTime: close,
                                        timeStr: formatTimeRange(open, close),
                                      };
                                    }
                                    return {
                                      ...d,
                                      slots: remaining,
                                      openingTime: remaining[0].openingTime,
                                      closingTime:
                                        remaining[remaining.length - 1]
                                          .closingTime,
                                      timeStr: formatSlotsSummary(remaining),
                                    };
                                  }),
                                );
                              }}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-primary hover:bg-red-50 transition cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Action buttons */}
          <div className="flex justify-end items-center gap-x-3 pt-3 border-t border-divider">
            <CustomButton
              type="button"
              label="Cancel"
              buttonStyle="secondary"
              onClick={() => setOpenScheduleModal(false)}
            />
            <CustomButton
              type="button"
              label="Apply Schedule"
              buttonStyle="primary"
              onClick={handleApplySchedule}
            />
          </div>
        </div>
      </Dialog>
    </form>
  );
};

export default EditClubRequest;
