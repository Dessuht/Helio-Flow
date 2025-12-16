import { useState } from 'react';
import { Landmark, ArrowUpRight, ArrowDownRight, Shield, AlertTriangle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';

interface BankAppProps {
  money: number;
  bankBalance: number;
  onDeposit: (amount: number) => void;
  onWithdraw: (amount: number) => void;
}

export const BankApp = ({
  money,
  bankBalance,
  onDeposit,
  onWithdraw,
}: BankAppProps) => {
  const [amount, setAmount] = useState('');
  const [action, setAction] = useState<'deposit' | 'withdraw'>('deposit');

  const handleAction = () => {
    const value = parseInt(amount);
    if (!value || value <= 0) return;
    
    if (action === 'deposit') {
      if (value > money) return;
      onDeposit(value);
    } else {
      if (value > bankBalance) return;
      onWithdraw(value);
    }
    setAmount('');
  };

  const quickAmounts = [100, 500, 1000, 5000];

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-4">
        {/* Bank Header */}
        <div className="text-center p-4 rounded-xl bg-gradient-to-br from-primary/20 to-accent/10 border border-primary/30">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Landmark className="h-6 w-6 text-primary" />
            <h2 className="font-display text-lg text-foreground">Hong Kong Bank</h2>
          </div>
          <p className="text-xs text-muted-foreground">Secure your wealth from street losses</p>
        </div>

        {/* Balances */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-muted/30 border border-border">
            <div className="text-xs text-muted-foreground">Cash on Hand</div>
            <div className="font-display text-lg text-foreground">${money.toLocaleString()}</div>
            <div className="flex items-center gap-1 mt-1 text-xs text-destructive/80">
              <AlertTriangle className="h-3 w-3" />
              <span>At risk</span>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-accent/10 border border-accent/30">
            <div className="text-xs text-muted-foreground">Bank Balance</div>
            <div className="font-display text-lg text-accent">${bankBalance.toLocaleString()}</div>
            <div className="flex items-center gap-1 mt-1 text-xs text-accent/80">
              <Shield className="h-3 w-3" />
              <span>Protected</span>
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-xs text-muted-foreground">
          <p><strong className="text-foreground">Why use the bank?</strong></p>
          <ul className="mt-1 space-y-1 list-disc list-inside">
            <li>Cash on hand can be lost in failed jobs</li>
            <li>Random events can steal your street money</li>
            <li>Bank balance is safe from most events</li>
          </ul>
        </div>

        {/* Action Tabs */}
        <div className="flex gap-2">
          <button
            onClick={() => setAction('deposit')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              action === 'deposit'
                ? 'bg-accent text-accent-foreground'
                : 'bg-muted/30 text-muted-foreground hover:bg-muted/50'
            }`}
          >
            <ArrowDownRight className="h-4 w-4 inline mr-1" />
            Deposit
          </button>
          <button
            onClick={() => setAction('withdraw')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              action === 'withdraw'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/30 text-muted-foreground hover:bg-muted/50'
            }`}
          >
            <ArrowUpRight className="h-4 w-4 inline mr-1" />
            Withdraw
          </button>
        </div>

        {/* Amount Input */}
        <div className="space-y-2">
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount..."
            className="w-full p-3 rounded-lg bg-muted/30 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
          
          {/* Quick Amounts */}
          <div className="flex gap-2">
            {quickAmounts.map((qa) => (
              <button
                key={qa}
                onClick={() => setAmount(qa.toString())}
                className="flex-1 py-1.5 rounded text-xs bg-muted/30 border border-border text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors"
              >
                ${qa.toLocaleString()}
              </button>
            ))}
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleAction}
          disabled={!amount || parseInt(amount) <= 0 || 
            (action === 'deposit' && parseInt(amount) > money) ||
            (action === 'withdraw' && parseInt(amount) > bankBalance)}
          className={`w-full py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
            action === 'deposit'
              ? 'bg-accent text-accent-foreground hover:bg-accent/90'
              : 'bg-primary text-primary-foreground hover:bg-primary/90'
          }`}
        >
          {action === 'deposit' ? 'Deposit to Bank' : 'Withdraw to Cash'}
        </button>

        {/* Validation Messages */}
        {amount && parseInt(amount) > 0 && (
          <div className="text-center text-xs">
            {action === 'deposit' && parseInt(amount) > money && (
              <span className="text-destructive">Insufficient cash on hand</span>
            )}
            {action === 'withdraw' && parseInt(amount) > bankBalance && (
              <span className="text-destructive">Insufficient bank balance</span>
            )}
          </div>
        )}
      </div>
    </ScrollArea>
  );
};
