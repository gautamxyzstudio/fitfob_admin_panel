/* eslint-disable @typescript-eslint/no-explicit-any */
import dayjs, {
  toLocalDate,
  formatLocalDate,
  formatLocalDateTime,
  formatLocalTime,
  formatLocalFromNow,
  getLocalTimezone,
} from "./dayjs";

export {
  toLocalDate,
  formatLocalDate,
  formatLocalDateTime,
  formatLocalTime,
  formatLocalFromNow,
  getLocalTimezone,
};

export const getTimeShort = (givenDate: string): string => {
  if (!givenDate) return "";
  const now = toLocalDate();
  const target = toLocalDate(givenDate);

  const minutes = Math.max(0, now.diff(target, "minute"));
  const hours = Math.max(0, now.diff(target, "hour"));
  const days = Math.max(0, now.diff(target, "day"));

  if (minutes < 60) {
    return `${minutes}min`;
  }

  if (hours < 24) {
    return `${hours}H`;
  }

  return `${days}D`;
};

export const formatTo12Hour = (time?: string | null): string => {
  if (!time) return "";
  const trimmed = time.trim();
  const formats = [
    "HH:mm:ss",
    "HH:mm",
    "H:mm:ss",
    "H:mm",
    "hh:mm A",
    "h:mm A",
    "hh:mmA",
    "h:mmA",
  ];
  const parsed = dayjs(trimmed, formats);
  if (!parsed.isValid()) return trimmed;
  return parsed.format("hh:mm A");
};

export const formatTo24Hour = (time?: string | null): string => {
  if (!time) return "";
  const trimmed = time.trim();
  const formats = [
    "HH:mm:ss",
    "HH:mm",
    "H:mm:ss",
    "H:mm",
    "hh:mm A",
    "h:mm A",
    "hh:mmA",
    "h:mmA",
  ];
  const parsed = dayjs(trimmed, formats);
  if (!parsed.isValid()) return trimmed;
  return parsed.format("HH:mm");
};

const getProp = (obj: any, ...keys: string[]): string => {
  if (!obj || typeof obj !== "object") return "";
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && obj[k] !== "") return String(obj[k]);
    const lowerKey = k.toLowerCase();
    for (const actualKey of Object.keys(obj)) {
      if (
        actualKey.toLowerCase() === lowerKey &&
        obj[actualKey] !== undefined &&
        obj[actualKey] !== null &&
        obj[actualKey] !== ""
      ) {
        return String(obj[actualKey]);
      }
    }
  }
  return "";
};

const getOpenTime = (item: any): string => {
  if (!item) return "";
  if (typeof item === "string") return item.toLowerCase().includes("close") ? "" : item;
  return getProp(
    item,
    "openingTime",
    "opening_time",
    "openTime",
    "open_time",
    "startTime",
    "start_time",
    "open",
    "from",
    "opens",
    "start",
  );
};

const getCloseTime = (item: any): string => {
  if (!item) return "";
  if (typeof item === "string") return item.toLowerCase().includes("close") ? "" : item;
  return getProp(
    item,
    "closingTime",
    "closing_time",
    "closeTime",
    "close_time",
    "endTime",
    "end_time",
    "close",
    "to",
    "closes",
    "end",
  );
};

export const formatRawTime = (time?: string | null): string => {
  if (!time) return "";
  if (/^\d{2}:\d{2}:\d{2}$/.test(time)) return time.slice(0, 5);
  return time;
};

export const formatTimeRange = (
  openingTime?: string | null,
  closingTime?: string | null,
): string => {
  if (!openingTime && !closingTime) return "";
  const open = formatTo12Hour(openingTime);
  const close = formatTo12Hour(closingTime);
  if (open && close) return `${open} - ${close}`;
  return open || close;
};

export interface ScheduleSlotItem {
  shift?: string;
  openingTime: string;
  closingTime: string;
  timeStr: string;
}

export interface ScheduleItem {
  day: string;
  label: string;
  isWeekend: boolean;
  isOpen: boolean;
  openingTime?: string;
  closingTime?: string;
  slots?: ScheduleSlotItem[];
  timeStr: string;
}

export interface ParsedScheduling {
  timingsSummary: string;
  weekdaySummary: string;
  weekendSummary: string;
  scheduleItems: ScheduleItem[];
  isEveryday: boolean;
}

