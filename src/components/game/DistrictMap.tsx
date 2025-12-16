import { useState } from 'react';
import { District } from '@/types/game';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface DistrictMapProps {
  districts: District[];
  onDistrictClick: (district: District) => void;
}

const tileTypeStyles = {
  prosperous: 'bg-gold/20 border-gold/40',
  risky: 'bg-crimson/20 border-crimson/40',
  neutral: 'bg-muted border-muted-foreground/20',
  controlled: 'bg-primary/30 border-primary',
  rival: 'bg-neon-magenta/20 border-neon-magenta/50',
};

export const DistrictMap = ({ districts, onDistrictClick }: DistrictMapProps) => {
  const [hoveredDistrict, setHoveredDistrict] = useState<string | null>(null);

  return (
    <div className="card-noir rounded-xl p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-xl text-foreground neon-underline inline-block">
          Hong Kong Territory
        </h3>
        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-primary/30 border border-primary" />
            Controlled
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-neon-magenta/20 border border-neon-magenta/50" />
            Rival
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-gold/20 border border-gold/40" />
            Prosperous
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-crimson/20 border border-crimson/40" />
            Risky
          </span>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {districts.map((district) => (
          <Tooltip key={district.id}>
            <TooltipTrigger asChild>
              <button
                onClick={() => onDistrictClick(district)}
                onMouseEnter={() => setHoveredDistrict(district.id)}
                onMouseLeave={() => setHoveredDistrict(null)}
                className={`
                  aspect-square rounded-lg border-2 p-2 transition-all duration-300
                  flex flex-col items-center justify-center text-center
                  ${tileTypeStyles[district.type]}
                  ${hoveredDistrict === district.id ? 'scale-105 shadow-lg z-10' : ''}
                  hover:brightness-125
                `}
              >
                <span className="text-xs font-medium text-foreground truncate w-full">
                  {district.name}
                </span>
                {district.controlPercent > 0 && (
                  <div className="w-full h-1 bg-muted mt-1 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-500"
                      style={{ width: `${district.controlPercent}%` }}
                    />
                  </div>
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" className="bg-popover border-border p-3">
              <div className="space-y-1">
                <p className="font-display text-sm text-foreground">{district.name}</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                  <span className="text-muted-foreground">Wealth:</span>
                  <span className="text-gold">{district.wealth}%</span>
                  <span className="text-muted-foreground">Stability:</span>
                  <span className="text-neon-cyan">{district.stability}%</span>
                  <span className="text-muted-foreground">Heat:</span>
                  <span className="text-crimson">{district.heat}%</span>
                  <span className="text-muted-foreground">Control:</span>
                  <span className="text-primary">{district.controlPercent}%</span>
                  <span className="text-muted-foreground">Rivals:</span>
                  <span className="text-neon-magenta">{district.rivalPresence}%</span>
                </div>
              </div>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </div>
  );
};
