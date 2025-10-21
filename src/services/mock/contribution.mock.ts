import { Contribution, ApiResponse, PaginatedResponse } from '@/types';
import { sleep, generateId } from '@/lib/utils';
import { CreateContributionData, ContributionFilters } from '../contribution.service';

const MOCK_CONTRIBUTIONS: Contribution[] = [
  {
    id: '1',
    chamaId: '1',
    memberId: '1',
    amount: 5000,
    type: 'regular',
    status: 'completed',
    paymentMethod: 'mpesa',
    transactionId: 'QWX123456',
    createdAt: '2024-10-15T10:00:00Z',
    updatedAt: '2024-10-15T10:05:00Z',
  },
  {
    id: '2',
    chamaId: '1',
    memberId: '1',
    amount: 500,
    type: 'fine',
    status: 'completed',
    paymentMethod: 'mpesa',
    description: 'Late payment fine',
    createdAt: '2024-10-10T14:30:00Z',
    updatedAt: '2024-10-10T14:35:00Z',
  },
];

class MockContributionService {
  async getContributions(
    filters?: ContributionFilters,
    page: number = 1,
    pageSize: number = 20
  ): Promise<ApiResponse<PaginatedResponse<Contribution>>> {
    await sleep(700);

    let filtered = [...MOCK_CONTRIBUTIONS];

    if (filters) {
      if (filters.chamaId) filtered = filtered.filter((c) => c.chamaId === filters.chamaId);
      if (filters.memberId) filtered = filtered.filter((c) => c.memberId === filters.memberId);
      if (filters.status) filtered = filtered.filter((c) => c.status === filters.status);
      if (filters.type) filtered = filtered.filter((c) => c.type === filters.type);
    }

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

  async getContributionById(id: string): Promise<ApiResponse<Contribution>> {
    await sleep(500);

    const contribution = MOCK_CONTRIBUTIONS.find((c) => c.id === id);

    if (!contribution) {
      return {
        success: false,
        error: {
          message: 'Contribution not found',
          code: 'NOT_FOUND',
        },
      };
    }

    return {
      success: true,
      data: contribution,
    };
  }

  async createContribution(data: CreateContributionData): Promise<ApiResponse<Contribution>> {
    await sleep(1000);

    const newContribution: Contribution = {
      id: generateId(),
      chamaId: data.chamaId,
      memberId: '1',
      amount: data.amount,
      type: data.type,
      status: 'pending',
      paymentMethod: 'mpesa',
      description: data.description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    MOCK_CONTRIBUTIONS.push(newContribution);

    return {
      success: true,
      data: newContribution,
    };
  }

  async getMyContributions(
    chamaId?: string,
    page: number = 1,
    pageSize: number = 20
  ): Promise<ApiResponse<PaginatedResponse<Contribution>>> {
    await sleep(600);

    let filtered = MOCK_CONTRIBUTIONS.filter((c) => c.memberId === '1');

    if (chamaId) {
      filtered = filtered.filter((c) => c.chamaId === chamaId);
    }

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

  async getPendingContributions(chamaId: string): Promise<ApiResponse<Contribution[]>> {
    await sleep(500);

    const pending = MOCK_CONTRIBUTIONS.filter(
      (c) => c.chamaId === chamaId && c.status === 'pending'
    );

    return {
      success: true,
      data: pending,
    };
  }

  async getContributionStats(chamaId: string, period?: 'week' | 'month' | 'year'): Promise<ApiResponse<any>> {
    await sleep(800);

    return {
      success: true,
      data: {
        totalAmount: 85000,
        totalContributions: 17,
        averageContribution: 5000,
        period: period || 'month',
        trends: [
          { label: 'Week 1', value: 20000 },
          { label: 'Week 2', value: 22000 },
          { label: 'Week 3', value: 21000 },
          { label: 'Week 4', value: 22000 },
        ],
      },
    };
  }
}

export const mockContributionService = new MockContributionService();
