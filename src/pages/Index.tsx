import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { WalletConnect } from '@/components/vault/WalletConnect';
import { DepositForm } from '@/components/vault/DepositForm';
import { WithdrawForm } from '@/components/vault/WithdrawForm';
import { VaultStats } from '@/components/vault/VaultStats';
import { TransactionHistory } from '@/components/vault/TransactionHistory';
import { ZKProofSection } from '@/components/vault/ZKProofSection';
import { 
  Shield, 
  Bitcoin, 
  Lock, 
  Eye, 
  Zap, 
  Clock, 
  Star,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import heroImage from '@/assets/hero-vault.jpg';

const Index = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [currentView, setCurrentView] = useState('overview');

  const features = [
    {
      icon: Bitcoin,
      title: "Native Bitcoin",
      description: "No wrapped tokens - real Bitcoin with smart contract automation",
      color: "text-vault-primary"
    },
    {
      icon: Eye,
      title: "Zero-Knowledge Privacy",
      description: "Withdraw anonymously with cryptographic proofs",
      color: "text-vault-accent"
    },
    {
      icon: Zap,
      title: "Autonomous Contracts",
      description: "Self-executing smart contracts that run forever",
      color: "text-vault-success"
    },
    {
      icon: Shield,
      title: "Time-Locked Security",
      description: "Enhanced security through programmable time delays",
      color: "text-vault-warning"
    }
  ];

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-dark">
        {/* Hero Section */}
        <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-20"
            style={{ backgroundImage: `url(${heroImage})` }}
          />
          <div className="absolute inset-0 bg-gradient-dark opacity-90" />
          
          <div className="relative z-10 container mx-auto px-6 text-center">
            <div className="animate-float">
              <Badge variant="outline" className="mb-6 border-vault-primary/30 text-vault-primary">
                <Sparkles className="w-4 h-4 mr-2" />
                Powered by Massa Blockchain
              </Badge>
            </div>
            
            <h1 className="text-6xl md:text-8xl font-bold mb-6 bg-gradient-vault bg-clip-text text-transparent">
              SilentBTC
            </h1>
            <h2 className="text-3xl md:text-4xl font-semibold mb-6 text-foreground">
              Vault
            </h2>
            
            <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-3xl mx-auto leading-relaxed">
              The world's first autonomous Bitcoin savings vault with zero-knowledge privacy. 
              Deposit, earn, and withdraw completely anonymously.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <WalletConnect onConnect={() => setIsConnected(true)} />
              <Button variant="vaultGhost" size="lg" className="group">
                Learn More
                <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>

            {/* Features Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
              {features.map((feature, index) => (
                <Card key={index} className="bg-gradient-card border-vault-primary/20 hover:border-vault-primary/40 transition-all duration-300 hover:scale-105">
                  <CardContent className="p-6 text-center">
                    <feature.icon className={`w-12 h-12 mx-auto mb-4 ${feature.color}`} />
                    <h3 className="font-semibold mb-2 text-foreground">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="py-20 bg-card/50">
          <div className="container mx-auto px-6">
            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div>
                <div className="text-4xl font-bold text-vault-primary mb-2">$2.1M+</div>
                <div className="text-muted-foreground">Total Value Locked</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-vault-accent mb-2">1,247</div>
                <div className="text-muted-foreground">Anonymous Withdrawals</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-vault-success mb-2">99.9%</div>
                <div className="text-muted-foreground">Uptime</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-dark">
      {/* Header */}
      <header className="border-b border-vault-primary/20 bg-card/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="text-2xl font-bold bg-gradient-vault bg-clip-text text-transparent">
                SilentBTC Vault
              </div>
              <Badge variant="outline" className="border-vault-primary/30 text-vault-primary">
                Connected
              </Badge>
            </div>
            
            <nav className="hidden md:flex space-x-6">
              {['overview', 'deposit', 'withdraw', 'privacy'].map((view) => (
                <Button
                  key={view}
                  variant={currentView === view ? 'vault' : 'ghost'}
                  onClick={() => setCurrentView(view)}
                  className="capitalize"
                >
                  {view === 'privacy' ? 'ZK Privacy' : view}
                </Button>
              ))}
            </nav>

            <WalletConnect onConnect={() => setIsConnected(true)} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Panel */}
          <div className="lg:col-span-2 space-y-6">
            {currentView === 'overview' && (
              <>
                <VaultStats />
                <TransactionHistory />
              </>
            )}
            
            {currentView === 'deposit' && <DepositForm />}
            {currentView === 'withdraw' && <WithdrawForm />}
            {currentView === 'privacy' && <ZKProofSection />}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="bg-gradient-card border-vault-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Lock className="w-5 h-5 mr-2 text-vault-primary" />
                  Vault Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Security Level</span>
                    <Badge variant="outline" className="border-vault-success/50 text-vault-success">
                      Maximum
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Time Lock</span>
                    <span className="text-foreground">Active</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">ZK Privacy</span>
                    <Badge variant="outline" className="border-vault-accent/50 text-vault-accent">
                      Enabled
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-card border-vault-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Clock className="w-5 h-5 mr-2 text-vault-warning" />
                  Next Unlock
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl font-bold text-foreground mb-2">72h 14m</div>
                  <Progress value={65} className="mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Until withdrawal becomes available
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
