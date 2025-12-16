import { GameAction } from '@/types/game';
import { Target, Users, Heart, MapPin, AlertTriangle, Coins } from 'lucide-react';

interface ActionCardProps {
  action: GameAction;
  onSelect: (action: GameAction) => void;
  disabled?: boolean;
}

const categoryIcons = {
  operations: <Target className="w-5 h-5" />,
  crew: <Users className="w-5 h-5" />,
  family: <Heart className="w-5 h-5" />,
  expansion: <MapPin className="w-5 h-5" />,
};

const categoryColors = {
  operations: 'border-crimson/50 hover:border-crimson',
  crew: 'border-neon-cyan/50 hover:border-neon-cyan',
  family: 'border-gold/50 hover:border-gold',
  expansion: 'border-neon-magenta/50 hover:border-neon-magenta',
};

const riskColors = {
  low: 'text-green-500',
  medium: 'text-gold',
  high: 'text-crimson',
};

export const ActionCard = ({ action, onSelect, disabled }: ActionCardProps) => {
  return (
    <button
      onClick={() => onSelect(action)}
      disabled={disabled}
      className={`w-full p-4 card-noir rounded-lg border-2 transition-all duration-300 text-left group
        ${categoryColors[action.category]}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02] hover:shadow-lg'}
      `}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground group-hover:text-foreground transition-colors">
            {categoryIcons[action.category]}
          </span>
          <h4 className="font-display text-foreground">{action.name}</h4>
        </div>
        <div className={`flex items-center gap-1 text-xs ${riskColors[action.riskLevel]}`}>
          <AlertTriangle className="w-3 h-3" />
          <span className="uppercase">{action.riskLevel}</span>
        </div>
      </div>
      
      <p className="text-sm text-muted-foreground mb-3">{action.description}</p>
      
      <div className="flex items-center gap-4 text-xs">
        {action.cost && (
          <span className="flex items-center gap-1 text-crimson">
            <Coins className="w-3 h-3" />
            -${action.cost}
          </span>
        )}
        {action.rewards?.money && (
          <span className="flex items-center gap-1 text-gold">
            <Coins className="w-3 h-3" />
            +${action.rewards.money}
          </span>
        )}
        {action.rewards?.reputation && (
          <span className="text-neon-cyan">+{action.rewards.reputation} Rep</span>
        )}
        {action.rewards?.loyalty && (
          <span className={action.rewards.loyalty > 0 ? 'text-green-500' : 'text-crimson'}>
            {action.rewards.loyalty > 0 ? '+' : ''}{action.rewards.loyalty} Loyalty
          </span>
        )}
      </div>
    </button>
  );
};
