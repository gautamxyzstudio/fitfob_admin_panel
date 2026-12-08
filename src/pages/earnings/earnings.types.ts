export type TransactionStatus = "Active" | "Inactive";

export interface MembershipTransaction {
  id: string;
  transactionId: string;
  date: string;
  memberName: string;
  club: string;
  amount: number;
  amountDisplay: string;
  paymentMethod: string;
  methodType: "Card" | "UPI";
  status: TransactionStatus;
  planDuration?: string;
}

export interface VisitPassTransaction {
  id: string;
  transactionId: string;
  date: string;
  name: string;
  pass: string;
  club?: string;
  amount: number;
  amountDisplay: string;
  paymentMethod: string;
  methodType: "Card" | "UPI";
  status: TransactionStatus;
}

export const INITIAL_MEMBERSHIP_TRANSACTIONS: MembershipTransaction[] = [
  {
    id: "m1",
    transactionId: "TID1234686",
    date: "01/14/2026",
    memberName: "James Martinez",
    club: "Equinox",
    amount: 4500,
    amountDisplay: "₹4500.00",
    paymentMethod: "**** 4861",
    methodType: "Card",
    status: "Active",
    planDuration: "Quarterly",
  },
  {
    id: "m2",
    transactionId: "TID1234677",
    date: "04/12/2025",
    memberName: "John Smith",
    club: "Anytime Fitness",
    amount: 1999,
    amountDisplay: "₹1999.00",
    paymentMethod: "**** 4852",
    methodType: "Card",
    status: "Active",
    planDuration: "Monthly",
  },
  {
    id: "m3",
    transactionId: "TID1234680",
    date: "07/20/2025",
    memberName: "Emily White",
    club: "Snap Fitness",
    amount: 1799,
    amountDisplay: "₹1799.00",
    paymentMethod: "**** 4855",
    methodType: "Card",
    status: "Active",
    planDuration: "Monthly",
  },
  {
    id: "m4",
    transactionId: "TID1234681",
    date: "08/03/2025",
    memberName: "Aarav Sharma",
    club: "Gold's Gym",
    amount: 9000,
    amountDisplay: "₹9000.00",
    paymentMethod: "**** 7712",
    methodType: "Card",
    status: "Active",
    planDuration: "Bi-Annually",
  },
  {
    id: "m5",
    transactionId: "TID1234682",
    date: "09/11/2025",
    memberName: "Priya Verma",
    club: "Cult.fit Studio",
    amount: 15000,
    amountDisplay: "₹15000.00",
    paymentMethod: "UPI - priya@okicici",
    methodType: "UPI",
    status: "Active",
    planDuration: "Annually",
  },
  {
    id: "m6",
    transactionId: "TID1234683",
    date: "10/22/2025",
    memberName: "Rohan Mehta",
    club: "Planet Fitness",
    amount: 1200,
    amountDisplay: "₹1200.00",
    paymentMethod: "**** 3309",
    methodType: "Card",
    status: "Inactive",
    planDuration: "Monthly",
  },
];

export const INITIAL_VISIT_PASS_TRANSACTIONS: VisitPassTransaction[] = [
  {
    id: "v1",
    transactionId: "TID1234677",
    date: "04/12/2025",
    name: "John Smith",
    pass: "Premium Pass",
    club: "Anytime Fitness",
    amount: 399,
    amountDisplay: "₹399.00",
    paymentMethod: "**** 4852",
    methodType: "Card",
    status: "Active",
  },
  {
    id: "v2",
    transactionId: "TID1234678",
    date: "01/05/2025",
    name: "Alice Johnson",
    pass: "Standard Pass",
    club: "Snap Fitness",
    amount: 299,
    amountDisplay: "₹299.00",
    paymentMethod: "**** 4853",
    methodType: "Card",
    status: "Active",
  },
  {
    id: "v3",
    transactionId: "TID1234679",
    date: "15/08/2024",
    name: "Robert Brown",
    pass: "Basic Pass",
    club: "Planet Fitness",
    amount: 199,
    amountDisplay: "₹199.00",
    paymentMethod: "**** 4854",
    methodType: "Card",
    status: "Inactive",
  },
  {
    id: "v4",
    transactionId: "TID1234684",
    date: "06/19/2025",
    name: "Neha Kapoor",
    pass: "Luxury Pass",
    club: "Equinox",
    amount: 599,
    amountDisplay: "₹599.00",
    paymentMethod: "UPI - neha@okhdfc",
    methodType: "UPI",
    status: "Active",
  },
  {
    id: "v5",
    transactionId: "TID1234685",
    date: "09/27/2025",
    name: "Kabir Singh",
    pass: "Premium Pass",
    club: "Gold's Gym",
    amount: 399,
    amountDisplay: "₹399.00",
    paymentMethod: "**** 9921",
    methodType: "Card",
    status: "Active",
  },
  {
    id: "v6",
    transactionId: "TID1234687",
    date: "11/02/2025",
    name: "Simran Kaur",
    pass: "Basic Pass",
    club: "Iron Paradise",
    amount: 199,
    amountDisplay: "₹199.00",
    paymentMethod: "**** 1044",
    methodType: "Card",
    status: "Inactive",
  },
];
