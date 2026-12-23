export interface PayoutClient {
  name: string;
  email: string;
}

export interface PayoutGym {
  id: string;
  name: string;
}

export interface PayoutPaymentInfo {
  status: string;
  orderId: string | null;
  paymentId: string | null;
  gross: number;
  currency: string;
}

export interface PayoutSettlement {
  id?: string;
  amount?: number;
  status?: string;
  transferredAt?: string | null;
  transferId?: string | null;
  [key: string]: unknown;
}

export interface PayoutTransferInfo {
  status: string;
  transferredAt: string | null;
  transferId: string | null;
  failureReason: string | null;
  settled: number;
  pending: number;
  settlements: PayoutSettlement[];
}

export interface PayoutInvoice {
  id: string;
  type: string;
  number: string;
  status: string;
}

export interface AdminPayoutTransaction {
  id: string;
  membershipId: string;
  client: PayoutClient;
  gym: PayoutGym;
  capturedAt: string;
  payment: PayoutPaymentInfo;
  commission: number;
  net: number;
  payout: PayoutTransferInfo;
  invoices: PayoutInvoice[];
}

export interface AdminPayoutPagination {
  page: number;
  pageSize: number;
  total: number;
  pageCount: number;
}

export interface AdminPayoutTransactionsResponse {
  results: AdminPayoutTransaction[];
  pagination: AdminPayoutPagination;
}

export interface AdminPayoutQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
}
