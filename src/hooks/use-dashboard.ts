import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '@/services';

// Query Keys
export const dashboardKeys = {
  all: ['dashboard'] as const,
  stats: (chamaId: string) => [...dashboardKeys.all, 'stats', chamaId] as const,
  contributionTrends: (chamaId: string, period?: string) => 
    [...dashboardKeys.all, 'contribution-trends', chamaId, period] as const,
  loanStats: (chamaId: string) => [...dashboardKeys.all, 'loan-stats', chamaId] as const,
  memberStats: (chamaId: string) => [...dashboardKeys.all, 'member-stats', chamaId] as const,
  cashflow: (chamaId: string, period?: string) => 
    [...dashboardKeys.all, 'cashflow', chamaId, period] as const,
};

// Hooks
export function useDashboardStats(chamaId: string, enabled: boolean = true) {
  return useQuery({
    queryKey: dashboardKeys.stats(chamaId),
    queryFn: async () => {
      const response = await dashboardService.getStats(chamaId);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    enabled: enabled && !!chamaId,
  });
}

export function useContributionTrends(
  chamaId: string,
  period: 'week' | 'month' | 'year' = 'month',
  enabled: boolean = true
) {
  return useQuery({
    queryKey: dashboardKeys.contributionTrends(chamaId, period),
    queryFn: async () => {
      const response = await dashboardService.getContributionTrends(chamaId, period);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    enabled: enabled && !!chamaId,
  });
}

export function useLoanStats(chamaId: string, enabled: boolean = true) {
  return useQuery({
    queryKey: dashboardKeys.loanStats(chamaId),
    queryFn: async () => {
      const response = await dashboardService.getLoanStats(chamaId);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    enabled: enabled && !!chamaId,
  });
}

export function useMemberStats(chamaId: string, enabled: boolean = true) {
  return useQuery({
    queryKey: dashboardKeys.memberStats(chamaId),
    queryFn: async () => {
      const response = await dashboardService.getMemberStats(chamaId);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    enabled: enabled && !!chamaId,
  });
}

export function useCashflowChart(
  chamaId: string,
  period: 'week' | 'month' | 'year' = 'month',
  enabled: boolean = true
) {
  return useQuery({
    queryKey: dashboardKeys.cashflow(chamaId, period),
    queryFn: async () => {
      const response = await dashboardService.getCashflowChart(chamaId, period);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    enabled: enabled && !!chamaId,
  });
}
