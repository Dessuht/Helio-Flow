import { DollarSign, Shield, Flame, Heart } from 'lucide-react';

interface ResourceBarProps {
  money: number;
  reputation: number;
  heat: number;
  loyalty: number;
}

export const ResourceBar = ({ money, reputation, heat, loyalty }: ResourceBarProps) => {
  return (
    <div className="flex items-center gap-6 px-6 py-3 card-noir rounded-lg">
      <ResourceItem
        icon={<DollarSign className="w-5 h-5" />}
        label="Money"
        value={`$${money.toLocaleString()}`}
        color="gold"
      />
      <div className="w-px h-8 bg-border" />
      <ResourceItem
        icon={<Shield className="w-5 h-5" />}
        label="Reputation"
        value={reputation}
        color="neon-cyan"
      />
      <div className="w-px h-8 bg-border" />
      <ResourceItem
        icon={<Flame className="w-5 h-5" />}
        label="Heat"
        value={`${heat}%`}
        color="crimson"
        warning={heat > 50}
      />
      <div className="w-px h-8 bg-border" />
      <ResourceItem
        icon={<Heart className="w-5 h-5" />}
        label="Loyalty"
        value={`${loyalty}%`}
        color="primary"
        warning={loyalty < 40}
      />
    </div>
  );
};

interface ResourceItemProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: 'gold' | 'neon-cyan' | 'crimson' | 'primary';
  warning?: boolean;
}

const colorClasses = {
  gold: 'text-gold',
  'neon-cyan': 'text-neon-cyan',
  crimson: 'text-crimson',
  primary: 'text-primary',
};

const ResourceItem = ({ icon, label, value, color, warning }: ResourceItemProps) => {
  return (
    <div className={`flex items-center gap-2 ${warning ? 'animate-pulse' : ''}`}>
      <span className={colorClasses[color]}>{icon}</span>
      <div className="flex flex-col">
        <span className="text-xs text-muted-foreground uppercase tracking-wider">{label}</span>
        <span className={`font-semibold ${colorClasses[color]} ${warning ? 'text-glow-crimson' : ''}`}>
          {value}
        </span>
      </div>
    </div>
  );
};
