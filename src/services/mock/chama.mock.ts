import { Chama, Member, ApiResponse, PaginatedResponse, ChamaRules } from '@/types';
import { sleep, generateId } from '@/lib/utils';
import { CreateChamaData, UpdateChamaData, InviteMemberData } from '../chama.service';

const MOCK_CHAMAS: Chama[] = [
  {
    id: '1',
    name: 'Savings Circle',
    description: 'Monthly savings for family development',
    members: 12,
    totalBalance: 250000,
    contributionAmount: 5000,
    contributionFrequency: 'monthly',
    nextContributionDate: '2024-11-15T00:00:00Z',
    createdAt: '2024-01-01T10:00:00Z',
    rules: {
      latePaymentFine: 500,
      minimumContribution: 5000,
      maximumLoanAmount: 100000,
      loanInterestRate: 5,
      membershipFee: 1000,
    },
  },
  {
    id: '2',
    name: 'Investment Group',
    description: 'Invest together for a better future',
    members: 8,
    totalBalance: 450000,
    contributionAmount: 10000,
    contributionFrequency: 'monthly',
    nextContributionDate: '2024-11-10T00:00:00Z',
    createdAt: '2024-02-15T10:00:00Z',
    rules: {
      latePaymentFine: 1000,
      minimumContribution: 10000,
      maximumLoanAmount: 200000,
      loanInterestRate: 4,
      membershipFee: 2000,
    },
  },
];

const MOCK_MEMBERS: Member[] = [
  {
    id: '1',
    userId: '1',
    chamaId: '1',
    user: {
      id: '1',
      email: 'john@example.com',
      phone: '254712345678',
      name: 'John Doe',
      role: 'admin',
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
    },
    role: 'admin',
    balance: 45000,
    totalContributions: 60000,
    totalLoans: 15000,
    outstandingLoan: 0,
    joinedAt: '2024-01-01T10:00:00Z',
    status: 'active',
  },
];

class MockChamaService {
  async getChamas(page: number = 1, pageSize: number = 10): Promise<ApiResponse<PaginatedResponse<Chama>>> {
    await sleep(800);

    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const data = MOCK_CHAMAS.slice(start, end);

    return {
      success: true,
      data: {
        data,
        total: MOCK_CHAMAS.length,
        page,
        pageSize,
        totalPages: Math.ceil(MOCK_CHAMAS.length / pageSize),
      },
    };
  }

  async getChamaById(id: string): Promise<ApiResponse<Chama>> {
    await sleep(500);

    const chama = MOCK_CHAMAS.find((c) => c.id === id);

    if (!chama) {
      return {
        success: false,
        error: {
          message: 'Chama not found',
          code: 'NOT_FOUND',
        },
      };
    }

    return {
      success: true,
      data: chama,
    };
  }

  async createChama(data: CreateChamaData): Promise<ApiResponse<Chama>> {
    await sleep(1000);

    const newChama: Chama = {
      id: generateId(),
      name: data.name,
      description: data.description,
      members: 1,
      totalBalance: 0,
      contributionAmount: data.contributionAmount,
      contributionFrequency: data.contributionFrequency,
      nextContributionDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
      rules: {
        latePaymentFine: data.rules?.latePaymentFine || 500,
        minimumContribution: data.rules?.minimumContribution || data.contributionAmount,
        maximumLoanAmount: data.rules?.maximumLoanAmount || data.contributionAmount * 20,
        loanInterestRate: data.rules?.loanInterestRate || 5,
        membershipFee: data.rules?.membershipFee || 1000,
      },
    };

    MOCK_CHAMAS.push(newChama);

    return {
      success: true,
      data: newChama,
    };
  }

  async updateChama(id: string, data: UpdateChamaData): Promise<ApiResponse<Chama>> {
    await sleep(800);

    const index = MOCK_CHAMAS.findIndex((c) => c.id === id);

    if (index === -1) {
      return {
        success: false,
        error: {
          message: 'Chama not found',
          code: 'NOT_FOUND',
        },
      };
    }

    const currentChama = MOCK_CHAMAS[index];
    MOCK_CHAMAS[index] = {
      ...currentChama,
      name: data.name ?? currentChama.name,
      description: data.description ?? currentChama.description,
      contributionAmount: data.contributionAmount ?? currentChama.contributionAmount,
      contributionFrequency: data.contributionFrequency ?? currentChama.contributionFrequency,
      rules: data.rules ? { ...currentChama.rules!, ...data.rules } : currentChama.rules,
    };

    return {
      success: true,
      data: MOCK_CHAMAS[index],
    };
  }

