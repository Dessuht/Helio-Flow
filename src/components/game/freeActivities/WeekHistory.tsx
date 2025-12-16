import { useState } from 'react';
import { History, TrendingUp, TrendingDown } from 'lucide-react';
import { WeekHistoryEntry } from '@/types/game';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

interface WeekHistoryProps {
  history: WeekHistoryEntry[];
  currentWeek: number;
}

export const WeekHistory = ({ history, currentWeek }: WeekHistoryProps) => {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="flex items-center gap-2 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 border border-border transition-all w-full text-left">
          <History className="h-5 w-5 text-accent" />
          <div>
            <div className="text-sm font-medium text-foreground">Week History</div>
            <div className="text-xs text-muted-foreground">{history.length} weeks recorded</div>
          </div>
        </button>
      </DialogTrigger>

      <DialogContent className="max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-display text-foreground flex items-center gap-2">
            <History className="h-5 w-5 text-accent" />
            Journey - Week {currentWeek}
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="h-[50vh]">
          {history.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <History className="h-10 w-10 mx-auto mb-2 opacity-50" />
              <div className="text-sm">Complete your first week to see history</div>
            </div>
          ) : (
            <div className="space-y-3 pr-4">
              {[...history].reverse().map((week) => (
                <div key={week.week} className="p-3 rounded-lg bg-muted/30">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-display text-foreground">Week {week.week}</span>
                    <div className="flex gap-2 text-xs">
                      <span className={week.moneyChange >= 0 ? 'text-accent' : 'text-destructive'}>
                        {week.moneyChange >= 0 ? '+' : ''}${week.moneyChange}
                      </span>
                    </div>
                  </div>
                  {week.actions.length > 0 && (
                    <div className="space-y-1">
                      {week.actions.map((action, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs">
                          <span className={`h-1.5 w-1.5 rounded-full ${action.success ? 'bg-accent' : 'bg-destructive'}`} />
                          <span className="text-muted-foreground">{action.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {week.worldEvents.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-border">
                      <div className="text-xs text-muted-foreground">{week.worldEvents[0]}</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
