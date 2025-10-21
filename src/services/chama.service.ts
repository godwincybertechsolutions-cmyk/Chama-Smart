import apiClient from '@/lib/api-client';
import { Chama, Member, ApiResponse, PaginatedResponse, ChamaRules } from '@/types';
import { mockChamaService } from './mock/chama.mock';

export interface CreateChamaData {
  name: string;
  description: string;
  contributionAmount: number;
  contributionFrequency: 'weekly' | 'monthly' | 'quarterly';
  rules?: Partial<ChamaRules>;
}

export interface UpdateChamaData {
  name?: string;
  description?: string;
  contributionAmount?: number;
  contributionFrequency?: 'weekly' | 'monthly' | 'quarterly';
  rules?: Partial<ChamaRules>;
}

export interface InviteMemberData {
  email?: string;
  phone?: string;
  role?: 'member' | 'treasurer';
}

class ChamaService {
  async getChamas(page: number = 1, pageSize: number = 10): Promise<ApiResponse<PaginatedResponse<Chama>>> {
    if (apiClient.isMockMode()) {
      return mockChamaService.getChamas(page, pageSize);
    }
    
    return apiClient.get<PaginatedResponse<Chama>>('/chamas', { 
      params: { page, pageSize } 
    });
  }

  async getChamaById(id: string): Promise<ApiResponse<Chama>> {
    if (apiClient.isMockMode()) {
      return mockChamaService.getChamaById(id);
    }
    
    return apiClient.get<Chama>(`/chamas/${id}`);
  }

  async createChama(data: CreateChamaData): Promise<ApiResponse<Chama>> {
    if (apiClient.isMockMode()) {
      return mockChamaService.createChama(data);
    }
    
    return apiClient.post<Chama>('/chamas', data);
  }

  async updateChama(id: string, data: UpdateChamaData): Promise<ApiResponse<Chama>> {
    if (apiClient.isMockMode()) {
      return mockChamaService.updateChama(id, data);
    }
    
    return apiClient.patch<Chama>(`/chamas/${id}`, data);
  }

  async deleteChama(id: string): Promise<ApiResponse<void>> {
    if (apiClient.isMockMode()) {
      return mockChamaService.deleteChama(id);
    }
    
    return apiClient.delete<void>(`/chamas/${id}`);
  }

  async getMembers(chamaId: string, page: number = 1, pageSize: number = 20): Promise<ApiResponse<PaginatedResponse<Member>>> {
    if (apiClient.isMockMode()) {
      return mockChamaService.getMembers(chamaId, page, pageSize);
    }
    
    return apiClient.get<PaginatedResponse<Member>>(`/chamas/${chamaId}/members`, {
      params: { page, pageSize }
    });
  }

  async inviteMember(chamaId: string, data: InviteMemberData): Promise<ApiResponse<Member>> {
    if (apiClient.isMockMode()) {
      return mockChamaService.inviteMember(chamaId, data);
    }
    
    return apiClient.post<Member>(`/chamas/${chamaId}/members/invite`, data);
  }

  async removeMember(chamaId: string, memberId: string): Promise<ApiResponse<void>> {
    if (apiClient.isMockMode()) {
      return mockChamaService.removeMember(chamaId, memberId);
    }
    
    return apiClient.delete<void>(`/chamas/${chamaId}/members/${memberId}`);
  }

  async updateMemberRole(chamaId: string, memberId: string, role: 'member' | 'treasurer' | 'admin'): Promise<ApiResponse<Member>> {
    if (apiClient.isMockMode()) {
      return mockChamaService.updateMemberRole(chamaId, memberId, role);
    }
    
    return apiClient.patch<Member>(`/chamas/${chamaId}/members/${memberId}/role`, { role });
  }

  async joinChama(inviteCode: string): Promise<ApiResponse<Member>> {
    if (apiClient.isMockMode()) {
      return mockChamaService.joinChama(inviteCode);
    }
    
    return apiClient.post<Member>('/chamas/join', { inviteCode });
  }

  async leaveChama(chamaId: string): Promise<ApiResponse<void>> {
    if (apiClient.isMockMode()) {
      return mockChamaService.leaveChama(chamaId);
    }
    
    return apiClient.post<void>(`/chamas/${chamaId}/leave`);
  }

  async getChamaRules(chamaId: string): Promise<ApiResponse<ChamaRules>> {
    if (apiClient.isMockMode()) {
      return mockChamaService.getChamaRules(chamaId);
    }
    
    return apiClient.get<ChamaRules>(`/chamas/${chamaId}/rules`);
  }

  async updateChamaRules(chamaId: string, rules: Partial<ChamaRules>): Promise<ApiResponse<ChamaRules>> {
    if (apiClient.isMockMode()) {
      return mockChamaService.updateChamaRules(chamaId, rules);
    }
    
    return apiClient.patch<ChamaRules>(`/chamas/${chamaId}/rules`, rules);
  }
}

export const chamaService = new ChamaService();
export default chamaService;
