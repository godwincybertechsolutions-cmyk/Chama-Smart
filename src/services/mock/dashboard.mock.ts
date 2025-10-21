import { DashboardStats, ChartData, ApiResponse, Transaction } from '@/types';
import { sleep } from '@/lib/utils';

class MockDashboardService {
  async getStats(chamaId: string): Promise<ApiResponse<DashboardStats>> {
    await sleep(1000);

    const stats: DashboardStats = {
      totalBalance: 250000,
      totalContributions: 180000,
      totalLoans: 120000,
      activeMembers: 12,
      pendingContributions: 3,
      outstandingLoans: 75000,
      nextPaymentDate: '2024-11-15T00:00:00Z',
      recentTransactions: [
        {
          id: '1',
          chamaId,
          memberId: '1',
          type: 'contribution',
          amount: 5000,
          balance: 45000,
          description: 'Monthly contribution - October 2024',
          status: 'completed',
          createdAt: '2024-10-15T10:00:00Z',
        },
        {
          id: '2',
          chamaId,
          memberId: '2',
          type: 'loan_repayment',
          amount: 8750,
          balance: 35000,
          description: 'Loan repayment - Month 3',
          status: 'completed',
          createdAt: '2024-10-14T14:30:00Z',
        },
        {
          id: '3',
          chamaId,
          memberId: '3',
          type: 'contribution',
          amount: 5000,
          balance: 30000,
          description: 'Monthly contribution - October 2024',
          status: 'completed',
          createdAt: '2024-10-13T09:15:00Z',
        },
      ],
    };

    return {
      success: true,
      data: stats,
    };
  }

  async getContributionTrends(
    chamaId: string,
    period: 'week' | 'month' | 'year' = 'month'
  ): Promise<ApiResponse<ChartData[]>> {
    await sleep(800);

    let data: ChartData[] = [];

    if (period === 'week') {
      data = [
        { label: 'Mon', value: 15000, date: '2024-10-14' },
        { label: 'Tue', value: 22000, date: '2024-10-15' },
        { label: 'Wed', value: 18000, date: '2024-10-16' },
        { label: 'Thu', value: 20000, date: '2024-10-17' },
        { label: 'Fri', value: 25000, date: '2024-10-18' },
        { label: 'Sat', value: 10000, date: '2024-10-19' },
        { label: 'Sun', value: 5000, date: '2024-10-20' },
      ];
    } else if (period === 'month') {
      data = [
        { label: 'Jan', value: 45000, date: '2024-01-01' },
        { label: 'Feb', value: 52000, date: '2024-02-01' },
        { label: 'Mar', value: 48000, date: '2024-03-01' },
        { label: 'Apr', value: 55000, date: '2024-04-01' },
        { label: 'May', value: 60000, date: '2024-05-01' },
        { label: 'Jun', value: 58000, date: '2024-06-01' },
        { label: 'Jul', value: 62000, date: '2024-07-01' },
        { label: 'Aug', value: 65000, date: '2024-08-01' },
        { label: 'Sep', value: 70000, date: '2024-09-01' },
        { label: 'Oct', value: 68000, date: '2024-10-01' },
      ];
    } else {
      data = [
        { label: '2020', value: 350000, date: '2020-01-01' },
        { label: '2021', value: 480000, date: '2021-01-01' },
        { label: '2022', value: 620000, date: '2022-01-01' },
        { label: '2023', value: 750000, date: '2023-01-01' },
        { label: '2024', value: 680000, date: '2024-01-01' },
      ];
    }

    return {
      success: true,
      data,
    };
  }

  async getLoanStats(chamaId: string): Promise<ApiResponse<any>> {
    await sleep(700);

    return {
      success: true,
      data: {
        totalLoansIssued: 15,
        totalLoanAmount: 450000,
        activeLoans: 5,
        activeLoanAmount: 120000,
        completedLoans: 8,
        defaultedLoans: 2,
        averageLoanAmount: 30000,
        totalInterestEarned: 22500,
        loansByStatus: [
          { label: 'Active', value: 5 },
          { label: 'Completed', value: 8 },
          { label: 'Pending', value: 2 },
          { label: 'Defaulted', value: 2 },
        ],
      },
    };
  }

  async getMemberStats(chamaId: string): Promise<ApiResponse<any>> {
    await sleep(700);

    return {
      success: true,
      data: {
        totalMembers: 12,
        activeMembers: 11,
        inactiveMembers: 1,
        newMembersThisMonth: 2,
        averageContribution: 5000,
        topContributors: [
          { id: '1', name: 'John Doe', amount: 60000 },
          { id: '2', name: 'Jane Smith', amount: 55000 },
          { id: '3', name: 'Bob Johnson', amount: 52000 },
        ],
        membersByRole: [
          { label: 'Members', value: 9 },
          { label: 'Treasurers', value: 2 },
          { label: 'Admins', value: 1 },
        ],
      },
    };
  }

  async getCashflowChart(
    chamaId: string,
    period: 'week' | 'month' | 'year' = 'month'
  ): Promise<ApiResponse<ChartData[]>> {
    await sleep(800);

    let data: ChartData[] = [];

    if (period === 'month') {
      data = [
        { label: 'Jan', value: 45000, date: '2024-01-01' },
        { label: 'Feb', value: -15000, date: '2024-02-01' },
        { label: 'Mar', value: 48000, date: '2024-03-01' },
        { label: 'Apr', value: 55000, date: '2024-04-01' },
        { label: 'May', value: -50000, date: '2024-05-01' },
        { label: 'Jun', value: 58000, date: '2024-06-01' },
        { label: 'Jul', value: 62000, date: '2024-07-01' },
        { label: 'Aug', value: 65000, date: '2024-08-01' },
        { label: 'Sep', value: -8750, date: '2024-09-01' },
        { label: 'Oct', value: 68000, date: '2024-10-01' },
      ];
    } else if (period === 'week') {
      data = [
        { label: 'Mon', value: 15000, date: '2024-10-14' },
        { label: 'Tue', value: 22000, date: '2024-10-15' },
        { label: 'Wed', value: -5000, date: '2024-10-16' },
        { label: 'Thu', value: 20000, date: '2024-10-17' },
        { label: 'Fri', value: 25000, date: '2024-10-18' },
        { label: 'Sat', value: 0, date: '2024-10-19' },
        { label: 'Sun', value: 5000, date: '2024-10-20' },
      ];
    } else {
      data = [
        { label: '2020', value: 350000, date: '2020-01-01' },
        { label: '2021', value: 480000, date: '2021-01-01' },
        { label: '2022', value: 620000, date: '2022-01-01' },
        { label: '2023', value: 750000, date: '2023-01-01' },
        { label: '2024', value: 680000, date: '2024-01-01' },
      ];
    }

    return {
      success: true,
      data,
    };
  }
}

export const mockDashboardService = new MockDashboardService();
