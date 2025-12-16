import { useState } from 'react';
import { FileText, AlertTriangle, Users, Shield, Lightbulb, X } from 'lucide-react';
import { IntelState, IntelEntry } from '@/types/gameState';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';

interface IntelBoardProps {
  intel: IntelState;
  currentWeek: number;
  hasViewed: boolean;
  onView: () => void;
}

export const IntelBoard = ({ intel, currentWeek, hasViewed, onView }: IntelBoardProps) => {
  const [open, setOpen] = useState(false);

  const handleOpen = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen && !hasViewed) {
      onView();
    }
  };

  const activeIntel = intel.entries.filter(e => !e.expiresWeek || e.expiresWeek > currentWeek);
  const hasNewIntel = activeIntel.some(e => e.weekGathered === currentWeek);

  const getReliabilityColor = (reliability: string) => {
    switch (reliability) {
      case 'confirmed': return 'text-accent';
      case 'likely': return 'text-secondary';
      default: return 'text-muted-foreground';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'rival': return <Users className="h-4 w-4 text-destructive" />;
      case 'police': return <Shield className="h-4 w-4 text-primary" />;
      case 'opportunity': return <Lightbulb className="h-4 w-4 text-secondary" />;
      default: return <FileText className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogTrigger asChild>
        <button className={`relative flex items-center gap-3 p-4 rounded-lg transition-all w-full ${
          hasViewed 
            ? 'bg-muted/20 hover:bg-muted/30' 
            : 'bg-accent/10 hover:bg-accent/20 border border-accent/30'
        }`}>
          <FileText className={`h-6 w-6 ${hasViewed ? 'text-muted-foreground' : 'text-accent'}`} />
          <div className="text-left flex-1">
            <div className="text-sm font-medium text-foreground">Intel Board</div>
            <div className="text-xs text-muted-foreground">
              {activeIntel.length} active reports
            </div>
          </div>
          {hasNewIntel && !hasViewed && (
            <span className="absolute top-2 right-2 h-3 w-3 bg-accent rounded-full animate-pulse" />
          )}
        </button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl max-h-[80vh] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-foreground flex items-center gap-2">
            <FileText className="h-5 w-5 text-accent" />
            Intelligence Board
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-muted/30">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="rivals" className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              Rivals
            </TabsTrigger>
            <TabsTrigger value="police" className="flex items-center gap-1">
              <Shield className="h-3 w-3" />
              Police
            </TabsTrigger>
            <TabsTrigger value="opportunities" className="flex items-center gap-1">
              <Lightbulb className="h-3 w-3" />
              Opps
            </TabsTrigger>
          </TabsList>

          <ScrollArea className="h-[50vh] mt-4">
            <TabsContent value="all" className="space-y-3 m-0">
              {activeIntel.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <div>No intel gathered</div>
                  <div className="text-sm">Visit locations and talk to contacts to gather information</div>
                </div>
              ) : (
                activeIntel.map((entry) => (
                  <IntelCard key={entry.id} entry={entry} currentWeek={currentWeek} />
                ))
              )}
            </TabsContent>

            <TabsContent value="rivals" className="space-y-3 m-0">
              {/* Rival Movements */}
              {intel.rivalMovements.length > 0 && (
                <div className="mb-4">
                  <div className="text-xs text-muted-foreground uppercase mb-2">Recent Movements</div>
                  {intel.rivalMovements.map((movement, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 mb-2">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-destructive" />
                        <span className="text-sm text-foreground">{movement.activity}</span>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Faction: {movement.factionId} • District: {movement.districtId}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {activeIntel.filter(e => e.category === 'rival').map((entry) => (
                <IntelCard key={entry.id} entry={entry} currentWeek={currentWeek} />
              ))}
            </TabsContent>

            <TabsContent value="police" className="space-y-3 m-0">
              {/* Active Operations */}
              {intel.policeOperations.length > 0 && (
                <div className="mb-4">
                  <div className="text-xs text-muted-foreground uppercase mb-2">Active Operations</div>
                  {intel.policeOperations.map((op, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-primary/10 border border-primary/20 mb-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Shield className="h-4 w-4 text-primary" />
                          <span className="text-sm text-foreground">{op.type}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <div 
                              key={i} 
                              className={`h-2 w-2 rounded-full ${i < op.intensity ? 'bg-primary' : 'bg-muted'}`} 
                            />
                          ))}
                        </div>
                      </div>
                      {op.targetDistrict && (
                        <div className="text-xs text-muted-foreground mt-1">
                          Target: {op.targetDistrict}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {activeIntel.filter(e => e.category === 'police').map((entry) => (
                <IntelCard key={entry.id} entry={entry} currentWeek={currentWeek} />
              ))}
            </TabsContent>

            <TabsContent value="opportunities" className="space-y-3 m-0">
              {/* Time-sensitive opportunities */}
              {intel.opportunities.length > 0 && (
                <div className="mb-4">
                  <div className="text-xs text-muted-foreground uppercase mb-2">Time-Sensitive</div>
                  {intel.opportunities.map((opp) => (
                    <div key={opp.id} className="p-3 rounded-lg bg-secondary/10 border border-secondary/20 mb-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Lightbulb className="h-4 w-4 text-secondary" />
                          <span className="text-sm text-foreground">{opp.description}</span>
                        </div>
                      </div>
                      <div className="text-xs text-destructive mt-1">
                        Expires in {opp.expiresWeek - currentWeek} weeks
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeIntel.filter(e => e.category === 'opportunity').map((entry) => (
                <IntelCard key={entry.id} entry={entry} currentWeek={currentWeek} />
              ))}
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

const IntelCard = ({ entry, currentWeek }: { entry: IntelEntry; currentWeek: number }) => {
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'rival': return <Users className="h-4 w-4 text-destructive" />;
      case 'police': return <Shield className="h-4 w-4 text-primary" />;
      case 'opportunity': return <Lightbulb className="h-4 w-4 text-secondary" />;
      default: return <FileText className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getReliabilityColor = (reliability: string) => {
    switch (reliability) {
      case 'confirmed': return 'text-accent bg-accent/20';
      case 'likely': return 'text-secondary bg-secondary/20';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const isNew = entry.weekGathered === currentWeek;
  const isExpiring = entry.expiresWeek && entry.expiresWeek - currentWeek <= 2;

  return (
    <div className={`p-4 rounded-lg border ${
      isNew 
        ? 'bg-accent/10 border-accent/30' 
        : 'bg-muted/20 border-border'
    }`}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          {getCategoryIcon(entry.category)}
          <span className="font-medium text-foreground">{entry.title}</span>
          {isNew && (
            <span className="text-xs bg-accent text-accent-foreground px-1.5 py-0.5 rounded">NEW</span>
          )}
        </div>
        <span className={`text-xs px-2 py-0.5 rounded ${getReliabilityColor(entry.reliability)}`}>
          {entry.reliability}
        </span>
      </div>
      
      <p className="text-sm text-muted-foreground mb-2">{entry.description}</p>
      
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">Week {entry.weekGathered}</span>
        {entry.expiresWeek && (
          <span className={isExpiring ? 'text-destructive' : 'text-muted-foreground'}>
            Expires week {entry.expiresWeek}
          </span>
        )}
        {entry.actionable && (
          <span className="text-accent">Actionable</span>
        )}
      </div>
    </div>
  );
};
