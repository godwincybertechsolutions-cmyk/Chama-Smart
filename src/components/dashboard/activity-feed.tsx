import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Transaction } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ArrowDownLeft, ArrowUpRight, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ActivityFeedProps {
  transactions: Transaction[];
  isLoading?: boolean;
  maxItems?: number;
}

export function ActivityFeed({ transactions, isLoading, maxItems = 10 }: ActivityFeedProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Your latest transactions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-3 w-20" />
              </div>
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  const displayTransactions = transactions.slice(0, maxItems);

  const getTransactionIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'contribution':
      case 'fine':
        return <ArrowUpRight className="h-4 w-4" />;
      case 'loan_disbursement':
      case 'payout':
        return <ArrowDownLeft className="h-4 w-4" />;
      case 'loan_repayment':
        return <ArrowUpRight className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getTransactionColor = (type: Transaction['type']) => {
    switch (type) {
      case 'contribution':
      case 'loan_repayment':
        return 'text-success bg-success/10';
      case 'loan_disbursement':
      case 'payout':
        return 'text-primary bg-primary/10';
      case 'fine':
        return 'text-warning bg-warning/10';
      default:
        return 'text-muted-foreground bg-muted';
    }
  };

  const getTypeLabel = (type: Transaction['type']) => {
    return type
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Your latest transactions</CardDescription>
      </CardHeader>
      <CardContent>
        {displayTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <AlertCircle className="h-12 w-12 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">No transactions yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {displayTransactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center gap-4 rounded-lg border p-3 transition-colors hover:bg-accent/50"
              >
                {/* Icon */}
                <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', getTransactionColor(transaction.type))}>
                  {getTransactionIcon(transaction.type)}
                </div>

                {/* Content */}
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-none">{transaction.description}</p>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-2xs">
                      {getTypeLabel(transaction.type)}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(transaction.createdAt, 'relative')}
                    </span>
                  </div>
                </div>

                {/* Amount */}
                <div className="text-right">
                  <p className={cn('font-semibold', transaction.amount >= 0 ? 'text-success' : 'text-destructive')}>
                    {transaction.amount >= 0 ? '+' : '-'}
                    {formatCurrency(Math.abs(transaction.amount))}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    <Badge
                      variant={transaction.status === 'completed' ? 'success' : transaction.status === 'pending' ? 'outline' : 'destructive'}
                      className="text-2xs"
                    >
                      {transaction.status}
                    </Badge>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
