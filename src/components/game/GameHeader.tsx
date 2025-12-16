import { Coins, Star, Flame, Heart, Calendar, Crown } from 'lucide-react';
import { Rank } from '@/types/game';

interface GameHeaderProps {
  week: number;
  rank: Rank;
  actionsRemaining: number;
  money: number;
  reputation: number;
  heat: number;
  loyalty: number;
  onEndWeek: () => void;
}

export const GameHeader = ({
  week,
  rank,
  actionsRemaining,
  money,
  reputation,
  heat,
  loyalty,
  onEndWeek,
}: GameHeaderProps) => {
  return (
    <div className="card-noir rounded-lg p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Week & Rank */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gold" />
            <span className="text-sm text-muted-foreground">Week</span>
            <span className="font-display text-lg text-foreground">{week}</span>
          </div>
          <div className="flex items-center gap-2">
            <Crown className="h-4 w-4 text-secondary" />
            <span className="text-sm text-secondary">{rank}</span>
          </div>
        </div>

        {/* Resources */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-muted/50">
            <Coins className="h-4 w-4 text-gold" />
            <span className="text-sm font-medium text-gold">${money.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-muted/50">
            <Star className="h-4 w-4 text-secondary" />
            <span className="text-sm font-medium text-foreground">{reputation}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-muted/50">
            <Flame className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-foreground">{heat}%</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-muted/50">
            <Heart className="h-4 w-4 text-crimson" />
            <span className="text-sm font-medium text-foreground">{loyalty}%</span>
          </div>
        </div>

        {/* Actions & End Week */}
        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="text-xs text-muted-foreground">Actions</span>
            <div className="flex gap-1">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-sm ${
                    i < actionsRemaining ? 'bg-primary shadow-[0_0_8px_hsl(var(--primary)/0.5)]' : 'bg-muted'
                  }`}
                />
              ))}
            </div>
          </div>
          <button
            onClick={onEndWeek}
            className="btn-gold px-4 py-2 rounded font-display text-sm text-secondary-foreground"
          >
            End Week
          </button>
        </div>
      </div>
    </div>
  );
};
