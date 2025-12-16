import { GameAction } from '@/types/game';
import { AlertTriangle, Zap, TrendingUp, DollarSign } from 'lucide-react';

interface MobileActionCardProps {
  action: GameAction;
  disabled?: boolean;
  onClick: () => void;
}

export const MobileActionCard = ({ action, disabled, onClick }: MobileActionCardProps) => {
  const getRiskStyles = (risk: string) => {
    switch (risk) {
      case 'high': return { 
        border: 'border-destructive/50', 
        badge: 'bg-destructive/20 text-destructive',
        glow: 'hover:shadow-[0_0_20px_hsl(var(--destructive)/0.2)]'
      };
      case 'medium': return { 
        border: 'border-secondary/50', 
        badge: 'bg-secondary/20 text-secondary',
        glow: 'hover:shadow-[0_0_20px_hsl(var(--secondary)/0.2)]'
      };
      default: return { 
        border: 'border-accent/50', 
        badge: 'bg-accent/20 text-accent',
        glow: 'hover:shadow-[0_0_20px_hsl(var(--accent)/0.2)]'
      };
    }
  };

  const styles = getRiskStyles(action.riskLevel);

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        w-full text-left p-4 rounded-xl 
        bg-gradient-to-br from-muted/50 to-muted/20
        border ${styles.border}
        ${styles.glow}
        transition-all duration-200
        disabled:opacity-40 disabled:cursor-not-allowed
        active:scale-[0.98]
      `}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-medium text-foreground leading-tight">{action.name}</h3>
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${styles.badge}`}>
          {action.riskLevel.toUpperCase()}
        </span>
      </div>
      
      <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
        {action.description}
      </p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs">
          {action.cost && (
            <div className="flex items-center gap-1 text-gold">
              <DollarSign className="h-3 w-3" />
              <span>-{action.cost}</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2 text-xs">
          {action.rewards?.money && (
            <div className="flex items-center gap-1 text-accent">
              <TrendingUp className="h-3 w-3" />
              <span>+${action.rewards.money}</span>
            </div>
          )}
          {action.rewards?.reputation && (
            <div className="flex items-center gap-1 text-secondary">
              <Zap className="h-3 w-3" />
              <span>+{action.rewards.reputation}</span>
            </div>
          )}
        </div>
      </div>
    </button>
  );
};
