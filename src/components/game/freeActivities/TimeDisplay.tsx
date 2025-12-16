import { Calendar, Clock, AlertTriangle } from 'lucide-react';

interface TimeDisplayProps {
  week: number;
  currentDate: string;
  phase: string;
  handoverCountdown: number;
}

const phaseConfig: Record<string, { label: string; color: string; description: string }> = {
  'The Old Order': { label: 'The Old Order', color: 'text-accent', description: 'British rule continues, business as usual' },
  'The Uncertainty': { label: 'The Uncertainty', color: 'text-secondary', description: 'Tensions rise as handover approaches' },
  'The Chaos': { label: 'The Chaos', color: 'text-destructive', description: 'Power vacuum creates opportunities' },
  'The New World': { label: 'The New World', color: 'text-primary', description: 'A new era begins under Chinese rule' },
};

export const TimeDisplay = ({ week, currentDate, phase, handoverCountdown }: TimeDisplayProps) => {
  const phaseInfo = phaseConfig[phase] || phaseConfig['The Old Order'];
  const urgency = handoverCountdown <= 4 ? 'high' : handoverCountdown <= 10 ? 'medium' : 'low';

  return (
    <div className="card-noir rounded-lg p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-primary" />
          <span className="font-display text-foreground">Week {week}</span>
        </div>
        <span className="text-xs text-muted-foreground">{currentDate}</span>
      </div>

      <div className={`text-xs ${phaseInfo.color} mb-2`}>{phaseInfo.label}</div>

      <div className={`flex items-center justify-between p-2 rounded text-xs ${
        urgency === 'high' ? 'bg-destructive/20' : 'bg-muted/30'
      }`}>
        <div className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          <span>Handover</span>
        </div>
        <span className={urgency === 'high' ? 'text-destructive font-bold' : 'text-foreground'}>
          {handoverCountdown} weeks
        </span>
      </div>
    </div>
  );
};
