import { Loan, ApiResponse, PaginatedResponse } from '@/types';
import { sleep, generateId } from '@/lib/utils';
import { CreateLoanData, LoanFilters, LoanRepaymentData } from '../loan.service';

const MOCK_LOANS: Loan[] = [
  {
    id: '1',
    chamaId: '1',
    memberId: '1',
    member: {
      id: '1',
      userId: '1',
      chamaId: '1',
      user: {
        id: '1',
        email: 'john@example.com',
        phone: '254712345678',
        name: 'John Doe',
        role: 'admin',
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-15T10:00:00Z',
      },
      role: 'admin',
      balance: 45000,
      totalContributions: 60000,
      totalLoans: 50000,
      outstandingLoan: 25000,
      joinedAt: '2024-01-01T10:00:00Z',
      status: 'active',
    },
    amount: 50000,
    interestRate: 5,
    totalAmount: 52500,
    amountPaid: 27500,
    amountRemaining: 25000,
    duration: 6,
    monthlyPayment: 8750,
    status: 'active',
    purpose: 'Business expansion',
    startDate: '2024-06-01T00:00:00Z',
    endDate: '2024-12-01T00:00:00Z',
    nextPaymentDate: '2024-11-01T00:00:00Z',
    createdAt: '2024-05-15T10:00:00Z',
    updatedAt: '2024-10-15T10:00:00Z',
  },
  {
    id: '2',
    chamaId: '1',
    memberId: '2',
    member: {
      id: '2',
      userId: '2',
      chamaId: '1',
      user: {
        id: '2',
        email: 'jane@example.com',
        phone: '254723456789',
        name: 'Jane Smith',
        role: 'treasurer',
        createdAt: '2024-01-20T10:00:00Z',
        updatedAt: '2024-01-20T10:00:00Z',
      },
      role: 'treasurer',
      balance: 35000,
      totalContributions: 50000,
      totalLoans: 20000,
      outstandingLoan: 0,
      joinedAt: '2024-01-01T10:00:00Z',
      status: 'active',
    },
    amount: 30000,
    interestRate: 5,
    totalAmount: 31500,
    amountPaid: 0,
    amountRemaining: 31500,
    duration: 12,
    monthlyPayment: 2625,
    status: 'pending',
    purpose: 'Emergency medical expenses',
    createdAt: '2024-10-20T14:30:00Z',
    updatedAt: '2024-10-20T14:30:00Z',
  },
];

class MockLoanService {
  async getLoans(
    filters?: LoanFilters,
    page: number = 1,
    pageSize: number = 20
  ): Promise<ApiResponse<PaginatedResponse<Loan>>> {
    await sleep(800);

    let filtered = [...MOCK_LOANS];

    if (filters) {
      if (filters.chamaId) filtered = filtered.filter((l) => l.chamaId === filters.chamaId);
      if (filters.memberId) filtered = filtered.filter((l) => l.memberId === filters.memberId);
      if (filters.status) filtered = filtered.filter((l) => l.status === filters.status);
    }

    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const data = filtered.slice(start, end);

    return {
      success: true,
      data: {
        data,
        total: filtered.length,
        page,
        pageSize,
        totalPages: Math.ceil(filtered.length / pageSize),
      },
    };
  }

  async getLoanById(id: string): Promise<ApiResponse<Loan>> {
    await sleep(500);

    const loan = MOCK_LOANS.find((l) => l.id === id);

    if (!loan) {
      return {
        success: false,
        error: {
          message: 'Loan not found',
          code: 'NOT_FOUND',
        },
      };
    }

    return {
      success: true,
      data: loan,
    };
  }

