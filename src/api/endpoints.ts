export const BASE_URL = import.meta.env.VITE_BASE_URL;
export const EndPoints = {
  // Login with MFA(Multi Factor Authentication)
  login: `${BASE_URL}/api/login`,
  mfaActive: `${BASE_URL}/api/mfa/activate`,
  mfaVerify: `${BASE_URL}/api/mfa/verify`,
  forgotPassword: `${BASE_URL}/api/auth/forgot-password`,
  verifyOtp: `${BASE_URL}/api/auth/verify-otp`,
  resetPassword: `${BASE_URL}/api/auth/reset-password`,

  // Club Request
  unverifiedClubOwners: (search: string = "", status?: string) =>
    `${BASE_URL}/api/pending-club-owner/unverified?search=${search}&status=${status}`,
  getPendingClubOwner: (ownerId: number) =>
    `${BASE_URL}/api/pending-club-owner/${ownerId}`,
  verifiedClubOwners: (search: string = "") =>
    `${BASE_URL}/api/club-owners?search=${search}`,
  getClubOwner: (ownerId: number) => `${BASE_URL}/api/club-owners/${ownerId}`,
  verifyApproval: (userId: number) =>
    `${BASE_URL}/api/verify-approval/verification-approved/${userId}`,
  rejectApproval: (userId: number) =>
    `${BASE_URL}/api/revoke-approval/verification-rejected/${userId}`,
  updatePendingClubOwner: (ownerId: number) =>
    `${BASE_URL}/api/pending-club-owner/${ownerId}`,
  clubOwnerActivityLogs: (documentId: string) =>
    `${BASE_URL}/api/activity-logs/club-owner/${documentId}`,
  activityLogsClubOwner: (documentId: string) =>
    `${BASE_URL}/api/activity-logs/club-owner/${documentId}`,

  // Club Facilities
  clubFacilities: `${BASE_URL}/api/club-facilities`,
  clubFacilityById: (docId: string) =>
    `${BASE_URL}/api/club-facilities/${docId}`,

  // Club Services (Club Types)
  clubServices: `${BASE_URL}/api/club-services`,
  clubServiceById: (docId: string) => `${BASE_URL}/api/club-services/${docId}`,

  // Upload
  upload: `${BASE_URL}/api/upload`,

  // Client Details
  clientDetails: `${BASE_URL}/api/client-details`,
  clientDetailByDocId: (docId: string) =>
    `${BASE_URL}/api/client-details/${docId}`,
  clientActivityLogs: (documentId: string) =>
    `${BASE_URL}/api/activity-logs/client/${documentId}`,
  activityLogsClient: (documentId: string) =>
    `${BASE_URL}/api/activity-logs/client/${documentId}`,
  activityLogsAdmin: `${BASE_URL}/api/activity-logs/admin`,
  activityLogsEntity: (entityName: string, entityId: string) =>
    `${BASE_URL}/api/activity-logs/entity/${entityName}/${entityId}`,

  // Check-ins
  clientCheckins: `${BASE_URL}/api/client-checkins`,

  // Push Notifications
  toggleSendNotifications: (documentId: string) =>
    `${BASE_URL}/api/toggle-send-noyifications/${documentId}`,

  // Gemini API Key
  geminiKey: `${BASE_URL}/api/gemini-api-key`,

  // Membership Plan Prices
  membershipPlanPrices: `${BASE_URL}/api/membership-plan-prices`,

  // Gym Contract
  gymContract: (documentId: string) =>
    `${BASE_URL}/api/gym-contract/${documentId}`,

  // Free Trial Settings
  trialSettings: (clubOwnerDocumentId: string) =>
    `${BASE_URL}/api/trial-settings/${clubOwnerDocumentId}`,

  // User Gym Memberships, Checkins & Trials
  userGymMemberships: (docId: string) =>
    `${BASE_URL}/api/gym-memberships/${docId}`,
  userCheckin: (docId: string) =>
    `${BASE_URL}/api/checkin/${docId}`,
  userTrials: (docId: string) =>
    `${BASE_URL}/api/trials/${docId}`,

  // Club Memberships, Checkins & Trials
  clubMemberships: (docId: string) =>
    `${BASE_URL}/api/club-memberships/${docId}`,
  clubCheckins: (docId: string) =>
    `${BASE_URL}/api/club/checkins/${docId}`,
  clubOwnerTrials: (docId: string) =>
    `${BASE_URL}/api/club-owner-trials/${docId}`,

  // Form Submissions
  formSubmissions: (params?: {
    category?: string;
    readStatus?: string;
    status?: string;
    source?: string;
    search?: string;
    page?: number;
    pageSize?: number;
    sortBy?: string;
    sortOrder?: string;
  }) => {
    const sp = new URLSearchParams();
    if (params?.category && params.category !== "all") sp.append("category", params.category);
    if (params?.readStatus && params.readStatus !== "all") sp.append("readStatus", params.readStatus);
    if (params?.status && params.status !== "all") sp.append("status", params.status);
    if (params?.source && params.source !== "all") sp.append("source", params.source);
    if (params?.search) sp.append("search", params.search);
    if (params?.page) sp.append("page", String(params.page));
    if (params?.pageSize) sp.append("pageSize", String(params.pageSize));
    if (params?.sortBy) sp.append("sortBy", params.sortBy);
    if (params?.sortOrder) sp.append("sortOrder", params.sortOrder);
    const qs = sp.toString();
    return `${BASE_URL}/api/admin/form-submissions${qs ? `?${qs}` : ""}`;
  },
  formSubmissionById: (id: string | number) =>
    `${BASE_URL}/api/admin/form-submissions/${id}`,
  updateFormSubmissionStatus: (id: string | number) =>
    `${BASE_URL}/api/admin/form-submissions/${id}/status`,
  markFormSubmissionRead: (id: string | number) =>
    `${BASE_URL}/api/admin/form-submissions/${id}/read`,

  // Admin Payouts
  payoutTransactions: (params?: {
    page?: number;
    pageSize?: number;
    search?: string;
  }) => {
    const sp = new URLSearchParams();
    if (params?.page) sp.append("page", String(params.page));
    if (params?.pageSize) sp.append("pageSize", String(params.pageSize));
    if (params?.search?.trim()) sp.append("search", params.search.trim());
    const qs = sp.toString();
    return `${BASE_URL}/api/admin/payouts/transactions${qs ? `?${qs}` : ""}`;
  },
};
