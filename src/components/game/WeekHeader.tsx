import { Calendar, Zap } from 'lucide-react';
import { Rank, RANK_ACTIONS } from '@/types/game';

interface WeekHeaderProps {
  week: number;
  rank: Rank;
  actionsRemaining: number;
  onEndWeek: () => void;
}

export const WeekHeader = ({ week, rank, actionsRemaining, onEndWeek }: WeekHeaderProps) => {
  const maxActions = RANK_ACTIONS[rank];

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-3">
          <Calendar className="w-6 h-6 text-gold" />
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Current Week</p>
            <p className="text-2xl font-display text-gold text-glow-gold">Week {week}</p>
          </div>
        </div>
        
        <div className="w-px h-12 bg-border" />
        
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider">Rank</p>
          <p className="text-lg font-display text-primary text-glow-crimson">{rank}</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <Zap className="w-5 h-5 text-neon-cyan" />
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Actions</p>
            <div className="flex items-center gap-1">
              {Array.from({ length: maxActions }).map((_, i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    i < actionsRemaining
                      ? 'bg-neon-cyan shadow-[0_0_10px_hsl(var(--neon-cyan))]'
                      : 'bg-muted'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={onEndWeek}
          className="btn-blood px-6 py-2 rounded-lg text-primary-foreground font-semibold uppercase tracking-wider text-sm"
        >
          End Week
        </button>
      </div>
    </div>
  );
};
