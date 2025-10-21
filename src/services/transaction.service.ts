import apiClient from '@/lib/api-client';
import { Transaction, ApiResponse, PaginatedResponse } from '@/types';
import { mockTransactionService } from './mock/transaction.mock';

export interface TransactionFilters {
  chamaId?: string;
  memberId?: string;
  type?: 'contribution' | 'loan_disbursement' | 'loan_repayment' | 'fine' | 'payout';
  status?: 'completed' | 'pending' | 'failed';
  startDate?: string;
  endDate?: string;
}

class TransactionService {
  async getTransactions(
    filters?: TransactionFilters,
    page: number = 1,
    pageSize: number = 20
  ): Promise<ApiResponse<PaginatedResponse<Transaction>>> {
    if (apiClient.isMockMode()) {
      return mockTransactionService.getTransactions(filters, page, pageSize);
    }
    
    return apiClient.get<PaginatedResponse<Transaction>>('/transactions', {
      params: { ...filters, page, pageSize } as any
    });
  }

  async getTransactionById(id: string): Promise<ApiResponse<Transaction>> {
    if (apiClient.isMockMode()) {
      return mockTransactionService.getTransactionById(id);
    }
    
    return apiClient.get<Transaction>(`/transactions/${id}`);
  }

  async exportTransactions(
    filters?: TransactionFilters,
    format: 'csv' | 'pdf' = 'csv'
  ): Promise<ApiResponse<Blob>> {
    if (apiClient.isMockMode()) {
      return mockTransactionService.exportTransactions(filters, format);
    }
    
    const response = await fetch(
      apiClient['buildURL']('/transactions/export', { ...filters, format } as any)
    );
    
    if (!response.ok) {
      return {
        success: false,
        error: {
          message: 'Failed to export transactions',
          code: String(response.status),
        },
      };
    }
    
    const blob = await response.blob();
    return {
      success: true,
      data: blob,
    };
  }

  async getRecentTransactions(chamaId: string, limit: number = 10): Promise<ApiResponse<Transaction[]>> {
    if (apiClient.isMockMode()) {
      return mockTransactionService.getRecentTransactions(chamaId, limit);
    }
    
    return apiClient.get<Transaction[]>('/transactions/recent', {
      params: { chamaId, limit }
    });
  }
}

export const transactionService = new TransactionService();
export default transactionService;
