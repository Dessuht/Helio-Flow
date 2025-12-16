import { Phone, History, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { CrewMember, FamilyMember, WeekHistoryEntry } from '@/types/game';
import { TimeDisplay } from './TimeDisplay';
import { WeekHistory } from './WeekHistory';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

export interface FreeActivitiesPanelProps {
  week: number;
  crew: CrewMember[];
  family: FamilyMember[];
  weekHistory: WeekHistoryEntry[];
}

export const FreeActivitiesPanel = ({
  week,
  crew,
  family,
  weekHistory,
}: FreeActivitiesPanelProps) => {
  const [historyExpanded, setHistoryExpanded] = useState(false);

  // Calculate handover countdown (July 1, 1997 is week 52)
  const handoverCountdown = Math.max(0, 52 - week);
  const phase = week <= 13 ? 'The Old Order' : week <= 26 ? 'The Uncertainty' : week <= 39 ? 'The Chaos' : 'The New World';

  return (
    <div className="space-y-3">
      {/* Time Display */}
      <TimeDisplay
        week={week}
        currentDate={`Week ${week}, 1997`}
        phase={phase}
        handoverCountdown={handoverCountdown}
      />

      {/* Week History */}
      <Collapsible open={historyExpanded} onOpenChange={setHistoryExpanded}>
        <CollapsibleTrigger className="w-full flex items-center justify-between p-3 rounded-lg bg-muted/20 hover:bg-muted/30 transition-all">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-accent" />
            <span className="text-sm font-medium text-foreground">Week History</span>
          </div>
          {historyExpanded ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          )}
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-2">
          <WeekHistory history={weekHistory} currentWeek={week} />
        </CollapsibleContent>
      </Collapsible>

      {/* Free Activity Legend */}
      <div className="p-2 rounded-lg bg-muted/10 border border-border">
        <div className="text-xs text-muted-foreground text-center">
          <span className="text-accent">●</span> Free activities coming soon
        </div>
      </div>
    </div>
  );
};