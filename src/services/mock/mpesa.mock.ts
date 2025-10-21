import { MpesaPayment, ApiResponse } from '@/types';
import { sleep, generateId, formatPhoneNumber } from '@/lib/utils';
import { MpesaSTKPushData } from '../mpesa.service';

const MOCK_PAYMENTS: MpesaPayment[] = [
  {
    id: '1',
    phoneNumber: '254712345678',
    amount: 5000,
    accountReference: 'CONTRIB_001',
    transactionDesc: 'Monthly contribution',
    merchantRequestID: 'MR_12345',
    checkoutRequestID: 'CR_12345',
    resultCode: '0',
    resultDesc: 'The service request is processed successfully',
    mpesaReceiptNumber: 'QWX123456',
    status: 'success',
    createdAt: '2024-10-15T10:00:00Z',
    updatedAt: '2024-10-15T10:05:00Z',
  },
];

class MockMpesaService {
  private pendingPayments: Map<string, MpesaPayment> = new Map();

  async initiateSTKPush(data: MpesaSTKPushData): Promise<ApiResponse<MpesaPayment>> {
    await sleep(1500);

    const checkoutRequestID = 'CR_' + generateId();
    const merchantRequestID = 'MR_' + generateId();

    const payment: MpesaPayment = {
      id: generateId(),
      phoneNumber: formatPhoneNumber(data.phoneNumber),
      amount: data.amount,
      accountReference: data.accountReference,
      transactionDesc: data.transactionDesc,
      merchantRequestID,
      checkoutRequestID,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MOCK_PAYMENTS.push(payment);
    this.pendingPayments.set(checkoutRequestID, payment);

    // Simulate async payment processing (60% success rate)
    setTimeout(() => {
      this.simulatePaymentCompletion(checkoutRequestID);
    }, 5000);

    return {
      success: true,
      data: payment,
      message: 'STK Push initiated successfully. Please check your phone.',
    };
  }

  private simulatePaymentCompletion(checkoutRequestID: string): void {
    const payment = this.pendingPayments.get(checkoutRequestID);
    if (!payment) return;

    // 80% success rate, 20% failure rate
    const isSuccess = Math.random() > 0.2;

    if (isSuccess) {
      payment.status = 'success';
      payment.resultCode = '0';
      payment.resultDesc = 'The service request is processed successfully';
      payment.mpesaReceiptNumber = 'QWX' + Math.random().toString(36).substring(2, 8).toUpperCase();
    } else {
      payment.status = 'failed';
      payment.resultCode = '1032';
      payment.resultDesc = 'Request cancelled by user';
    }

    payment.updatedAt = new Date().toISOString();
    this.pendingPayments.delete(checkoutRequestID);
  }

  async checkPaymentStatus(checkoutRequestID: string): Promise<ApiResponse<MpesaPayment>> {
    await sleep(600);

    const payment = MOCK_PAYMENTS.find((p) => p.checkoutRequestID === checkoutRequestID) ||
                    this.pendingPayments.get(checkoutRequestID);

    if (!payment) {
      return {
        success: false,
        error: {
          message: 'Payment not found',
          code: 'NOT_FOUND',
        },
      };
    }

    return {
      success: true,
      data: payment,
    };
  }

  async getPaymentHistory(page: number = 1, pageSize: number = 20): Promise<ApiResponse<any>> {
    await sleep(700);

    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const data = MOCK_PAYMENTS.slice(start, end);

    return {
      success: true,
      data: {
        data,
        total: MOCK_PAYMENTS.length,
        page,
        pageSize,
        totalPages: Math.ceil(MOCK_PAYMENTS.length / pageSize),
      },
    };
  }

  async cancelPayment(checkoutRequestID: string): Promise<ApiResponse<void>> {
    await sleep(800);

    const payment = this.pendingPayments.get(checkoutRequestID);

    if (!payment) {
      return {
        success: false,
        error: {
          message: 'Payment not found or already processed',
          code: 'NOT_FOUND',
        },
      };
    }

    payment.status = 'cancelled';
    payment.resultCode = '1037';
    payment.resultDesc = 'Request cancelled by user';
    payment.updatedAt = new Date().toISOString();

    this.pendingPayments.delete(checkoutRequestID);

    return {
      success: true,
      data: undefined,
      message: 'Payment cancelled successfully',
    };
  }
}

export const mockMpesaService = new MockMpesaService();