const parseObj = (val: any): any => {
  if (!val) return null;
  let curr = val;
  if (typeof curr === "string") {
    curr = curr.trim();
    try {
      curr = JSON.parse(curr);
    } catch {
      try {
        const formatted = curr
          .replace(/'/g, '"')
          .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":');
        curr = JSON.parse(formatted);
      } catch {
        return null;
      }
    }
    // Unwrap if stringified multiple times
    if (typeof curr === "string") {
      try {
        curr = JSON.parse(curr);
      } catch {
        // keep as is
      }
    }
  }

  if (Array.isArray(curr)) {
    const map: Record<string, any> = {};
    for (const item of curr) {
      if (item && typeof item === "object") {
        const dayKey = item.day || item.name || item.key;
        if (dayKey) map[dayKey] = item;
      }
    }
    return map;
  }

  if (typeof curr === "object" && curr !== null) return curr;
  return null;
};

const findFieldDeep = (obj: any, ...candidates: string[]): any => {
  if (!obj || typeof obj !== "object") return null;

  // Search inside arrays
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const found = findFieldDeep(item, ...candidates);
      if (found !== undefined && found !== null) return found;
    }
    return null;
  }

  // 1. Direct candidate keys
  for (const c of candidates) {
    const direct = obj[c];
    if (direct !== undefined && direct !== null) return direct;
  }

  // 2. Case-insensitive / normalized search
  const candSet = new Set(
    candidates.map((c) => c.toLowerCase().replace(/[\s_-]/g, "")),
  );
  for (const k of Object.keys(obj)) {
    const cleanK = k.toLowerCase().replace(/[\s_-]/g, "");
    if (candSet.has(cleanK) && obj[k] !== undefined && obj[k] !== null) {
      return obj[k];
    }
  }

  // 3. Search common nested roots
  const nestedRoots = [
    obj.attributes,
    obj.club,
    obj.clubOwner,
    obj.club_owner,
    obj.pendingClubOwner,
    obj.pending_club_owner,
    obj.clubDetails,
    obj.club_details,
    obj.data,
    obj.details,
    obj.user,
  ];

  for (const root of nestedRoots) {
    if (root && typeof root === "object") {
      const found = findFieldDeep(root, ...candidates);
      if (found !== undefined && found !== null) return found;
    }
  }

  return null;
};

const isEverydayKey = (k: string): boolean => {
  const clean = k.toLowerCase().replace(/[\s_-]/g, "");
  return (
    clean === "everyday" ||
    clean === "every" ||
    clean.startsWith("every") ||
    clean === "daily" ||
    clean === "all" ||
    clean === "alldays" ||
    clean === "allweek" ||
    clean === "fullweek" ||
    clean === "7days" ||
    clean === "sevendays" ||
    clean === "monsun" ||
    clean === "mondaysunday" ||
    clean === "mondaytosunday"
  );
};