  async applyForLoan(data: CreateLoanData): Promise<ApiResponse<Loan>> {
    await sleep(1200);

    const interestRate = 5;
    const totalAmount = data.amount * (1 + interestRate / 100);
    const monthlyPayment = totalAmount / data.duration;

    const newLoan: Loan = {
      id: generateId(),
      chamaId: data.chamaId,
      memberId: '1',
      member: MOCK_LOANS[0].member,
      amount: data.amount,
      interestRate,
      totalAmount,
      amountPaid: 0,
      amountRemaining: totalAmount,
      duration: data.duration,
      monthlyPayment,
      status: 'pending',
      purpose: data.purpose,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MOCK_LOANS.push(newLoan);

    return {
      success: true,
      data: newLoan,
    };
  }

  async approveLoan(loanId: string): Promise<ApiResponse<Loan>> {
    await sleep(1000);

    const loan = MOCK_LOANS.find((l) => l.id === loanId);

    if (!loan) {
      return {
        success: false,
        error: {
          message: 'Loan not found',
          code: 'NOT_FOUND',
        },
      };
    }

    loan.status = 'approved';
    loan.updatedAt = new Date().toISOString();

    return {
      success: true,
      data: loan,
    };
  }

  async rejectLoan(loanId: string, reason?: string): Promise<ApiResponse<Loan>> {
    await sleep(1000);

    const loan = MOCK_LOANS.find((l) => l.id === loanId);

    if (!loan) {
      return {
        success: false,
        error: {
          message: 'Loan not found',
          code: 'NOT_FOUND',
        },
      };
    }

    loan.status = 'rejected';
    loan.updatedAt = new Date().toISOString();

    return {
      success: true,
      data: loan,
    };
  }

  async disburseLoan(loanId: string): Promise<ApiResponse<Loan>> {
    await sleep(1000);

    const loan = MOCK_LOANS.find((l) => l.id === loanId);

    if (!loan) {
      return {
        success: false,
        error: {
          message: 'Loan not found',
          code: 'NOT_FOUND',
        },
      };
    }

    if (loan.status !== 'approved') {
      return {
        success: false,
        error: {
          message: 'Loan must be approved before disbursement',
          code: 'INVALID_STATUS',
        },
      };
    }

    loan.status = 'active';
    loan.startDate = new Date().toISOString();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + loan.duration);
    loan.endDate = endDate.toISOString();
    
    const nextPayment = new Date();
    nextPayment.setMonth(nextPayment.getMonth() + 1);
    loan.nextPaymentDate = nextPayment.toISOString();
    
    loan.updatedAt = new Date().toISOString();

    return {
      success: true,
      data: loan,
    };
  }

  async makeRepayment(data: LoanRepaymentData): Promise<ApiResponse<any>> {
    await sleep(1000);

    const loan = MOCK_LOANS.find((l) => l.id === data.loanId);

    if (!loan) {
      return {
        success: false,
        error: {
          message: 'Loan not found',
          code: 'NOT_FOUND',
        },
      };
    }

    loan.amountPaid += data.amount;
    loan.amountRemaining -= data.amount;

    if (loan.amountRemaining <= 0) {
      loan.status = 'completed';
      loan.amountRemaining = 0;
    }

    loan.updatedAt = new Date().toISOString();

    return {
      success: true,
      data: {
        loan,
        repayment: {
          id: generateId(),
          loanId: data.loanId,
          amount: data.amount,
          paymentMethod: data.paymentMethod,
          createdAt: new Date().toISOString(),
        },
      },
    };
  }

  async getMyLoans(
    chamaId?: string,
    page: number = 1,
    pageSize: number = 20
  ): Promise<ApiResponse<PaginatedResponse<Loan>>> {
    await sleep(700);

    let filtered = MOCK_LOANS.filter((l) => l.memberId === '1');

    if (chamaId) {
      filtered = filtered.filter((l) => l.chamaId === chamaId);
    }

    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const data = filtered.slice(start, end);

    return {
      success: true,
      data: {
        data,
        total: filtered.length,
        page,
        pageSize,
        totalPages: Math.ceil(filtered.length / pageSize),
      },
    };
  }

  async calculateLoanRepayment(
    amount: number,
    interestRate: number,
    duration: number
  ): Promise<ApiResponse<any>> {
    await sleep(500);

    const totalAmount = amount * (1 + interestRate / 100);
    const monthlyPayment = totalAmount / duration;

    const schedule = [];
    let remaining = totalAmount;

    for (let i = 1; i <= duration; i++) {
      const payment = monthlyPayment;
      remaining -= payment;

      schedule.push({
        month: i,
        payment: Math.round(payment),
        principalPaid: Math.round((payment * amount) / totalAmount),
        interestPaid: Math.round((payment * (totalAmount - amount)) / totalAmount),
        remainingBalance: Math.max(0, Math.round(remaining)),
      });
    }

    return {
      success: true,
      data: {
        loanAmount: amount,
        interestRate,
        duration,
        totalAmount: Math.round(totalAmount),
        monthlyPayment: Math.round(monthlyPayment),
        totalInterest: Math.round(totalAmount - amount),
        schedule,
      },
    };
  }
}

export const mockLoanService = new MockLoanService();
