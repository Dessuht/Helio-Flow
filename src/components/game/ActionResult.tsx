import { CheckCircle, XCircle, X } from 'lucide-react';
import { GameAction } from '@/types/game';

interface ActionResultProps {
  result: {
    action: GameAction;
    success: boolean;
    rewards: { money?: number; reputation?: number; loyalty?: number };
    message: string;
  };
  onClose: () => void;
}

export const ActionResult = ({ result, onClose }: ActionResultProps) => {
  const { action, success, rewards, message } = result;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="card-noir rounded-lg p-6 max-w-sm w-full mx-4 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-muted-foreground hover:text-foreground"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="text-center mb-4">
          {success ? (
            <CheckCircle className="h-12 w-12 text-accent mx-auto mb-2" />
          ) : (
            <XCircle className="h-12 w-12 text-destructive mx-auto mb-2" />
          )}
          <h2 className="font-display text-xl text-foreground">
            {success ? 'Success!' : 'Complications...'}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">{action.name}</p>
        </div>

        <p className="text-center text-foreground mb-4">{message}</p>

        <div className="flex justify-center gap-4 text-sm">
          {rewards.money !== undefined && rewards.money !== 0 && (
            <span className={rewards.money > 0 ? 'text-gold' : 'text-destructive'}>
              {rewards.money > 0 ? '+' : ''}${rewards.money}
            </span>
          )}
          {rewards.reputation !== undefined && rewards.reputation !== 0 && (
            <span className={rewards.reputation > 0 ? 'text-secondary' : 'text-destructive'}>
              {rewards.reputation > 0 ? '+' : ''}{rewards.reputation} Rep
            </span>
          )}
          {rewards.loyalty !== undefined && rewards.loyalty !== 0 && (
            <span className={rewards.loyalty > 0 ? 'text-accent' : 'text-destructive'}>
              {rewards.loyalty > 0 ? '+' : ''}{rewards.loyalty} Loyalty
            </span>
          )}
        </div>

        <button
          onClick={onClose}
          className="w-full mt-6 py-2 rounded-md bg-muted hover:bg-muted/80 text-foreground text-sm"
        >
          Continue
        </button>
      </div>
    </div>
  );
};
