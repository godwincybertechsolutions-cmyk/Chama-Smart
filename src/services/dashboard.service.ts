import apiClient from '@/lib/api-client';
import { DashboardStats, ChartData, ApiResponse } from '@/types';
import { mockDashboardService } from './mock/dashboard.mock';

class DashboardService {
  async getStats(chamaId: string): Promise<ApiResponse<DashboardStats>> {
    if (apiClient.isMockMode()) {
      return mockDashboardService.getStats(chamaId);
    }
    
    return apiClient.get<DashboardStats>(`/dashboard/stats/${chamaId}`);
  }

  async getContributionTrends(
    chamaId: string,
    period: 'week' | 'month' | 'year' = 'month'
  ): Promise<ApiResponse<ChartData[]>> {
    if (apiClient.isMockMode()) {
      return mockDashboardService.getContributionTrends(chamaId, period);
    }
    
    return apiClient.get<ChartData[]>(`/dashboard/contributions/trends`, {
      params: { chamaId, period }
    });
  }

  async getLoanStats(chamaId: string): Promise<ApiResponse<any>> {
    if (apiClient.isMockMode()) {
      return mockDashboardService.getLoanStats(chamaId);
    }
    
    return apiClient.get<any>(`/dashboard/loans/stats/${chamaId}`);
  }

  async getMemberStats(chamaId: string): Promise<ApiResponse<any>> {
    if (apiClient.isMockMode()) {
      return mockDashboardService.getMemberStats(chamaId);
    }
    
    return apiClient.get<any>(`/dashboard/members/stats/${chamaId}`);
  }

  async getCashflowChart(
    chamaId: string,
    period: 'week' | 'month' | 'year' = 'month'
  ): Promise<ApiResponse<ChartData[]>> {
    if (apiClient.isMockMode()) {
      return mockDashboardService.getCashflowChart(chamaId, period);
    }
    
    return apiClient.get<ChartData[]>(`/dashboard/cashflow`, {
      params: { chamaId, period }
    });
  }
}

export const dashboardService = new DashboardService();
export default dashboardService;
