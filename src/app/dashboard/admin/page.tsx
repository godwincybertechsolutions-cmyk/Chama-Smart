'use client';

import { useState } from 'react';
import {
  useDashboardStats,
  useContributionTrends,
  useCashflowChart,
  useLoanStats,
  useMemberStats,
  useRecentTransactions,
} from '@/hooks';
import { useAppStore } from '@/store';
import { DashboardLayout } from '@/components/layout';
import { ContributionChart, CashflowChart } from '@/components/charts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button, PageHeader } from '@/components/ui';
import { DataTable } from '@/components/tables';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  TrendingUp, 
  Wallet, 
  CreditCard,
  Download,
  Calendar,
  DollarSign,
  AlertCircle,
  CheckCircle,
  Clock,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Transaction, TopContributor } from '@/types';

export default function AdminDashboard() {
  const { selectedChamaId } = useAppStore();
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');

  // Fetch data
  const { data: stats, isLoading: statsLoading } = useDashboardStats(
    selectedChamaId || '1',
    !!selectedChamaId
  );

  const { data: trends } = useContributionTrends(selectedChamaId || '1', period);
  const { data: cashflow } = useCashflowChart(selectedChamaId || '1', period);
  const { data: loanStats } = useLoanStats(selectedChamaId || '1');
  const { data: memberStats } = useMemberStats(selectedChamaId || '1');
  const { data: transactions } = useRecentTransactions(selectedChamaId || '1', 20);

  // Table columns
  const transactionColumns = [
    {
      header: 'Date',
      accessorKey: 'createdAt' as keyof Transaction,
      cell: (row: Transaction) => formatDate(row.createdAt, 'short'),
    },
    {
      header: 'Description',
      accessorKey: 'description' as keyof Transaction,
    },
    {
      header: 'Type',
      accessorKey: 'type' as keyof Transaction,
      cell: (row: Transaction) => (
        <Badge variant="outline">
          {row.type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
        </Badge>
      ),
    },
    {
      header: 'Amount',
      accessorKey: 'amount' as keyof Transaction,
      cell: (row: Transaction) => (
        <span className={row.amount >= 0 ? 'text-success' : 'text-destructive'}>
          {row.amount >= 0 ? '+' : ''}{formatCurrency(row.amount)}
        </span>
      ),
      className: 'text-right',
    },
    {
      header: 'Status',
      accessorKey: 'status' as keyof Transaction,
      cell: (row: Transaction) => (
        <Badge
          variant={
            row.status === 'completed'
              ? 'success'
              : row.status === 'pending'
              ? 'outline'
              : 'destructive'
          }
        >
          {row.status === 'completed' && <CheckCircle className="mr-1 h-3 w-3" />}
          {row.status === 'pending' && <Clock className="mr-1 h-3 w-3" />}
          {row.status === 'failed' && <AlertCircle className="mr-1 h-3 w-3" />}
          {row.status}
        </Badge>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <PageHeader
        title="Group Dashboard"
        description="Manage your chama's finances and members"
        actions={
          <div className="flex gap-2">
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export Report
            </Button>
            <Button>
              <Users className="mr-2 h-4 w-4" />
              Manage Members
            </Button>
          </div>
        }
      />

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats?.totalBalance || 0)}</div>
            <p className="text-xs text-muted-foreground">Group funds available</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{memberStats?.totalMembers || 0}</div>
            <p className="text-xs text-success">
              +{memberStats?.newMembersThisMonth || 0} this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding Loans</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats?.outstandingLoans || 0)}</div>
            <p className="text-xs text-muted-foreground">
              {loanStats?.activeLoans || 0} active loans
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats?.totalContributions || 0)}</div>
            <p className="text-xs text-success">Contributions received</p>
          </CardContent>
        </Card>
      </div>

      {/* Period Selector */}
      <div className="mt-6 flex items-center gap-2">
        <span className="text-sm font-medium">View:</span>
        <div className="flex gap-1 rounded-lg border p-1">
          {(['week', 'month', 'year'] as const).map((p) => (
            <Button
              key={p}
              variant={period === p ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setPeriod(p)}
              className="h-7"
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <ContributionChart
          data={trends || []}
          title="Contribution Trends"
          description={`${period.charAt(0).toUpperCase() + period.slice(1)}ly contributions`}
        />
        <CashflowChart data={cashflow || []} />
      </div>

      {/* Loan Statistics */}
      {loanStats && (
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Loans Issued</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{loanStats.totalLoansIssued}</div>
              <p className="text-sm text-muted-foreground">
                Total amount: {formatCurrency(loanStats.totalLoanAmount)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Active Loans</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{loanStats.activeLoans}</div>
              <p className="text-sm text-muted-foreground">
                Amount: {formatCurrency(loanStats.activeLoanAmount)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Interest Earned</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-success">
                {formatCurrency(loanStats.totalInterestEarned)}
              </div>
              <p className="text-sm text-muted-foreground">From completed loans</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Top Contributors */}
      {memberStats?.topContributors && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Top Contributors</CardTitle>
            <CardDescription>Members with highest contributions this period</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {memberStats.topContributors.map((contributor: TopContributor, index: number) => (
                <div key={contributor.id} className="flex items-center gap-4">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{contributor.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatCurrency(contributor.amount)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Transactions */}
      <Card className="mt-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Latest financial activities</CardDescription>
            </div>
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={transactionColumns}
            data={transactions || []}
            emptyMessage="No transactions yet"
          />
        </CardContent>
      </Card>

      {/* Pending Actions */}
      {stats?.pendingContributions && stats.pendingContributions > 0 && (
        <div className="mt-6 rounded-2xl border border-warning/20 bg-warning/5 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-warning/10">
              <AlertCircle className="h-6 w-6 text-warning" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-warning">Pending Contributions</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {stats.pendingContributions} member{stats.pendingContributions > 1 ? 's have' : ' has'} pending
                contributions. Send reminders to ensure timely payments.
              </p>
            </div>
            <Button variant="outline" size="sm">
              Send Reminders
            </Button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
