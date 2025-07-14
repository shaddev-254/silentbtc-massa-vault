import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  ArrowDownCircle, 
  ArrowUpCircle, 
  Clock, 
  Eye, 
  ExternalLink,
  Filter,
  Search
} from 'lucide-react';

interface Transaction {
  id: string;
  type: 'deposit' | 'withdraw';
  amount: string;
  status: 'completed' | 'pending' | 'locked';
  timestamp: string;
  txHash?: string;
  isPrivate?: boolean;
  lockUntil?: string;
}

export function TransactionHistory() {
  const transactions: Transaction[] = [
    {
      id: '1',
      type: 'deposit',
      amount: '1.00000000',
      status: 'completed',
      timestamp: '2024-01-15 14:30:22',
      txHash: 'bc1q...7x9f',
      lockUntil: '2024-04-15'
    },
    {
      id: '2',
      type: 'withdraw',
      amount: '0.25000000',
      status: 'completed',
      timestamp: '2024-01-10 09:15:45',
      isPrivate: true
    },
    {
      id: '3',
      type: 'deposit',
      amount: '0.50000000',
      status: 'pending',
      timestamp: '2024-01-08 16:22:10',
      txHash: 'bc1q...3k8m'
    },
    {
      id: '4',
      type: 'deposit',
      amount: '2.00000000',
      status: 'locked',
      timestamp: '2024-01-05 11:45:33',
      txHash: 'bc1q...9n2p',
      lockUntil: '2024-07-05'
    },
    {
      id: '5',
      type: 'withdraw',
      amount: '0.10000000',
      status: 'completed',
      timestamp: '2024-01-03 13:20:15',
      isPrivate: true
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <Badge variant="outline" className="border-vault-success/50 text-vault-success">
            Completed
          </Badge>
        );
      case 'pending':
        return (
          <Badge variant="outline" className="border-vault-warning/50 text-vault-warning">
            Pending
          </Badge>
        );
      case 'locked':
        return (
          <Badge variant="outline" className="border-vault-accent/50 text-vault-accent">
            Locked
          </Badge>
        );
      default:
        return null;
    }
  };

  const getTransactionIcon = (type: string, isPrivate?: boolean) => {
    if (type === 'deposit') {
      return <ArrowDownCircle className="w-5 h-5 text-vault-success" />;
    } else {
      return isPrivate ? (
        <Eye className="w-5 h-5 text-vault-accent" />
      ) : (
        <ArrowUpCircle className="w-5 h-5 text-vault-primary" />
      );
    }
  };

  return (
    <Card className="bg-gradient-card border-vault-primary/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center">
              <Clock className="w-5 h-5 mr-2 text-vault-primary" />
              Transaction History
            </CardTitle>
            <CardDescription>
              Your vault activity and transaction records
            </CardDescription>
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
            <Button variant="outline" size="sm">
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-4">
            {transactions.map((tx) => (
              <div 
                key={tx.id} 
                className="flex items-center justify-between p-4 bg-card/50 rounded-lg border border-vault-primary/10 hover:border-vault-primary/30 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    {getTransactionIcon(tx.type, tx.isPrivate)}
                  </div>
                  
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                      <p className="text-sm font-medium text-foreground capitalize">
                        {tx.type}
                      </p>
                      {tx.isPrivate && (
                        <Badge variant="outline" className="border-vault-accent/50 text-vault-accent text-xs">
                          Private
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-4 mt-1">
                      <p className="text-sm text-muted-foreground">
                        {tx.timestamp}
                      </p>
                      {tx.lockUntil && (
                        <p className="text-xs text-vault-warning">
                          Locked until {tx.lockUntil}
                        </p>
                      )}
                    </div>
                    
                    {tx.txHash && !tx.isPrivate && (
                      <p className="text-xs font-mono text-muted-foreground mt-1">
                        {tx.txHash}
                      </p>
                    )}
                    
                    {tx.isPrivate && (
                      <p className="text-xs text-vault-accent mt-1">
                        Anonymous transaction - no public record
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="text-sm font-mono font-bold text-foreground">
                      {tx.type === 'withdraw' ? '-' : '+'}{tx.amount} BTC
                    </p>
                    {getStatusBadge(tx.status)}
                  </div>
                  
                  {tx.txHash && !tx.isPrivate && (
                    <Button variant="ghost" size="sm" className="p-2">
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
        
        <div className="mt-4 pt-4 border-t border-vault-primary/20">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Showing 5 of 23 transactions
            </span>
            <Button variant="outline" size="sm">
              View All
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}