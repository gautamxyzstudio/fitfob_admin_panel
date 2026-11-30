export type SubmissionUserType = "customer" | "gym_owner";
export type SubmissionSource = "website" | "admin" | "subadmin";
export type SubmissionStatus =
  | "new"
  | "contacted"
  | "in_progress"
  | "verified"
  | "converted"
  | "rejected"
  | "closed";

export interface ReadByAdmin {
  id: number;
  name: string;
  email: string;
  role: string;
  readAt: string;
}

export interface SubmissionActivityItem {
  action: string;
  fromStatus?: string;
  toStatus?: string;
  notes?: string;
  adminId?: number;
  adminName?: string;
  adminRole?: string;
  timestamp: string;
}

export interface SubmissionPhoto {
  id: number;
  url: string;
  name: string;
  size?: number;
  mime?: string;
  formats?: any;
}

export interface FormSubmissionItem {
  id: number;
  documentId?: string;
  requestId: string;
  fullName: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone: string;
  userType: SubmissionUserType;
  submissionSource: SubmissionSource;
  createdByAdmin?: {
    id: number;
    username: string;
    email: string;
    fullName?: string;
    phoneNumber?: string;
  } | null;
  ownerRole?: string;
  gymSource?: string;
  clubName?: string;
  gymAddress?: string;
  listingId?: string;
  city?: string;
  pincode?: string;
  monthlyFee?: string;
  gymTypes?: string[];
  amenities?: string[];
  openingHours?: string;
  photos?: SubmissionPhoto[];
  locationMethod?: string;
  latitude?: number;
  longitude?: number;
  distanceKm?: number;
  enquiryStatus: SubmissionStatus;
  notes?: string;
  read_by_admins?: ReadByAdmin[];
  activity_history?: SubmissionActivityItem[];
  isRead?: boolean;
  readCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface FormSubmissionsResponse {
  data: FormSubmissionItem[];
  meta: {
    pagination: {
      page: number;
      pageSize: number;
      total: number;
      totalPages: number;
    };
    counts: {
      all: number;
      unread: number;
      read: number;
    };
    role?: string;
    isAdmin?: boolean;
    isSubAdmin?: boolean;
  };
}

export interface FormSubmissionsQueryParams {
  category?: "all" | "customer" | "gym_owner";
  readStatus?: "all" | "unread" | "read";
  status?: string;
  source?: string;
  search?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
