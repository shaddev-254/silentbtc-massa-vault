import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Wallet, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface WalletConnectProps {
  onConnect: () => void;
}

interface WalletInfo {
  address?: string;
  balance?: string;
  network?: string;
}

export function WalletConnect({ onConnect }: WalletConnectProps) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [walletInfo, setWalletInfo] = useState<WalletInfo | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const connectWallet = async () => {
    setIsConnecting(true);
    
    try {
      // Simulate Massa wallet connection
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockWalletInfo: WalletInfo = {
        address: "AS1234...abcdef",
        balance: "1.2347 MAS",
        network: "Massa Mainnet"
      };
      
      setWalletInfo(mockWalletInfo);
      onConnect();
      setIsOpen(false);
      
      toast({
        title: "Wallet Connected",
        description: "Successfully connected to Massa wallet",
      });
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: "Failed to connect to Massa wallet",
        variant: "destructive",
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setWalletInfo(null);
    toast({
      title: "Wallet Disconnected",
      description: "Wallet has been disconnected",
    });
  };

  if (walletInfo) {
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="vaultSecondary" size="lg" className="group">
            <Wallet className="w-5 h-5 mr-2" />
            {walletInfo.address}
          </Button>
        </DialogTrigger>
        
        <DialogContent className="bg-card border-vault-primary/20">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <CheckCircle className="w-5 h-5 mr-2 text-vault-success" />
              Wallet Connected
            </DialogTitle>
            <DialogDescription>
              Your Massa wallet is connected and ready to use
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <Card className="bg-gradient-card border-vault-primary/20">
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Address</span>
                    <span className="font-mono text-sm">{walletInfo.address}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Balance</span>
                    <span className="font-semibold">{walletInfo.balance}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Network</span>
                    <Badge variant="outline" className="border-vault-success/50 text-vault-success">
                      {walletInfo.network}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" asChild>
                <a href="#" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Explorer
                </a>
              </Button>
              <Button variant="destructive" onClick={disconnectWallet} className="flex-1">
                Disconnect
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="vault" size="lg" className="group">
          <Wallet className="w-5 h-5 mr-2" />
          Connect Massa Wallet
        </Button>
      </DialogTrigger>
      
      <DialogContent className="bg-card border-vault-primary/20">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Wallet className="w-5 h-5 mr-2 text-vault-primary" />
            Connect to Massa
          </DialogTitle>
          <DialogDescription>
            Connect your Massa wallet to start using SilentBTC Vault
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <Card className="bg-gradient-card border-vault-primary/20 hover:border-vault-primary/40 transition-colors cursor-pointer" onClick={connectWallet}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Wallet className="w-8 h-8 mr-3 text-vault-primary" />
                  <div>
                    <div className="font-semibold">Massa Wallet</div>
                    <div className="text-sm text-muted-foreground">Official Massa Browser Extension</div>
                  </div>
                </div>
                {isConnecting && (
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-vault-primary"></div>
                )}
              </CardTitle>
            </CardHeader>
          </Card>
          
          <Card className="bg-card/50 border-muted">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-vault-warning mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium mb-1">Don't have a Massa wallet?</p>
                  <p className="text-muted-foreground">
                    Download the official Massa wallet extension to get started with SilentBTC Vault.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}