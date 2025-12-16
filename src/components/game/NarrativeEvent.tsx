import { X, AlertTriangle, TrendingUp, Info, Skull } from 'lucide-react';
import { GameEvent, EventChoice } from '@/types/game';

interface NarrativeEventProps {
  event: GameEvent;
  onChoice: (choice: EventChoice) => void;
  onDismiss: () => void;
}

const eventIcons: Record<string, React.ElementType> = {
  warning: AlertTriangle,
  opportunity: TrendingUp,
  neutral: Info,
  danger: Skull,
};

const eventColors: Record<string, string> = {
  warning: 'border-secondary text-secondary',
  opportunity: 'border-accent text-accent',
  neutral: 'border-muted-foreground text-muted-foreground',
  danger: 'border-destructive text-destructive',
};

export const NarrativeEvent = ({ event, onChoice, onDismiss }: NarrativeEventProps) => {
  const Icon = eventIcons[event.type] || Info;
  const colorClass = eventColors[event.type] || eventColors.neutral;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 backdrop-blur-sm animate-fade-in">
      <div className="card-noir rounded-lg p-6 max-w-md w-full mx-4 border-2 border-border relative">
        {/* Close Button */}
        {!event.choices && (
          <button
            onClick={onDismiss}
            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        )}

        {/* Event Icon & Type */}
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${colorClass} mb-4`}>
          <Icon className="h-4 w-4" />
          <span className="text-sm font-medium capitalize">{event.type}</span>
        </div>

        {/* Title */}
        <h2 className="font-display text-2xl text-foreground mb-3">{event.title}</h2>

        {/* Description */}
        <p className="text-muted-foreground mb-6 leading-relaxed">{event.description}</p>

        {/* Choices */}
        {event.choices ? (
          <div className="space-y-3">
            {event.choices.map((choice) => (
              <button
                key={choice.id}
                onClick={() => onChoice(choice)}
                className="w-full text-left p-4 rounded-lg bg-muted/30 border border-border hover:border-primary/50 hover:bg-muted/50 transition-all group"
              >
                <div className="text-foreground group-hover:text-primary-foreground transition-colors">
                  {choice.text}
                </div>
                <div className="flex flex-wrap gap-2 mt-2 text-xs">
                  {choice.outcome.money && (
                    <span className={choice.outcome.money > 0 ? 'text-accent' : 'text-destructive'}>
                      {choice.outcome.money > 0 ? '+' : ''}${choice.outcome.money}
                    </span>
                  )}
                  {choice.outcome.reputation && (
                    <span className={choice.outcome.reputation > 0 ? 'text-secondary' : 'text-destructive'}>
                      {choice.outcome.reputation > 0 ? '+' : ''}{choice.outcome.reputation} Rep
                    </span>
                  )}
                  {choice.outcome.loyalty && (
                    <span className={choice.outcome.loyalty > 0 ? 'text-accent' : 'text-destructive'}>
                      {choice.outcome.loyalty > 0 ? '+' : ''}{choice.outcome.loyalty} Loyalty
                    </span>
                  )}
                  {choice.outcome.heat && (
                    <span className={choice.outcome.heat > 0 ? 'text-destructive' : 'text-accent'}>
                      {choice.outcome.heat > 0 ? '+' : ''}{choice.outcome.heat} Heat
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <button
            onClick={onDismiss}
            className="w-full py-3 rounded-md btn-gold text-secondary-foreground"
          >
            Continue
          </button>
        )}
      </div>
    </div>
  );
};
