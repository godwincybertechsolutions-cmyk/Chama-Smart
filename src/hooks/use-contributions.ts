import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { contributionService, CreateContributionData, ContributionFilters } from '@/services';

// Query Keys
export const contributionKeys = {
  all: ['contributions'] as const,
  lists: () => [...contributionKeys.all, 'list'] as const,
  list: (filters?: ContributionFilters, page?: number, pageSize?: number) => 
    [...contributionKeys.lists(), filters, page, pageSize] as const,
  details: () => [...contributionKeys.all, 'detail'] as const,
  detail: (id: string) => [...contributionKeys.details(), id] as const,
  myContributions: (chamaId?: string) => [...contributionKeys.all, 'my', chamaId] as const,
  pending: (chamaId: string) => [...contributionKeys.all, 'pending', chamaId] as const,
  stats: (chamaId: string, period?: string) => [...contributionKeys.all, 'stats', chamaId, period] as const,
};

// Hooks
export function useContributions(
  filters?: ContributionFilters,
  page: number = 1,
  pageSize: number = 20
) {
  return useQuery({
    queryKey: contributionKeys.list(filters, page, pageSize),
    queryFn: async () => {
      const response = await contributionService.getContributions(filters, page, pageSize);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
  });
}

export function useContributionById(id: string) {
  return useQuery({
    queryKey: contributionKeys.detail(id),
    queryFn: async () => {
      const response = await contributionService.getContributionById(id);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
  });
}

export function useCreateContribution() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateContributionData) => {
      const response = await contributionService.createContribution(data);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: contributionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: contributionKeys.all });
    },
  });
}

export function useMyContributions(chamaId?: string, page: number = 1, pageSize: number = 20) {
  return useQuery({
    queryKey: [...contributionKeys.myContributions(chamaId), page, pageSize],
    queryFn: async () => {
      const response = await contributionService.getMyContributions(chamaId, page, pageSize);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
  });
}

export function usePendingContributions(chamaId: string) {
  return useQuery({
    queryKey: contributionKeys.pending(chamaId),
    queryFn: async () => {
      const response = await contributionService.getPendingContributions(chamaId);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
  });
}

export function useContributionStats(chamaId: string, period?: 'week' | 'month' | 'year') {
  return useQuery({
    queryKey: contributionKeys.stats(chamaId, period),
    queryFn: async () => {
      const response = await contributionService.getContributionStats(chamaId, period);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
  });
}
