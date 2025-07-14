import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Bitcoin, Clock, Shield, ArrowRight, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function DepositForm() {
  const [amount, setAmount] = useState('');
  const [lockPeriod, setLockPeriod] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState(1);
  const { toast } = useToast();

  const lockPeriods = [
    { value: '30', label: '30 Days', bonus: '2%' },
    { value: '90', label: '90 Days', bonus: '5%' },
    { value: '180', label: '180 Days', bonus: '8%' },
    { value: '365', label: '1 Year', bonus: '12%' },
  ];

  const handleDeposit = async () => {
    if (!amount || !lockPeriod) {
      toast({
        title: "Invalid Input",
        description: "Please enter amount and select lock period",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    setStep(2);

    try {
      // Simulate deposit process
      await new Promise(resolve => setTimeout(resolve, 3000));
      setStep(3);
      
      toast({
        title: "Deposit Successful",
        description: `Successfully deposited ${amount} BTC to your vault`,
      });
    } catch (error) {
      toast({
        title: "Deposit Failed",
        description: "Failed to process deposit",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const selectedPeriod = lockPeriods.find(p => p.value === lockPeriod);

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-card border-vault-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bitcoin className="w-6 h-6 mr-2 text-vault-primary" />
            Bitcoin Deposit
          </CardTitle>
          <CardDescription>
            Deposit Bitcoin to your secure autonomous vault
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {step === 1 && (
            <>
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (BTC)</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="0.00000000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="text-lg font-mono"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Available: 0.12345678 BTC</span>
                  <span>≈ $42,156.78</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="lockPeriod">Lock Period</Label>
                <Select value={lockPeriod} onValueChange={setLockPeriod}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select lock period" />
                  </SelectTrigger>
                  <SelectContent>
                    {lockPeriods.map((period) => (
                      <SelectItem key={period.value} value={period.value}>
                        <div className="flex items-center justify-between w-full">
                          <span>{period.label}</span>
                          <Badge variant="outline" className="ml-2 border-vault-success/50 text-vault-success">
                            +{period.bonus}
                          </Badge>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedPeriod && (
                <Card className="bg-vault-secondary/20 border-vault-primary/30">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Shield className="w-5 h-5 mr-2 text-vault-success" />
                        <span className="font-medium">Bonus Yield</span>
                      </div>
                      <span className="text-vault-success font-bold">{selectedPeriod.bonus}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      Earn additional yield for longer lock periods
                    </p>
                  </CardContent>
                </Card>
              )}

              <div className="flex gap-3">
                <Button 
                  onClick={handleDeposit} 
                  disabled={!amount || !lockPeriod || isProcessing}
                  className="flex-1"
                  variant="vault"
                >
                  <Bitcoin className="w-4 h-4 mr-2" />
                  Deposit Bitcoin
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </>
          )}

          {step === 2 && (
            <div className="text-center space-y-4">
              <div className="animate-pulse">
                <Bitcoin className="w-16 h-16 mx-auto text-vault-primary mb-4" />
              </div>
              <h3 className="text-xl font-semibold">Processing Deposit</h3>
              <p className="text-muted-foreground">
                Creating your secure vault and processing Bitcoin deposit...
              </p>
              <Progress value={75} className="w-full" />
              <div className="text-sm text-muted-foreground">
                Estimated time: 2-3 minutes
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto bg-vault-success/20 rounded-full flex items-center justify-center mb-4">
                <Bitcoin className="w-8 h-8 text-vault-success" />
              </div>
              <h3 className="text-xl font-semibold text-vault-success">Deposit Successful!</h3>
              <p className="text-muted-foreground">
                Your Bitcoin has been secured in the autonomous vault
              </p>
              <div className="bg-card/50 p-4 rounded-lg">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Amount:</span>
                    <div className="font-mono font-bold">{amount} BTC</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Lock Period:</span>
                    <div className="font-semibold">{selectedPeriod?.label}</div>
                  </div>
                </div>
              </div>
              <Button onClick={() => setStep(1)} variant="vaultSecondary" className="w-full">
                Make Another Deposit
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-card/50 border-vault-warning/30">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <Info className="w-5 h-5 text-vault-warning mt-0.5" />
            <div className="text-sm">
              <p className="font-medium mb-1">Important Information</p>
              <ul className="text-muted-foreground space-y-1">
                <li>• Funds are locked for the selected period</li>
                <li>• Early withdrawal requires ZK proof verification</li>
                <li>• Autonomous contracts handle all operations</li>
                <li>• No intermediaries can access your funds</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}