import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authService, LoginCredentials, SignupData } from '@/services';
import { User } from '@/types';

// Query Keys
export const authKeys = {
  all: ['auth'] as const,
  currentUser: () => [...authKeys.all, 'current-user'] as const,
};

// Hooks
export function useCurrentUser() {
  return useQuery({
    queryKey: authKeys.currentUser(),
    queryFn: async () => {
      const response = await authService.getCurrentUser();
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    enabled: authService.isAuthenticated(),
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const response = await authService.login(credentials);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    onSuccess: (data) => {
      authService.saveAuthData(data.token, data.user, data.refreshToken);
      queryClient.setQueryData(authKeys.currentUser(), data.user);
    },
  });
}

export function useSignup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: SignupData) => {
      const response = await authService.signup(data);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    onSuccess: (data) => {
      authService.saveAuthData(data.token, data.user, data.refreshToken);
      queryClient.setQueryData(authKeys.currentUser(), data.user);
    },
  });
}

export function useRequestOTP() {
  return useMutation({
    mutationFn: async (phone: string) => {
      const response = await authService.requestOTP(phone);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
  });
}

export function useVerifyOTP() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ phone, otp }: { phone: string; otp: string }) => {
      const response = await authService.verifyOTP(phone, otp);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    onSuccess: (data) => {
      authService.saveAuthData(data.token, data.user, data.refreshToken);
      queryClient.setQueryData(authKeys.currentUser(), data.user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await authService.logout();
      if (!response.success) throw new Error(response.error?.message);
    },
    onSuccess: () => {
      authService.clearAuthData();
      queryClient.clear();
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<User>) => {
      const response = await authService.updateProfile(data);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(authKeys.currentUser(), data);
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async ({ oldPassword, newPassword }: { oldPassword: string; newPassword: string }) => {
      const response = await authService.changePassword(oldPassword, newPassword);
      if (!response.success) throw new Error(response.error?.message);
    },
  });
}
