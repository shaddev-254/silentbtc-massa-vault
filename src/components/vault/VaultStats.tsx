import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Bitcoin, 
  TrendingUp, 
  Shield, 
  Clock, 
  Users, 
  DollarSign,
  BarChart3,
  PieChart
} from 'lucide-react';

export function VaultStats() {
  const stats = [
    {
      title: "Total Balance",
      value: "2.85739412",
      unit: "BTC",
      usdValue: "$98,245.67",
      change: "+12.3%",
      positive: true,
      icon: Bitcoin,
      color: "text-vault-primary"
    },
    {
      title: "Active Yield",
      value: "8.2",
      unit: "%",
      description: "Annual yield rate",
      change: "+0.5%",
      positive: true,
      icon: TrendingUp,
      color: "text-vault-success"
    },
    {
      title: "Locked Funds",
      value: "1.95000000",
      unit: "BTC",
      description: "Time-locked deposits",
      progress: 68,
      icon: Clock,
      color: "text-vault-warning"
    },
    {
      title: "Available",
      value: "0.90739412",
      unit: "BTC",
      description: "Ready for withdrawal",
      change: "Available now",
      positive: true,
      icon: Shield,
      color: "text-vault-accent"
    }
  ];

  const vaultMetrics = {
    totalValueLocked: "$2.1M",
    totalUsers: 1247,
    averageAPY: "8.2%",
    securityScore: 98
  };

  return (
    <div className="space-y-6">
      {/* Main Stats Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="bg-gradient-card border-vault-primary/20 hover:border-vault-primary/40 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
                {stat.change && (
                  <Badge 
                    variant="outline" 
                    className={`${
                      stat.positive 
                        ? 'border-vault-success/50 text-vault-success' 
                        : 'border-destructive/50 text-destructive'
                    }`}
                  >
                    {stat.change}
                  </Badge>
                )}
              </div>
              
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">{stat.title}</h3>
                <div className="flex items-baseline space-x-2">
                  <span className="text-2xl font-bold text-foreground">{stat.value}</span>
                  <span className="text-sm text-muted-foreground">{stat.unit}</span>
                </div>
                
                {stat.usdValue && (
                  <p className="text-sm text-muted-foreground">{stat.usdValue}</p>
                )}
                
                {stat.description && (
                  <p className="text-sm text-muted-foreground">{stat.description}</p>
                )}
                
                {stat.progress && (
                  <div className="space-y-1">
                    <Progress value={stat.progress} className="h-2" />
                    <p className="text-xs text-muted-foreground">{stat.progress}% locked</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detailed Analytics */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="bg-gradient-card border-vault-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="w-5 h-5 mr-2 text-vault-primary" />
              Vault Performance
            </CardTitle>
            <CardDescription>
              Your portfolio performance over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">30 Day Return</span>
                <span className="text-vault-success font-semibold">+5.2%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">90 Day Return</span>
                <span className="text-vault-success font-semibold">+15.8%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">1 Year Return</span>
                <span className="text-vault-success font-semibold">+42.3%</span>
              </div>
              <div className="pt-2 border-t border-vault-primary/20">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Total Return</span>
                  <span className="text-vault-primary font-bold text-lg">+67.9%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-vault-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center">
              <PieChart className="w-5 h-5 mr-2 text-vault-accent" />
              Global Vault Metrics
            </CardTitle>
            <CardDescription>
              Network-wide statistics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-card/50 rounded-lg">
                <DollarSign className="w-6 h-6 mx-auto mb-2 text-vault-primary" />
                <div className="text-xl font-bold text-foreground">{vaultMetrics.totalValueLocked}</div>
                <div className="text-xs text-muted-foreground">Total Value Locked</div>
              </div>
              
              <div className="text-center p-3 bg-card/50 rounded-lg">
                <Users className="w-6 h-6 mx-auto mb-2 text-vault-accent" />
                <div className="text-xl font-bold text-foreground">{vaultMetrics.totalUsers.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">Active Users</div>
              </div>
              
              <div className="text-center p-3 bg-card/50 rounded-lg">
                <TrendingUp className="w-6 h-6 mx-auto mb-2 text-vault-success" />
                <div className="text-xl font-bold text-foreground">{vaultMetrics.averageAPY}</div>
                <div className="text-xs text-muted-foreground">Average APY</div>
              </div>
              
              <div className="text-center p-3 bg-card/50 rounded-lg">
                <Shield className="w-6 h-6 mx-auto mb-2 text-vault-warning" />
                <div className="text-xl font-bold text-foreground">{vaultMetrics.securityScore}</div>
                <div className="text-xs text-muted-foreground">Security Score</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}