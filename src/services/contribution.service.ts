import apiClient from '@/lib/api-client';
import { Contribution, ApiResponse, PaginatedResponse } from '@/types';
import { mockContributionService } from './mock/contribution.mock';

export interface CreateContributionData {
  chamaId: string;
  amount: number;
  type: 'regular' | 'fine' | 'special';
  description?: string;
}

export interface ContributionFilters {
  chamaId?: string;
  memberId?: string;
  status?: 'pending' | 'completed' | 'failed';
  type?: 'regular' | 'fine' | 'special';
  startDate?: string;
  endDate?: string;
}

class ContributionService {
  async getContributions(
    filters?: ContributionFilters,
    page: number = 1,
    pageSize: number = 20
  ): Promise<ApiResponse<PaginatedResponse<Contribution>>> {
    if (apiClient.isMockMode()) {
      return mockContributionService.getContributions(filters, page, pageSize);
    }
    
    return apiClient.get<PaginatedResponse<Contribution>>('/contributions', {
      params: { ...filters, page, pageSize } as any
    });
  }

  async getContributionById(id: string): Promise<ApiResponse<Contribution>> {
    if (apiClient.isMockMode()) {
      return mockContributionService.getContributionById(id);
    }
    
    return apiClient.get<Contribution>(`/contributions/${id}`);
  }

  async createContribution(data: CreateContributionData): Promise<ApiResponse<Contribution>> {
    if (apiClient.isMockMode()) {
      return mockContributionService.createContribution(data);
    }
    
    return apiClient.post<Contribution>('/contributions', data);
  }

  async getMyContributions(
    chamaId?: string,
    page: number = 1,
    pageSize: number = 20
  ): Promise<ApiResponse<PaginatedResponse<Contribution>>> {
    if (apiClient.isMockMode()) {
      return mockContributionService.getMyContributions(chamaId, page, pageSize);
    }
    
    return apiClient.get<PaginatedResponse<Contribution>>('/contributions/me', {
      params: { chamaId, page, pageSize } as any
    });
  }

  async getPendingContributions(chamaId: string): Promise<ApiResponse<Contribution[]>> {
    if (apiClient.isMockMode()) {
      return mockContributionService.getPendingContributions(chamaId);
    }
    
    return apiClient.get<Contribution[]>(`/contributions/pending`, {
      params: { chamaId }
    });
  }

  async getContributionStats(chamaId: string, period?: 'week' | 'month' | 'year'): Promise<ApiResponse<any>> {
    if (apiClient.isMockMode()) {
      return mockContributionService.getContributionStats(chamaId, period);
    }
    
    return apiClient.get<any>(`/contributions/stats`, {
      params: { chamaId, period } as any
    });
  }
}

export const contributionService = new ContributionService();
export default contributionService;