export const parseSchedulingData = (owner: any): ParsedScheduling => {
  const standardDays = [
    { key: "monday", label: "Monday" },
    { key: "tuesday", label: "Tuesday" },
    { key: "wednesday", label: "Wednesday" },
    { key: "thursday", label: "Thursday" },
    { key: "friday", label: "Friday" },
    { key: "saturday", label: "Saturday" },
    { key: "sunday", label: "Sunday" },
  ];

  if (!owner) {
    return {
      timingsSummary: "No Timings",
      weekdaySummary: "-",
      weekendSummary: "-",
      scheduleItems: standardDays.map((d) => ({
        day: d.key,
        label: d.label,
        isWeekend: d.key === "saturday" || d.key === "sunday",
        isOpen: false,
        timeStr: "Closed",
      })),
      isEveryday: false,
    };
  }

  // Check direct 'everyday' property anywhere on owner
  const directEveryday = parseObj(
    findFieldDeep(
      owner,
      "everyday",
      "everyDay",
      "every_day",
      "allDays",
      "all_days",
      "alldays",
      "daily",
    ),
  );

  const weekdaySched = parseObj(
    findFieldDeep(
      owner,
      "weekdayScheduling",
      "weekday_scheduling",
      "weekdaySchedule",
      "weekdayscheduling",
      "weeklyScheduling",
      "weekly_scheduling",
      "weeklySchedule",
      "weekly_schedule",
    ),
  );

  const weekendSched = parseObj(
    findFieldDeep(
      owner,
      "weekendScheduling",
      "weekend_scheduling",
      "weekendSchedule",
      "weekendscheduling",
    ),
  );

  const generalSched = parseObj(
    findFieldDeep(
      owner,
      "scheduling",
      "schedule",
      "timings",
      "timing",
      "workingHours",
      "working_hours",
      "operatingHours",
    ),
  );

  const combined: Record<string, any> = {
    ...(generalSched || {}),
    ...(weekdaySched || {}),
    ...(weekendSched || {}),
    ...(directEveryday ? { everyday: directEveryday } : {}),
  };

  // If weekdaySched itself contains opening/closing timing directly
  if (
    weekdaySched &&
    (getOpenTime(weekdaySched) || getCloseTime(weekdaySched))
  ) {
    combined.everyday = combined.everyday || weekdaySched;
  }

  const lowerMap: Record<string, any> = {};
  for (const k of Object.keys(combined)) {
    if (combined[k] !== undefined && combined[k] !== null) {
      const cleanKey = k.toLowerCase().replace(/[\s_-]/g, "");
      lowerMap[cleanKey] = combined[k];
      lowerMap[k.toLowerCase()] = combined[k];
    }
  }

  const keys = Object.keys(lowerMap);

  // Check if all explicit days in lowerMap are marked closed
  const standardPresent = standardDays.filter(
    (d) => lowerMap[d.key] !== undefined,
  );
  const allExplicitClosed =
    standardPresent.length > 0 &&
    standardPresent.every((d) => {
      const item = lowerMap[d.key];
      if (typeof item === "string" && item.toLowerCase().includes("close"))
        return true;
      if (item && (item.isClosed === true || item.isOpen === false)) return true;
      return false;
    });

  // Root fallback timings
  const rootOpen = getOpenTime(owner);
  const rootClose = getCloseTime(owner);
  const rootWeekday = String(
    findFieldDeep(owner, "weekday") || "",
  ).toLowerCase();

  const everydayKey = Object.keys(lowerMap).find((k) => isEverydayKey(k));

  const parseDayEntry = (item: any) => {
    const isClosedVal =
      !item ||
      (typeof item === "string" && item.toLowerCase().includes("close")) ||
      item.isClosed === true ||
      item.isOpen === false;

    if (isClosedVal) {
      return {
        isOpen: false,
        openingTime: "",
        closingTime: "",
        slots: [] as ScheduleSlotItem[],
        timeStr: "Closed",
      };
    }

    if (Array.isArray(item.slots) && item.slots.length > 0) {
      const parsedSlots: ScheduleSlotItem[] = item.slots
        .map((slot: any) => {
          if (!slot || typeof slot !== "object") return null;
          const sOpen = getOpenTime(slot);
          const sClose = getCloseTime(slot);
          if (!sOpen && !sClose) return null;
          const range = formatTimeRange(sOpen, sClose);
          const shift =
            typeof slot.shift === "string" && slot.shift.trim()
              ? slot.shift.trim()
              : undefined;
          return {
            ...(shift ? { shift } : {}),
            openingTime: sOpen,
            closingTime: sClose,
            timeStr: range,
          };
        })
        .filter(Boolean) as ScheduleSlotItem[];

      if (parsedSlots.length > 0) {
        const overallOpen = getOpenTime(item) || parsedSlots[0].openingTime;
        const overallClose =
          getCloseTime(item) || parsedSlots[parsedSlots.length - 1].closingTime;
        const timeStr = parsedSlots
          .map((s) =>
            s.shift
              ? `${s.shift.charAt(0).toUpperCase() + s.shift.slice(1)}: ${s.timeStr}`
              : s.timeStr,
          )
          .join(", ");

        return {
          isOpen: true,
          openingTime: overallOpen,
          closingTime: overallClose,
          slots: parsedSlots,
          timeStr,
        };
      }
    }

    const openTime = getOpenTime(item);
    const closeTime = getCloseTime(item);
    if (openTime || closeTime) {
      return {
        isOpen: true,
        openingTime: openTime,
        closingTime: closeTime,
        slots: [] as ScheduleSlotItem[],
        timeStr: formatTimeRange(openTime, closeTime),
      };
    }

    return {
      isOpen: false,
      openingTime: "",
      closingTime: "",
      slots: [] as ScheduleSlotItem[],
      timeStr: "Closed",
    };
  };

  const hasExplicitOpenDay = standardPresent.some((d) => {
    const entry = parseDayEntry(lowerMap[d.key]);
    return entry.isOpen;
  });

  const isEverydaySchedule =
    !hasExplicitOpenDay &&
    (Boolean(everydayKey) ||
      Boolean(directEveryday) ||
      Boolean(weekdaySched?.everyday) ||
      Boolean(lowerMap["everyday"]) ||
      (keys.length === 1 && !standardDays.some((d) => d.key === keys[0])) ||
      rootWeekday.includes("every") ||
      rootWeekday.includes("all") ||
      rootWeekday.includes("daily") ||
      // If all standard days were set to "closed" BUT root has openingTime & closingTime,
      // it means owner chose Everyday timing and backend set day keys to closed or default!
      (allExplicitClosed && Boolean(rootOpen || rootClose)));

  if (isEverydaySchedule) {
    const everydayItem =
      (everydayKey ? lowerMap[everydayKey] : null) ||
      directEveryday ||
      weekdaySched?.everyday ||
      (keys.length === 1 ? lowerMap[keys[0]] : null) ||
      {};

    const parsedEveryday = parseDayEntry(everydayItem);
    const openTime = parsedEveryday.openingTime || rootOpen;
    const closeTime = parsedEveryday.closingTime || rootClose;
    const slots = parsedEveryday.slots;

    const timeStr =
      slots.length > 0
        ? parsedEveryday.timeStr
        : formatTimeRange(openTime, closeTime) || "Open";

    const scheduleItems: ScheduleItem[] = standardDays.map((d) => ({
      day: d.key,
      label: d.label,
      isWeekend: d.key === "saturday" || d.key === "sunday",
      isOpen: true,
      openingTime: openTime,
      closingTime: closeTime,
      slots: slots.map((s) => ({ ...s })),
      timeStr,
    }));

    return {
      timingsSummary: timeStr,
      weekdaySummary: "Everyday",
      weekendSummary: timeStr,
      scheduleItems,
      isEveryday: true,
    };
  }

  // Case 2: Individual days in scheduling object
  if (keys.length > 0) {
    const scheduleItems: ScheduleItem[] = standardDays.map((d) => {
      const item =
        lowerMap[d.key] ||
        lowerMap[d.key.replace(/[\s_-]/g, "")] ||
        lowerMap[d.key.slice(0, 3)];
      const parsedDay = parseDayEntry(item);
      return {
        day: d.key,
        label: d.label,
        isWeekend: d.key === "saturday" || d.key === "sunday",
        isOpen: parsedDay.isOpen,
        openingTime: parsedDay.openingTime,
        closingTime: parsedDay.closingTime,
        slots: parsedDay.slots,
        timeStr: parsedDay.timeStr,
      };
    });

    const openDays = scheduleItems.filter((s) => s.isOpen);
    const openTimes = Array.from(new Set(openDays.map((s) => s.timeStr)));
    let timingsSummary = "No Timings";
    if (openTimes.length === 1) {
      timingsSummary = openTimes[0];
    } else if (openTimes.length > 1) {
      timingsSummary = "Varies by day";
    }

    const sundayItem = scheduleItems.find((s) => s.day === "sunday");

    return {
      timingsSummary,
      weekdaySummary:
        findFieldDeep(owner, "weekday") ||
        (openDays.length > 0 ? "Monday - Saturday" : "-"),
      weekendSummary:
        findFieldDeep(owner, "weekend") ||
        (sundayItem?.isOpen ? sundayItem.timeStr : "Closed"),
      scheduleItems,
      isEveryday: openDays.length === 7 && openTimes.length === 1,
    };
  }

  // Case 3: Legacy openingTime / closingTime or fallback
  const legacyOpen = rootOpen;
  const legacyClose = rootClose;
  const hasLegacy = Boolean(legacyOpen || legacyClose);
  const timeStr = hasLegacy
    ? formatTimeRange(legacyOpen, legacyClose)
    : "No Timings";

  const weekdayStr = rootWeekday;
  const weekendStr = String(
    findFieldDeep(owner, "weekend") || "",
  ).toLowerCase();

  const isMonSat =
    weekdayStr.includes("sat") || !weekendStr || weekendStr.includes("sun");
  const isMonFri = weekdayStr.includes("fri");

  const scheduleItems: ScheduleItem[] = standardDays.map((d) => {
    if (!hasLegacy) {
      return {
        day: d.key,
        label: d.label,
        isWeekend: d.key === "saturday" || d.key === "sunday",
        isOpen: false,
        timeStr: "Closed",
      };
    }

    if (d.key === "sunday") {
      const isSunOpen =
        weekendStr &&
        !weekendStr.includes("closed") &&
        !weekendStr.includes("close");
      return {
        day: d.key,
        label: d.label,
        isWeekend: true,
        isOpen: Boolean(isSunOpen),
        timeStr: isSunOpen ? timeStr : "Closed",
      };
    }

    if (d.key === "saturday") {
      const isSatClosed = isMonFri && !isMonSat;
      return {
        day: d.key,
        label: d.label,
        isWeekend: true,
        isOpen: !isSatClosed,
        timeStr: !isSatClosed ? timeStr : "Closed",
      };
    }

    return {
      day: d.key,
      label: d.label,
      isWeekend: false,
      isOpen: true,
      timeStr,
    };
  });

  return {
    timingsSummary: timeStr,
    weekdaySummary: findFieldDeep(owner, "weekday") || "-",
    weekendSummary: findFieldDeep(owner, "weekend") || "-",
    scheduleItems,
    isEveryday: false,
  };
};


