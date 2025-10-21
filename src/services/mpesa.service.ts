import apiClient from '@/lib/api-client';
import { MpesaPayment, ApiResponse } from '@/types';
import { mockMpesaService } from './mock/mpesa.mock';

export interface MpesaSTKPushData {
  phoneNumber: string;
  amount: number;
  accountReference: string;
  transactionDesc: string;
}

export interface MpesaStatusQuery {
  checkoutRequestID: string;
}

class MpesaService {
  async initiateSTKPush(data: MpesaSTKPushData): Promise<ApiResponse<MpesaPayment>> {
    if (apiClient.isMockMode()) {
      return mockMpesaService.initiateSTKPush(data);
    }
    
    return apiClient.post<MpesaPayment>('/mpesa/stk-push', data);
  }

  async checkPaymentStatus(checkoutRequestID: string): Promise<ApiResponse<MpesaPayment>> {
    if (apiClient.isMockMode()) {
      return mockMpesaService.checkPaymentStatus(checkoutRequestID);
    }
    
    return apiClient.get<MpesaPayment>(`/mpesa/status/${checkoutRequestID}`);
  }

  async getPaymentHistory(
    page: number = 1,
    pageSize: number = 20
  ): Promise<ApiResponse<any>> {
    if (apiClient.isMockMode()) {
      return mockMpesaService.getPaymentHistory(page, pageSize);
    }
    
    return apiClient.get<any>('/mpesa/history', {
      params: { page, pageSize }
    });
  }

  async cancelPayment(checkoutRequestID: string): Promise<ApiResponse<void>> {
    if (apiClient.isMockMode()) {
      return mockMpesaService.cancelPayment(checkoutRequestID);
    }
    
    return apiClient.post<void>(`/mpesa/cancel/${checkoutRequestID}`);
  }

  // Polling helper for payment status
  async pollPaymentStatus(
    checkoutRequestID: string,
    maxAttempts: number = 30,
    intervalMs: number = 2000
  ): Promise<ApiResponse<MpesaPayment>> {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const response = await this.checkPaymentStatus(checkoutRequestID);
      
      if (!response.success) {
        return response;
      }
      
      const payment = response.data;
      
      if (payment?.status === 'success' || payment?.status === 'failed' || payment?.status === 'cancelled') {
        return response;
      }
      
      // Wait before next attempt
      await new Promise(resolve => setTimeout(resolve, intervalMs));
    }
    
    return {
      success: false,
      error: {
        message: 'Payment status check timeout',
        code: 'TIMEOUT',
      },
    };
  }
}

export const mpesaService = new MpesaService();
export default mpesaService;