  async deleteChama(id: string): Promise<ApiResponse<void>> {
    await sleep(800);

    const index = MOCK_CHAMAS.findIndex((c) => c.id === id);

    if (index === -1) {
      return {
        success: false,
        error: {
          message: 'Chama not found',
          code: 'NOT_FOUND',
        },
      };
    }

    MOCK_CHAMAS.splice(index, 1);

    return {
      success: true,
      data: undefined,
    };
  }

  async getMembers(chamaId: string, page: number = 1, pageSize: number = 20): Promise<ApiResponse<PaginatedResponse<Member>>> {
    await sleep(600);

    const members = MOCK_MEMBERS.filter((m) => m.chamaId === chamaId);
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const data = members.slice(start, end);

    return {
      success: true,
      data: {
        data,
        total: members.length,
        page,
        pageSize,
        totalPages: Math.ceil(members.length / pageSize),
      },
    };
  }

  async inviteMember(chamaId: string, data: InviteMemberData): Promise<ApiResponse<Member>> {
    await sleep(1000);

    const newMember: Member = {
      id: generateId(),
      userId: generateId(),
      chamaId,
      user: {
        id: generateId(),
        email: data.email || '',
        phone: data.phone || '',
        name: 'New Member',
        role: data.role || 'member',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      role: data.role || 'member',
      balance: 0,
      totalContributions: 0,
      totalLoans: 0,
      outstandingLoan: 0,
      joinedAt: new Date().toISOString(),
      status: 'active',
    };

    MOCK_MEMBERS.push(newMember);

    return {
      success: true,
      data: newMember,
    };
  }

  async removeMember(chamaId: string, memberId: string): Promise<ApiResponse<void>> {
    await sleep(800);

    const index = MOCK_MEMBERS.findIndex((m) => m.id === memberId && m.chamaId === chamaId);

    if (index === -1) {
      return {
        success: false,
        error: {
          message: 'Member not found',
          code: 'NOT_FOUND',
        },
      };
    }

    MOCK_MEMBERS.splice(index, 1);

    return {
      success: true,
      data: undefined,
    };
  }

  async updateMemberRole(chamaId: string, memberId: string, role: 'member' | 'treasurer' | 'admin'): Promise<ApiResponse<Member>> {
    await sleep(700);

    const member = MOCK_MEMBERS.find((m) => m.id === memberId && m.chamaId === chamaId);

    if (!member) {
      return {
        success: false,
        error: {
          message: 'Member not found',
          code: 'NOT_FOUND',
        },
      };
    }

    member.role = role;

    return {
      success: true,
      data: member,
    };
  }

  async joinChama(inviteCode: string): Promise<ApiResponse<Member>> {
    await sleep(1000);

    const newMember: Member = {
      id: generateId(),
      userId: '1',
      chamaId: '1',
      user: {
        id: '1',
        email: 'user@example.com',
        phone: '254700000000',
        name: 'New User',
        role: 'member',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      role: 'member',
      balance: 0,
      totalContributions: 0,
      totalLoans: 0,
      outstandingLoan: 0,
      joinedAt: new Date().toISOString(),
      status: 'active',
    };

    MOCK_MEMBERS.push(newMember);

    return {
      success: true,
      data: newMember,
    };
  }

  async leaveChama(chamaId: string): Promise<ApiResponse<void>> {
    await sleep(800);

    return {
      success: true,
      data: undefined,
    };
  }

  async getChamaRules(chamaId: string): Promise<ApiResponse<ChamaRules>> {
    await sleep(500);

    const chama = MOCK_CHAMAS.find((c) => c.id === chamaId);

    if (!chama || !chama.rules) {
      return {
        success: false,
        error: {
          message: 'Chama or rules not found',
          code: 'NOT_FOUND',
        },
      };
    }

    return {
      success: true,
      data: chama.rules,
    };
  }

  async updateChamaRules(chamaId: string, rules: Partial<ChamaRules>): Promise<ApiResponse<ChamaRules>> {
    await sleep(800);

    const chama = MOCK_CHAMAS.find((c) => c.id === chamaId);

    if (!chama) {
      return {
        success: false,
        error: {
          message: 'Chama not found',
          code: 'NOT_FOUND',
        },
      };
    }

    chama.rules = {
      ...chama.rules!,
      ...rules,
    };

    return {
      success: true,
      data: chama.rules,
    };
  }
}

export const mockChamaService = new MockChamaService();
