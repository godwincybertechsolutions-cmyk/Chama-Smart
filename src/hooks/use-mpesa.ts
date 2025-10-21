import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { mpesaService, MpesaSTKPushData } from '@/services';
import { useState } from 'react';

// Query Keys
export const mpesaKeys = {
  all: ['mpesa'] as const,
  payments: () => [...mpesaKeys.all, 'payments'] as const,
  payment: (checkoutRequestID: string) => [...mpesaKeys.all, 'payment', checkoutRequestID] as const,
  history: () => [...mpesaKeys.all, 'history'] as const,
};

// Hooks
export function useInitiateSTKPush() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: MpesaSTKPushData) => {
      const response = await mpesaService.initiateSTKPush(data);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: mpesaKeys.history() });
    },
  });
}

export function usePaymentStatus(checkoutRequestID: string, enabled: boolean = true) {
  return useQuery({
    queryKey: mpesaKeys.payment(checkoutRequestID),
    queryFn: async () => {
      const response = await mpesaService.checkPaymentStatus(checkoutRequestID);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
    enabled: enabled && !!checkoutRequestID,
    refetchInterval: (query) => {
      const data = query.state.data;
      // Stop polling if payment is completed, failed, or cancelled
      if (data && (data.status === 'success' || data.status === 'failed' || data.status === 'cancelled')) {
        return false;
      }
      // Poll every 2 seconds while pending
      return 2000;
    },
  });
}

export function usePaymentHistory(page: number = 1, pageSize: number = 20) {
  return useQuery({
    queryKey: [...mpesaKeys.history(), page, pageSize],
    queryFn: async () => {
      const response = await mpesaService.getPaymentHistory(page, pageSize);
      if (!response.success) throw new Error(response.error?.message);
      return response.data!;
    },
  });
}

export function useCancelPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (checkoutRequestID: string) => {
      const response = await mpesaService.cancelPayment(checkoutRequestID);
      if (!response.success) throw new Error(response.error?.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: mpesaKeys.history() });
    },
  });
}

// Custom hook for complete MPesa payment flow
export function useMpesaPayment() {
  const [checkoutRequestID, setCheckoutRequestID] = useState<string | null>(null);
  const initiate = useInitiateSTKPush();
  const { data: paymentStatus, isLoading: isPolling } = usePaymentStatus(
    checkoutRequestID || '',
    !!checkoutRequestID
  );

  const initiatePayment = async (data: MpesaSTKPushData) => {
    const result = await initiate.mutateAsync(data);
    setCheckoutRequestID(result.checkoutRequestID || null);
    return result;
  };

  const reset = () => {
    setCheckoutRequestID(null);
  };

  return {
    initiatePayment,
    paymentStatus,
    isInitiating: initiate.isPending,
    isPolling,
    isComplete: paymentStatus?.status === 'success' || paymentStatus?.status === 'failed' || paymentStatus?.status === 'cancelled',
    reset,
  };
}
