'use client';

import { useDashboardStats, useContributionTrends, useRecentTransactions } from '@/hooks';
import { useAppStore } from '@/store';
import { DashboardLayout, PageHeader } from '@/components/layout';
import { StatsOverview, ActivityFeed } from '@/components/dashboard';
import { ContributionChart } from '@/components/charts';
import { Button } from '@/components/ui';
import { Plus, Wallet, CreditCard } from 'lucide-react';
import Link from 'next/link';

export default function MemberDashboard() {
  const { selectedChamaId } = useAppStore();
  
  // Fetch dashboard data
  const { data: stats, isLoading: statsLoading } = useDashboardStats(
    selectedChamaId || '1',
    !!selectedChamaId
  );
  
  const { data: trends, isLoading: trendsLoading } = useContributionTrends(
    selectedChamaId || '1',
    'month',
    !!selectedChamaId
  );
  
  const { data: recentTransactions, isLoading: transactionsLoading } = useRecentTransactions(
    selectedChamaId || '1',
    10
  );

  return (
    <DashboardLayout>
      <PageHeader
        title="Dashboard"
        description="Welcome back! Here's an overview of your chama activity."
        actions={
          <div className="flex gap-2">
            <Link href="/dashboard/contributions/new">
              <Button>
                <Wallet className="mr-2 h-4 w-4" />
                Make Contribution
              </Button>
            </Link>
            <Link href="/dashboard/loans/apply">
              <Button variant="outline">
                <CreditCard className="mr-2 h-4 w-4" />
                Apply for Loan
              </Button>
            </Link>
          </div>
        }
      />

      {/* Stats Overview */}
      <StatsOverview stats={stats} isLoading={statsLoading} />

      {/* Charts and Activity */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Contribution Trends */}
        <ContributionChart
          data={trends || []}
          isLoading={trendsLoading}
          title="Your Contributions"
          description="Monthly contribution history"
        />

        {/* Recent Activity */}
        <ActivityFeed
          transactions={recentTransactions || []}
          isLoading={transactionsLoading}
          maxItems={8}
        />
      </div>

      {/* Quick Actions */}
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Link href="/dashboard/chamas">
          <div className="group cursor-pointer rounded-2xl border bg-card p-6 transition-all hover:shadow-soft-xl">
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 group-hover:bg-primary/20">
              <Plus className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold">Join a Chama</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Connect with a savings group
            </p>
          </div>
        </Link>

        <Link href="/dashboard/transactions">
          <div className="group cursor-pointer rounded-2xl border bg-card p-6 transition-all hover:shadow-soft-xl">
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-success/10 group-hover:bg-success/20">
              <Wallet className="h-6 w-6 text-success" />
            </div>
            <h3 className="font-semibold">View Transactions</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              See all your payment history
            </p>
          </div>
        </Link>

        <Link href="/dashboard/loans">
          <div className="group cursor-pointer rounded-2xl border bg-card p-6 transition-all hover:shadow-soft-xl">
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 group-hover:bg-accent/20">
              <CreditCard className="h-6 w-6 text-accent" />
            </div>
            <h3 className="font-semibold">Manage Loans</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Track your loan applications
            </p>
          </div>
        </Link>
      </div>

      {/* Upcoming Contributions */}
      {stats?.nextPaymentDate && (
        <div className="mt-6 rounded-2xl border border-primary/20 bg-primary/5 p-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-primary">Next Contribution Due</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Your next contribution of KES {stats.totalContributions?.toLocaleString()} is due on{' '}
                {new Date(stats.nextPaymentDate).toLocaleDateString('en-KE', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            </div>
            <Link href="/dashboard/contributions/new">
              <Button size="sm">Pay Now</Button>
            </Link>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
