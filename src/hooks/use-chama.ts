import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { chamaService, CreateChamaData, UpdateChamaData, InviteMemberData } from '@/services';

// Query Keys
export const chamaKeys = {
  all: ['chamas'] as const,
  lists: () => [...chamaKeys.all, 'list'] as const,
  list: (page: number, pageSize: number) => [...chamaKeys.lists(), page, pageSize] as const,
  details: () => [...chamaKeys.all, 'detail'] as const,
  detail: (id: string) => [...chamaKeys.details(), id] as const,
  members: (chamaId: string) => [...chamaKeys.detail(chamaId), 'members'] as const,
  rules: (chamaId: string) => [...chamaKeys.detail(chamaId), 'rules'] as const,
};

// Hooks
export function useChamas(page: number = 1, pageSize: number = 10) {
  return useQuery({
    queryKey: chamaKeys.list(page, pageSize),
    queryFn: async () => {
      const response = await chamaService.getChamas(page, pageSize);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
  });
}

export function useChamaById(id: string, enabled: boolean = true) {
  return useQuery({
    queryKey: chamaKeys.detail(id),
    queryFn: async () => {
      const response = await chamaService.getChamaById(id);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    enabled,
  });
}

export function useCreateChama() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateChamaData) => {
      const response = await chamaService.createChama(data);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chamaKeys.lists() });
    },
  });
}

export function useUpdateChama(chamaId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateChamaData) => {
      const response = await chamaService.updateChama(chamaId, data);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chamaKeys.detail(chamaId) });
      queryClient.invalidateQueries({ queryKey: chamaKeys.lists() });
    },
  });
}

export function useDeleteChama() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (chamaId: string) => {
      const response = await chamaService.deleteChama(chamaId);
      if (!response.success) throw new Error(response.error?.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chamaKeys.lists() });
    },
  });
}

export function useChamaMembers(chamaId: string, page: number = 1, pageSize: number = 20) {
  return useQuery({
    queryKey: [...chamaKeys.members(chamaId), page, pageSize],
    queryFn: async () => {
      const response = await chamaService.getMembers(chamaId, page, pageSize);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
  });
}

export function useInviteMember(chamaId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: InviteMemberData) => {
      const response = await chamaService.inviteMember(chamaId, data);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chamaKeys.members(chamaId) });
    },
  });
}

export function useRemoveMember(chamaId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (memberId: string) => {
      const response = await chamaService.removeMember(chamaId, memberId);
      if (!response.success) throw new Error(response.error?.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chamaKeys.members(chamaId) });
    },
  });
}

export function useUpdateMemberRole(chamaId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ memberId, role }: { memberId: string; role: 'member' | 'treasurer' | 'admin' }) => {
      const response = await chamaService.updateMemberRole(chamaId, memberId, role);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chamaKeys.members(chamaId) });
    },
  });
}

export function useJoinChama() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (inviteCode: string) => {
      const response = await chamaService.joinChama(inviteCode);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chamaKeys.lists() });
    },
  });
}

export function useChamaRules(chamaId: string) {
  return useQuery({
    queryKey: chamaKeys.rules(chamaId),
    queryFn: async () => {
      const response = await chamaService.getChamaRules(chamaId);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
  });
}

export function useUpdateChamaRules(chamaId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (rules: any) => {
      const response = await chamaService.updateChamaRules(chamaId, rules);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chamaKeys.rules(chamaId) });
    },
  });
}
