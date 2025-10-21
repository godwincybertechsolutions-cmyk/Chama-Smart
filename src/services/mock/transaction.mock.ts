import { Transaction, ApiResponse, PaginatedResponse } from '@/types';
import { sleep, generateId } from '@/lib/utils';
import { TransactionFilters } from '../transaction.service';

const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: '1',
    chamaId: '1',
    memberId: '1',
    type: 'contribution',
    amount: 5000,
    balance: 45000,
    description: 'Monthly contribution - October 2024',
    status: 'completed',
    createdAt: '2024-10-15T10:00:00Z',
  },
  {
    id: '2',
    chamaId: '1',
    memberId: '1',
    type: 'fine',
    amount: 500,
    balance: 44500,
    description: 'Late payment fine',
    status: 'completed',
    createdAt: '2024-10-10T14:30:00Z',
  },
  {
    id: '3',
    chamaId: '1',
    memberId: '1',
    type: 'loan_disbursement',
    amount: 50000,
    balance: -5500,
    description: 'Loan disbursed for business expansion',
    status: 'completed',
    createdAt: '2024-06-01T09:00:00Z',
  },
  {
    id: '4',
    chamaId: '1',
    memberId: '1',
    type: 'loan_repayment',
    amount: 8750,
    balance: 3250,
    description: 'Loan repayment - Month 3',
    status: 'completed',
    createdAt: '2024-09-01T11:00:00Z',
  },
  {
    id: '5',
    chamaId: '1',
    memberId: '2',
    type: 'contribution',
    amount: 5000,
    balance: 35000,
    description: 'Monthly contribution - October 2024',
    status: 'completed',
    createdAt: '2024-10-14T08:30:00Z',
  },
];

class MockTransactionService {
  async getTransactions(
    filters?: TransactionFilters,
    page: number = 1,
    pageSize: number = 20
  ): Promise<ApiResponse<PaginatedResponse<Transaction>>> {
    await sleep(800);

    let filtered = [...MOCK_TRANSACTIONS];

    if (filters) {
      if (filters.chamaId) filtered = filtered.filter((t) => t.chamaId === filters.chamaId);
      if (filters.memberId) filtered = filtered.filter((t) => t.memberId === filters.memberId);
      if (filters.type) filtered = filtered.filter((t) => t.type === filters.type);
      if (filters.status) filtered = filtered.filter((t) => t.status === filters.status);
      if (filters.startDate) {
        filtered = filtered.filter((t) => new Date(t.createdAt) >= new Date(filters.startDate!));
      }
      if (filters.endDate) {
        filtered = filtered.filter((t) => new Date(t.createdAt) <= new Date(filters.endDate!));
      }
    }

    // Sort by date descending
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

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

  async getTransactionById(id: string): Promise<ApiResponse<Transaction>> {
    await sleep(500);

    const transaction = MOCK_TRANSACTIONS.find((t) => t.id === id);

    if (!transaction) {
      return {
        success: false,
        error: {
          message: 'Transaction not found',
          code: 'NOT_FOUND',
        },
      };
    }

    return {
      success: true,
      data: transaction,
    };
  }

  async exportTransactions(
    filters?: TransactionFilters,
    format: 'csv' | 'pdf' = 'csv'
  ): Promise<ApiResponse<Blob>> {
    await sleep(1500);

    let filtered = [...MOCK_TRANSACTIONS];

    if (filters) {
      if (filters.chamaId) filtered = filtered.filter((t) => t.chamaId === filters.chamaId);
      if (filters.memberId) filtered = filtered.filter((t) => t.memberId === filters.memberId);
      if (filters.type) filtered = filtered.filter((t) => t.type === filters.type);
      if (filters.status) filtered = filtered.filter((t) => t.status === filters.status);
    }

    // Create CSV content
    const headers = ['ID', 'Date', 'Type', 'Amount', 'Balance', 'Description', 'Status'];
    const rows = filtered.map((t) => [
      t.id,
      new Date(t.createdAt).toLocaleString(),
      t.type,
      t.amount.toString(),
      t.balance.toString(),
      t.description,
      t.status,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });

    return {
      success: true,
      data: blob,
    };
  }

  async getRecentTransactions(chamaId: string, limit: number = 10): Promise<ApiResponse<Transaction[]>> {
    await sleep(600);

    const filtered = MOCK_TRANSACTIONS.filter((t) => t.chamaId === chamaId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);

    return {
      success: true,
      data: filtered,
    };
  }

  // Helper to add a new transaction (for testing)
  addTransaction(transaction: Omit<Transaction, 'id'>): Transaction {
    const newTransaction: Transaction = {
      id: generateId(),
      ...transaction,
    };

    MOCK_TRANSACTIONS.push(newTransaction);
    return newTransaction;
  }
}

export const mockTransactionService = new MockTransactionService();
