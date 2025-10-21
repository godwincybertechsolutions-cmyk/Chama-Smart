import { useQuery, useMutation } from '@tanstack/react-query';
import { transactionService, TransactionFilters } from '@/services';

// Query Keys
export const transactionKeys = {
  all: ['transactions'] as const,
  lists: () => [...transactionKeys.all, 'list'] as const,
  list: (filters?: TransactionFilters, page?: number, pageSize?: number) => 
    [...transactionKeys.lists(), filters, page, pageSize] as const,
  details: () => [...transactionKeys.all, 'detail'] as const,
  detail: (id: string) => [...transactionKeys.details(), id] as const,
  recent: (chamaId: string, limit?: number) => 
    [...transactionKeys.all, 'recent', chamaId, limit] as const,
};

// Hooks
export function useTransactions(
  filters?: TransactionFilters,
  page: number = 1,
  pageSize: number = 20
) {
  return useQuery({
    queryKey: transactionKeys.list(filters, page, pageSize),
    queryFn: async () => {
      const response = await transactionService.getTransactions(filters, page, pageSize);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
  });
}

export function useTransactionById(id: string) {
  return useQuery({
    queryKey: transactionKeys.detail(id),
    queryFn: async () => {
      const response = await transactionService.getTransactionById(id);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
  });
}

export function useRecentTransactions(chamaId: string, limit: number = 10) {
  return useQuery({
    queryKey: transactionKeys.recent(chamaId, limit),
    queryFn: async () => {
      const response = await transactionService.getRecentTransactions(chamaId, limit);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    enabled: !!chamaId,
  });
}

export function useExportTransactions() {
  return useMutation({
    mutationFn: async ({ filters, format }: { filters?: TransactionFilters; format?: 'csv' | 'pdf' }) => {
      const response = await transactionService.exportTransactions(filters, format);
      if (!response.success) throw new Error(response.error?.message);
      
      // Create download link
      const blob = response.data!;
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `transactions-${new Date().toISOString().split('T')[0]}.${format || 'csv'}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      return response.data!;
    },
  });
}
