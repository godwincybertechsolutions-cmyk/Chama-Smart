import apiClient from '@/lib/api-client';
import { Loan, ApiResponse, PaginatedResponse } from '@/types';
import { mockLoanService } from './mock/loan.mock';

export interface CreateLoanData {
  chamaId: string;
  amount: number;
  duration: number; // months
  purpose: string;
}

export interface LoanFilters {
  chamaId?: string;
  memberId?: string;
  status?: 'pending' | 'approved' | 'active' | 'completed' | 'defaulted' | 'rejected';
}

export interface LoanRepaymentData {
  loanId: string;
  amount: number;
  paymentMethod: 'mpesa' | 'cash' | 'bank';
}

class LoanService {
  async getLoans(
    filters?: LoanFilters,
    page: number = 1,
    pageSize: number = 20
  ): Promise<ApiResponse<PaginatedResponse<Loan>>> {
    if (apiClient.isMockMode()) {
      return mockLoanService.getLoans(filters, page, pageSize);
    }
    
    return apiClient.get<PaginatedResponse<Loan>>('/loans', {
      params: { ...filters, page, pageSize } as any
    });
  }

  async getLoanById(id: string): Promise<ApiResponse<Loan>> {
    if (apiClient.isMockMode()) {
      return mockLoanService.getLoanById(id);
    }
    
    return apiClient.get<Loan>(`/loans/${id}`);
  }

  async applyForLoan(data: CreateLoanData): Promise<ApiResponse<Loan>> {
    if (apiClient.isMockMode()) {
      return mockLoanService.applyForLoan(data);
    }
    
    return apiClient.post<Loan>('/loans', data);
  }

  async approveLoan(loanId: string): Promise<ApiResponse<Loan>> {
    if (apiClient.isMockMode()) {
      return mockLoanService.approveLoan(loanId);
    }
    
    return apiClient.post<Loan>(`/loans/${loanId}/approve`);
  }

  async rejectLoan(loanId: string, reason?: string): Promise<ApiResponse<Loan>> {
    if (apiClient.isMockMode()) {
      return mockLoanService.rejectLoan(loanId, reason);
    }
    
    return apiClient.post<Loan>(`/loans/${loanId}/reject`, { reason });
  }

  async disburseLoan(loanId: string): Promise<ApiResponse<Loan>> {
    if (apiClient.isMockMode()) {
      return mockLoanService.disburseLoan(loanId);
    }
    
    return apiClient.post<Loan>(`/loans/${loanId}/disburse`);
  }

  async makeRepayment(data: LoanRepaymentData): Promise<ApiResponse<any>> {
    if (apiClient.isMockMode()) {
      return mockLoanService.makeRepayment(data);
    }
    
    return apiClient.post<any>(`/loans/${data.loanId}/repayments`, data);
  }

  async getMyLoans(
    chamaId?: string,
    page: number = 1,
    pageSize: number = 20
  ): Promise<ApiResponse<PaginatedResponse<Loan>>> {
    if (apiClient.isMockMode()) {
      return mockLoanService.getMyLoans(chamaId, page, pageSize);
    }
    
    return apiClient.get<PaginatedResponse<Loan>>('/loans/me', {
      params: { chamaId, page, pageSize } as any
    });
  }

  async calculateLoanRepayment(amount: number, interestRate: number, duration: number): Promise<ApiResponse<any>> {
    if (apiClient.isMockMode()) {
      return mockLoanService.calculateLoanRepayment(amount, interestRate, duration);
    }
    
    return apiClient.get<any>('/loans/calculate', {
      params: { amount, interestRate, duration }
    });
  }
}

export const loanService = new LoanService();
export default loanService;
