import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { loanService, CreateLoanData, LoanFilters, LoanRepaymentData } from '@/services';

// Query Keys
export const loanKeys = {
  all: ['loans'] as const,
  lists: () => [...loanKeys.all, 'list'] as const,
  list: (filters?: LoanFilters, page?: number, pageSize?: number) => 
    [...loanKeys.lists(), filters, page, pageSize] as const,
  details: () => [...loanKeys.all, 'detail'] as const,
  detail: (id: string) => [...loanKeys.details(), id] as const,
  myLoans: (chamaId?: string) => [...loanKeys.all, 'my', chamaId] as const,
  calculator: () => [...loanKeys.all, 'calculator'] as const,
};

// Hooks
export function useLoans(filters?: LoanFilters, page: number = 1, pageSize: number = 20) {
  return useQuery({
    queryKey: loanKeys.list(filters, page, pageSize),
    queryFn: async () => {
      const response = await loanService.getLoans(filters, page, pageSize);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
  });
}

export function useLoanById(id: string) {
  return useQuery({
    queryKey: loanKeys.detail(id),
    queryFn: async () => {
      const response = await loanService.getLoanById(id);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
  });
}

export function useApplyForLoan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateLoanData) => {
      const response = await loanService.applyForLoan(data);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: loanKeys.lists() });
    },
  });
}

export function useApproveLoan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (loanId: string) => {
      const response = await loanService.approveLoan(loanId);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: loanKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: loanKeys.lists() });
    },
  });
}

export function useRejectLoan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ loanId, reason }: { loanId: string; reason?: string }) => {
      const response = await loanService.rejectLoan(loanId, reason);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: loanKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: loanKeys.lists() });
    },
  });
}

export function useDisburseLoan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (loanId: string) => {
      const response = await loanService.disburseLoan(loanId);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: loanKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: loanKeys.lists() });
    },
  });
}

export function useMakeRepayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: LoanRepaymentData) => {
      const response = await loanService.makeRepayment(data);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: loanKeys.detail(data.loan.id) });
      queryClient.invalidateQueries({ queryKey: loanKeys.lists() });
    },
  });
}

export function useMyLoans(chamaId?: string, page: number = 1, pageSize: number = 20) {
  return useQuery({
    queryKey: [...loanKeys.myLoans(chamaId), page, pageSize],
    queryFn: async () => {
      const response = await loanService.getMyLoans(chamaId, page, pageSize);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
  });
}

export function useCalculateLoanRepayment(
  amount: number,
  interestRate: number,
  duration: number,
  enabled: boolean = true
) {
  return useQuery({
    queryKey: [...loanKeys.calculator(), amount, interestRate, duration],
    queryFn: async () => {
      const response = await loanService.calculateLoanRepayment(amount, interestRate, duration);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    enabled: enabled && amount > 0 && duration > 0,
  });
}
