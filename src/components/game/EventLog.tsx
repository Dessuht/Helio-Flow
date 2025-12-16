import { GameEvent } from '@/types/game';
import { AlertTriangle, Lightbulb, Info, Skull } from 'lucide-react';

interface EventLogProps {
  events: GameEvent[];
}

const eventTypeConfig = {
  warning: {
    icon: <AlertTriangle className="w-4 h-4" />,
    color: 'text-gold',
    bg: 'bg-gold/10',
    border: 'border-gold/30',
  },
  opportunity: {
    icon: <Lightbulb className="w-4 h-4" />,
    color: 'text-neon-cyan',
    bg: 'bg-neon-cyan/10',
    border: 'border-neon-cyan/30',
  },
  neutral: {
    icon: <Info className="w-4 h-4" />,
    color: 'text-muted-foreground',
    bg: 'bg-muted/50',
    border: 'border-border',
  },
  danger: {
    icon: <Skull className="w-4 h-4" />,
    color: 'text-crimson',
    bg: 'bg-crimson/10',
    border: 'border-crimson/30',
  },
};

export const EventLog = ({ events }: EventLogProps) => {
  return (
    <div className="card-noir rounded-xl p-6 animate-fade-in">
      <h3 className="font-display text-xl text-foreground mb-4 neon-underline inline-block">
        Intel Report
      </h3>

      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
        {events.map((event, index) => {
          const config = eventTypeConfig[event.type];
          return (
            <div
              key={event.id}
              className={`p-3 rounded-lg border ${config.bg} ${config.border} animate-slide-in-right`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className={config.color}>{config.icon}</span>
                <span className="font-semibold text-foreground text-sm">{event.title}</span>
              </div>
              <p className="text-xs text-muted-foreground">{event.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
