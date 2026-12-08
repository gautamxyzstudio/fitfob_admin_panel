export type PayoutStatus = "Completed" | "Pending" | "Failed";

export interface PayoutRecord {
  id: string;
  payoutId: string;
  date: string; // MM/DD/YYYY display format
  isoDate: string; // YYYY-MM-DD for filtering
  club: string;
  amount: number; // Numeric in INR
  amountDisplay: string; // e.g. ₹45K
  transactionCount: number;
  paymentMethod: string;
  methodType: "Bank Transfer" | "UPI";
  status: PayoutStatus;
  accountHolder?: string;
  utrNumber?: string;
  commissionDeducted?: number;
}

export interface MonthlyPayoutPoint {
  month: string;
  fullLabel: string;
  amount: number;
}

export const INITIAL_PAYOUTS: PayoutRecord[] = [
  {
    id: "1",
    payoutId: "PID0123456",
    date: "01/14/2026",
    isoDate: "2026-01-14",
    club: "Planet Fitness",
    amount: 45000,
    amountDisplay: "₹45K",
    transactionCount: 12,
    paymentMethod: "Bank Transfer - 5678",
    methodType: "Bank Transfer",
    status: "Completed",
    accountHolder: "Planet Fitness India Pvt Ltd",
    utrNumber: "HDFC0004829104",
    commissionDeducted: 5400,
  },
  {
    id: "2",
    payoutId: "PID0123457",
    date: "02/20/2026",
    isoDate: "2026-02-20",
    club: "Gold's Gym",
    amount: 30000,
    amountDisplay: "₹30K",
    transactionCount: 8,
    paymentMethod: "Bank Transfer - 2346",
    methodType: "Bank Transfer",
    status: "Pending",
    accountHolder: "Gold's Gym Mohali Enterprises",
    utrNumber: "Pending Settlement",
    commissionDeducted: 3600,
  },
  {
    id: "3",
    payoutId: "PID0123458",
    date: "03/05/2026",
    isoDate: "2026-03-05",
    club: "Anytime Fitness",
    amount: 25000,
    amountDisplay: "₹25K",
    transactionCount: 10,
    paymentMethod: "Bank Transfer - 9012",
    methodType: "Bank Transfer",
    status: "Completed",
    accountHolder: "Anytime Fitness Chandigarh",
    utrNumber: "ICIC0009182736",
    commissionDeducted: 3000,
  },
  {
    id: "4",
    payoutId: "PID0123459",
    date: "03/18/2026",
    isoDate: "2026-03-18",
    club: "Cult.fit Studio",
    amount: 18500,
    amountDisplay: "₹18.5K",
    transactionCount: 7,
    paymentMethod: "UPI - cultfit@okaxis",
    methodType: "UPI",
    status: "Completed",
    accountHolder: "Cult.fit Wellness Hub",
    utrNumber: "AXIS0005541209",
    commissionDeducted: 2200,
  },
  {
    id: "5",
    payoutId: "PID0123460",
    date: "04/02/2026",
    isoDate: "2026-04-02",
    club: "Iron Paradise",
    amount: 12000,
    amountDisplay: "₹12K",
    transactionCount: 5,
    paymentMethod: "Bank Transfer - 4410",
    methodType: "Bank Transfer",
    status: "Pending",
    accountHolder: "Iron Paradise Fitness",
    utrNumber: "Pending Settlement",
    commissionDeducted: 1500,
  },
  {
    id: "6",
    payoutId: "PID0123461",
    date: "04/15/2026",
    isoDate: "2026-04-15",
    club: "Planet Fitness",
    amount: 9500,
    amountDisplay: "₹9.5K",
    transactionCount: 4,
    paymentMethod: "Bank Transfer - 5678",
    methodType: "Bank Transfer",
    status: "Completed",
    accountHolder: "Planet Fitness India Pvt Ltd",
    utrNumber: "HDFC0005920182",
    commissionDeducted: 1100,
  },
  {
    id: "7",
    payoutId: "PID0123462",
    date: "05/01/2026",
    isoDate: "2026-05-01",
    club: "Snap Fitness",
    amount: 5000,
    amountDisplay: "₹5K",
    transactionCount: 3,
    paymentMethod: "UPI - snapfit@hdfcbank",
    methodType: "UPI",
    status: "Completed",
    accountHolder: "Snap Fitness Sector 17",
    utrNumber: "HDFC0006732190",
    commissionDeducted: 600,
  },
  {
    id: "8",
    payoutId: "PID0123463",
    date: "05/12/2026",
    isoDate: "2026-05-12",
    club: "Gold's Gym",
    amount: 5000,
    amountDisplay: "₹5K",
    transactionCount: 2,
    paymentMethod: "Bank Transfer - 2346",
    methodType: "Bank Transfer",
    status: "Failed",
    accountHolder: "Gold's Gym Mohali Enterprises",
    utrNumber: "Failed - Retry Scheduled",
    commissionDeducted: 600,
  },
];

export const MONTHLY_PAYOUT_DATA: MonthlyPayoutPoint[] = [
  { month: "Jan", fullLabel: "January 2025", amount: 28000 },
  { month: "Feb", fullLabel: "February 2025", amount: 34500 },
  { month: "Mar", fullLabel: "March 2025", amount: 26800 },
  { month: "Apr", fullLabel: "April 2025", amount: 44200 },
  { month: "May", fullLabel: "May 2025", amount: 41000 },
  { month: "Jun", fullLabel: "June 2025", amount: 45591 },
  { month: "Jul", fullLabel: "July 2025", amount: 52100 },
  { month: "Aug", fullLabel: "August 2025", amount: 47200 },
  { month: "Sep", fullLabel: "September 2025", amount: 74500 },
  { month: "Oct", fullLabel: "October 2025", amount: 71800 },
  { month: "Nov", fullLabel: "November 2025", amount: 81400 },
  { month: "Dec", fullLabel: "December 2025", amount: 78600 },
];
