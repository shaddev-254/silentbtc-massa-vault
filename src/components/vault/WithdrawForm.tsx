import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Bitcoin, Shield, Eye, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function WithdrawForm() {
  const [amount, setAmount] = useState('');
  const [zkProof, setZkProof] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState(1);
  const { toast } = useToast();

  const handleWithdraw = async () => {
    if (!amount) {
      toast({
        title: "Invalid Amount",
        description: "Please enter withdrawal amount",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    setStep(2);

    try {
      // Simulate ZK proof generation
      await new Promise(resolve => setTimeout(resolve, 4000));
      setStep(3);
      
      // Simulate withdrawal processing
      await new Promise(resolve => setTimeout(resolve, 3000));
      setStep(4);
      
      toast({
        title: "Withdrawal Successful",
        description: `Successfully withdrew ${amount} BTC anonymously`,
      });
    } catch (error) {
      toast({
        title: "Withdrawal Failed",
        description: "Failed to process withdrawal",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const mockDeposits = [
    { id: 1, amount: '0.5', lockUntil: '2024-12-15', status: 'locked' },
    { id: 2, amount: '0.25', lockUntil: '2024-08-20', status: 'available' },
    { id: 3, amount: '1.0', lockUntil: '2024-09-10', status: 'available' },
  ];

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-card border-vault-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Eye className="w-6 h-6 mr-2 text-vault-accent" />
            Anonymous Withdrawal
          </CardTitle>
          <CardDescription>
            Withdraw Bitcoin privately using zero-knowledge proofs
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {step === 1 && (
            <>
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center">
                  <Bitcoin className="w-5 h-5 mr-2 text-vault-primary" />
                  Available Deposits
                </h3>
                
                {mockDeposits.map((deposit) => (
                  <Card 
                    key={deposit.id} 
                    className={`border transition-colors cursor-pointer ${
                      deposit.status === 'available' 
                        ? 'border-vault-success/50 hover:border-vault-success' 
                        : 'border-vault-warning/50 opacity-60'
                    }`}
                    onClick={() => deposit.status === 'available' && setAmount(deposit.amount)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-mono font-bold">{deposit.amount} BTC</div>
                          <div className="text-sm text-muted-foreground">
                            Lock until: {deposit.lockUntil}
                          </div>
                        </div>
                        <Badge 
                          variant="outline" 
                          className={
                            deposit.status === 'available'
                              ? 'border-vault-success/50 text-vault-success'
                              : 'border-vault-warning/50 text-vault-warning'
                          }
                        >
                          {deposit.status === 'available' ? (
                            <>
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Available
                            </>
                          ) : (
                            <>
                              <Clock className="w-3 h-3 mr-1" />
                              Locked
                            </>
                          )}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="space-y-2">
                <Label htmlFor="withdraw-amount">Withdrawal Amount (BTC)</Label>
                <Input
                  id="withdraw-amount"
                  type="number"
                  placeholder="0.00000000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="text-lg font-mono"
                />
                <div className="text-sm text-muted-foreground">
                  Max available: 1.25 BTC
                </div>
              </div>

              <Card className="bg-vault-accent/10 border-vault-accent/30">
                <CardContent className="p-4">
                  <div className="flex items-center mb-2">
                    <Shield className="w-5 h-5 mr-2 text-vault-accent" />
                    <span className="font-medium">Zero-Knowledge Privacy</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Your withdrawal will be completely anonymous. The system will generate 
                    a cryptographic proof that you own the funds without revealing your identity.
                  </p>
                </CardContent>
              </Card>

              <Button 
                onClick={handleWithdraw} 
                disabled={!amount || isProcessing}
                className="w-full"
                variant="vault"
              >
                <Eye className="w-4 h-4 mr-2" />
                Generate ZK Proof & Withdraw
              </Button>
            </>
          )}

          {step === 2 && (
            <div className="text-center space-y-4">
              <div className="animate-pulse">
                <Shield className="w-16 h-16 mx-auto text-vault-accent mb-4" />
              </div>
              <h3 className="text-xl font-semibold">Generating ZK Proof</h3>
              <p className="text-muted-foreground">
                Creating cryptographic proof of ownership without revealing identity...
              </p>
              <Progress value={45} className="w-full" />
              <div className="text-sm text-muted-foreground">
                This may take a few minutes for maximum privacy
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center space-y-4">
              <div className="animate-pulse">
                <Bitcoin className="w-16 h-16 mx-auto text-vault-primary mb-4" />
              </div>
              <h3 className="text-xl font-semibold">Processing Withdrawal</h3>
              <p className="text-muted-foreground">
                Executing anonymous withdrawal through autonomous smart contract...
              </p>
              <Progress value={85} className="w-full" />
              <div className="text-sm text-muted-foreground">
                Final verification and transfer in progress
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto bg-vault-success/20 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-vault-success" />
              </div>
              <h3 className="text-xl font-semibold text-vault-success">Withdrawal Complete!</h3>
              <p className="text-muted-foreground">
                Your Bitcoin has been withdrawn anonymously
              </p>
              
              <Card className="bg-card/50 border-vault-success/30">
                <CardContent className="p-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Amount:</span>
                      <span className="font-mono font-bold">{amount} BTC</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Privacy Level:</span>
                      <Badge variant="outline" className="border-vault-accent/50 text-vault-accent">
                        Maximum
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Transaction ID:</span>
                      <span className="font-mono text-xs">zk_***anonymous***</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Button onClick={() => setStep(1)} variant="vaultSecondary" className="w-full">
                Make Another Withdrawal
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-card/50 border-vault-warning/30">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-vault-warning mt-0.5" />
            <div className="text-sm">
              <p className="font-medium mb-1">Privacy & Security Notice</p>
              <ul className="text-muted-foreground space-y-1">
                <li>• ZK proofs ensure complete transaction anonymity</li>
                <li>• No personal information is stored or transmitted</li>
                <li>• Autonomous contracts eliminate human intervention</li>
                <li>• Proof generation requires computational resources</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}