export const formatFileSize = (bytes?: number) => {
  if (!bytes || bytes <= 0 || isNaN(bytes)) return "";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  if (i === 0) return `${bytes} Bytes`;
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
};

/**
 * Safely extracts image URL from Strapi media object (supports root url, formats: small, thumbnail, medium, large, or raw string)
 */
export const getMediaUrl = (media: any, fallback: string = ""): string => {
  if (!media) return fallback;
  if (typeof media === "string") return media;
  return (
    media.url ||
    media.formats?.small?.url ||
    media.formats?.thumbnail?.url ||
    media.formats?.medium?.url ||
    media.formats?.large?.url ||
    fallback
  );
};

/**
 * Safely extracts club photo URL from direct S3 object or Strapi media object
 */
export const getClubPhotoUrl = (photo: any, fallback: string = ""): string => {
  if (!photo) return fallback;
  if (typeof photo === "string") return photo;
  if (photo.url && typeof photo.url === "string") return photo.url;
  if (Array.isArray(photo.images) && photo.images[0]) {
    return getMediaUrl(photo.images[0], fallback);
  }
  if (photo.image) {
    return getMediaUrl(photo.image, fallback);
  }
  return fallback;
};

/**
 * Generates an SVG Data URI avatar featuring the user's initials with brand styling
 */
