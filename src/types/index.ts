export type UserRole = 'member' | 'treasurer' | 'admin';

export interface User {
  id: string;
  email: string;
  phone: string;
  name: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Chama {
  id: string;
  name: string;
  description: string;
  members: number;
  totalBalance: number;
  contributionAmount: number;
  contributionFrequency: 'weekly' | 'monthly' | 'quarterly';
  nextContributionDate: string;
  createdAt: string;
  rules?: ChamaRules;
}

export interface ChamaRules {
  latePaymentFine: number;
  minimumContribution: number;
  maximumLoanAmount: number;
  loanInterestRate: number;
  membershipFee: number;
}

export interface Member {
  id: string;
  userId: string;
  chamaId: string;
  user: User;
  role: UserRole;
  balance: number;
  totalContributions: number;
  totalLoans: number;
  outstandingLoan: number;
  joinedAt: string;
  status: 'active' | 'suspended' | 'inactive';
}

export interface Contribution {
  id: string;
  chamaId: string;
  memberId: string;
  amount: number;
  type: 'regular' | 'fine' | 'special';
  status: 'pending' | 'completed' | 'failed';
  paymentMethod: 'mpesa' | 'cash' | 'bank';
  transactionId?: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Loan {
  id: string;
  chamaId: string;
  memberId: string;
  member: Member;
  amount: number;
  interestRate: number;
  totalAmount: number;
  amountPaid: number;
  amountRemaining: number;
  duration: number; // months
  monthlyPayment: number;
  status: 'pending' | 'approved' | 'active' | 'completed' | 'defaulted' | 'rejected';
  purpose: string;
  startDate?: string;
  endDate?: string;
  nextPaymentDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  chamaId: string;
  memberId: string;
  type: 'contribution' | 'loan_disbursement' | 'loan_repayment' | 'fine' | 'payout';
  amount: number;
  balance: number;
  description: string;
  status: 'completed' | 'pending' | 'failed';
  createdAt: string;
  updatedAt: string;
}

export interface MpesaPayment {
  id: string;
  phoneNumber: string;
  amount: number;
  accountReference: string;
  transactionDesc: string;
  merchantRequestID?: string;
  checkoutRequestID?: string;
  resultCode?: string;
  resultDesc?: string;
  mpesaReceiptNumber?: string;
  status: 'pending' | 'success' | 'failed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface DashboardStats {
  totalBalance: number;
  totalContributions: number;
  totalLoans: number;
  activeMembers: number;
  pendingContributions: number;
  outstandingLoans: number;
  nextPaymentDate: string;
  recentTransactions: Transaction[];
}

export interface ChartData {
  label: string;
  value: number;
  date?: string;
}

export interface TopContributor {
  id: string;
  name: string;
  amount: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
    details?: any;
  };
  message?: string;
}