export const getInitialAvatar = (name?: string): string => {
  const cleanName = (name || "User").trim();
  const words = cleanName.split(/\s+/).filter(Boolean);
  const initials =
    words.length >= 2
      ? (words[0][0] + words[words.length - 1][0]).toUpperCase()
      : cleanName.slice(0, 1).toUpperCase() || "U";

  const safeInitials = initials
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
    <rect width="100%" height="100%" rx="24" fill="#FEE2E2"/>
    <text x="50%" y="54%" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="48" font-weight="700" fill="#E23744" text-anchor="middle" dominant-baseline="middle">${safeInitials}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export interface ExtractedDocumentDetails {
  url: string;
  name: string;
  ext: string;
  mime: string;
  size: number;
  isImage: boolean;
  isPdf: boolean;
}

/**
 * Safely extracts document information from new direct S3 format or old Strapi upload format
 */
export const getDocumentDetails = (doc: any): ExtractedDocumentDetails => {
  if (!doc) {
    return {
      url: "",
      name: "Document",
      ext: "",
      mime: "",
      size: 0,
      isImage: false,
      isPdf: false,
    };
  }

  const url = doc.fileUrl || doc.url || doc.File?.url || "";
  let ext = (doc.File?.ext || "").toLowerCase();
  if (!ext && url) {
    const cleanUrl = url.split("?")[0];
    const parts = cleanUrl.split(".");
    if (parts.length > 1) {
      ext = `.${parts.pop()?.toLowerCase()}`;
    }
  }

  const mime = (doc.File?.mime || "").toLowerCase();
  const name =
    doc.documentName ||
    doc.name ||
    doc.File?.name ||
    (url ? url.split("/").pop()?.split("?")[0] : "Document");
  const size = doc.File?.size || doc.fileSize || doc.size || 0;

  const isPdf =
    mime === "application/pdf" ||
    ext === ".pdf" ||
    url.toLowerCase().includes(".pdf");

  const imageExtensions = [
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
    ".gif",
    ".svg",
    ".bmp",
    ".avif",
  ];
  const isImage =
    mime.startsWith("image/") ||
    imageExtensions.includes(ext) ||
    imageExtensions.some((e) => url.toLowerCase().includes(e));

  return {
    url,
    name,
    ext,
    mime,
    size: typeof size === "number" ? size : 0,
    isImage,
    isPdf,
  };
};

